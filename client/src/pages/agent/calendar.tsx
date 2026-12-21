// ═══════════════════════════════════════════════════════════════════════════
// /agent/kalender — Raum „Calendar“ (23.08.2026, Plan §4/§11)
//
// Ersetzt kalender.tsx. Seit E-567 (09.12.2026) im neuen Office-Stil: hell, ohne Blau, Mischung aus
// C (oben ein Satz und Kacheln mit dünner Zahl, „Als Nächstes“ als die eine dunkle Stelle) und
// B (Liste links, Akte rechts mit ALLEN Knöpfen und Formularen — keine Fenster über Fenstern).
// Justin, 09.12.2026: „JEDE Seite … jeder Knopf, jedes Eingabefeld … muss 100 % funktionieren … achte auch auf
// Scrollfehler … ALLES muss übersichtlich sein, ALLES muss erklärbar sein“.
//
// Daten:  GET /agent/calendar?from&to   (eigene Rückrufe/Zusagen + vom Kunden
//                                         gebuchte Termine, zwei Quellen)
//         GET /agent/arbeitszeiten       (Verfügbarkeit → hell/grau im Raster)
//         GET /agent/termine/uebernehmer?termin=ID (Übergabe)
//         GET /agent/kunden/liste?q=     (Kundensuche für „Termin anlegen“)
// Aktionen wie bisher (gleiche Pfade, gleiche Payloads):
//         POST /agent/calendar/:id/done · /reschedule { scheduledAt }
//         POST /agent/termine/:id/ergebnis { ergebnis } · /uebergeben { agentId, grund }
//         POST /agent/termine { personId, beginn } · POST /agent/termine/:id/absagen
//         GET/POST /agent/sperrzeiten · POST /agent/sperrzeiten/:id/loeschen (E-498 „Zeit blockieren“)
// Anruf: Ereignis `fiaon-anrufen`. Akte: /agent/kunden?person=<ID>
// (identisch mit /agent/pipeline — beide Routen zeigen dieselbe Seite).
//
// 23.08.2026 abends (Justins Auftrag, Screenshot Wochenansicht): Terminblöcke
// waren gequetscht. Neu: Raster im Scrollrahmen, Mindesthöhe 34 px je Block,
// Spaltenaufteilung bei Überlappung statt Stapeln, Vorschau bei Hover.
//
// 24.08.2026 (E-051, Plan §20): DER CALENDAR IST PUR.
// Der Calendar zeigt NUR die gebuchten Termine (Startgespräche erscheinen als normale Einträge mit ihrer Terminart),
// Tag/Woche, der Reihe nach. Die Startgespräche-Sektion arbeitet im eigenen Raum Onboarding (onboarding-raum.tsx).
//
// E-567 (09.12.2026): VORHER öffnete 1 Klick auf einen Termin die Kundenakte (E-051) und alles andere lag in
// Fenstern (Vorschau, Details, Termin abschließen …), Rückmeldungen standen oben auf der Seite — wer unten klickte
// oder ein Fenster offen hatte, sah sie nicht. NACHHER öffnet der Klick den Termin rechts (am Handy als eigene
// Seite mit „Zurück“); „Zur Akte“ ist dort der erste, große Knopf (Doppelklick auf die Zeile geht direkt hin).
// Gründe, Verschieben, Übergeben, Absagen und „Termin abschließen“ stehen IN der Akte unter den Knöpfen;
// Fehler direkt über dem Knopf, Erfolg als Meldung im Bild (useMeldung) UND oben in der Akte; danach rückt der
// nächste Termin nach. Rückfragen im Office-Dialog statt im Browserfenster.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Phone, ChevronLeft, ChevronRight, Plus, Search, StickyNote, X } from "lucide-react";
import { AgentShell, api } from "./shared";
import { useNeueSeite, useMeldung, Seitenkopf, Leer, Zahl, zeigeFehler } from "./office-neu/bausteine";
import { TERMIN_ARTEN, terminArtAusQuelle } from "@shared/fiaon-termin-art";
import { maraMarke, MARA_NEU_STUNDEN, type MaraMarke } from "@shared/fiaon-mara-marke";
import { LIMIT_QUELLE } from "@shared/fiaon-limit-gespraech";
import {
  GLOBAL_ERGEBNIS_WAHL, GLOBAL_GRUENDE, GLOBAL_GRUENDE_MIT_MAIL, NICHT_ERREICHT_SATZ, OHNE_MAIL_HAKEN, OHNE_MAIL_HINWEIS, OHNE_MAIL_FOLGE,
} from "@shared/fiaon-global-gespraech";
import { nachbereitungsWege, nachLageSatz, type NachEingang, type NachLage, type NachWeg }
  from "@shared/fiaon-anruf-nachbereitung";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { KALENDER_TEXT, kalenderZustandSatz, type KalenderAboSicht } from "@shared/fiaon-kalender-abo";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-kalender.css";
import { TeamKalender } from "./calendar-team";
// E-580 (17.12.2026): welcher Termin sich verschieben lässt und die bisherige Zeit fürs Feld — dieselbe Regel wie der Server.
import { terminVerschiebbar, berlinFeldWert } from "@shared/fiaon-termin-verschieben";
import { Seitenblatt, useRueckfrage, useIstHandy, useOeffner, escFrei, sanft, Gut, FehlerText, artSchluessel } from "./calendar-teile";

// ── Zeit in Europe/Berlin (nie über toISOString, AGENTS.md) ─────────────────
interface Teile { y: number; m: number; d: number; h: number; min: number; wd: number }
const TEILER = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false });
const WD: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
function teile(d: Date): Teile {
  const o = TEILER.formatToParts(d).reduce<Record<string, string>>((a, p) => { a[p.type] = p.value; return a; }, {});
  return { y: Number(o.year), m: Number(o.month), d: Number(o.day), h: Number(o.hour) % 24, min: Number(o.minute), wd: WD[o.weekday] ?? 1 };
}
const dayKey = (d: Date) => { const t = teile(d); return `${t.y}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`; };
const minuten = (d: Date) => { const t = teile(d); return t.h * 60 + t.min; };
const uhr = (d: Date) => new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });

/**
 * Wie lange noch bis zum Termin — 24.08.2026.
 *
 * Justin: „neben der Uhrzeit steht überall ‚20 min' — da soll stehen, wie
 * viele Minuten noch bis zum Termin, oder Stunden, wenn es zu lange ist."
 * VORHER stand dort die DAUER des Gesprächs. NACHHER sagt die Zeile, wann es so weit ist: „in 12 Min",
 * „in 3 Std", „gleich", oder bei einem verstrichenen Termin „seit 5 Min".
 */
function bisZumTermin(d: Date, jetzt: number, kurz = false): string {
  // E-567 (Fix-Runde 1): geschützte Leerzeichen ( ) — „in 6 Std 36 Min“ bricht am Handy nicht mehr mitten durch
  // („in 6 / Std“), und die Liste rundet wie die Akte ab (vorher „in 7 Std“ in der Liste, „in 6 Std 47 Min“ in der Akte).
  const min = Math.round((new Date(d).getTime() - jetzt) / 60000);
  if (min >= -1 && min <= 1) return "jetzt";
  if (min > 0) {
    if (min < 60) return `in ${min} Min`;
    const std = Math.floor(min / 60);
    // E-567: In der schmalen Zeitspalte der Liste nur die vollen Stunden („in 11 Std“) — die Akte nennt es genau.
    if (std < 24 && kurz) return `in ${std} Std`;
    if (std < 24) return min % 60 === 0 ? `in ${std} Std` : `in ${std} Std ${min % 60} Min`;
    const tage = Math.round(std / 24);
    return tage === 1 ? "morgen" : `in ${tage} Tagen`;
  }
  const weg = -min;
  if (weg < 60) return `seit ${weg} Min`;
  const std = Math.floor(weg / 60);
  if (std < 24) return `seit ${std} Std`;
  const tage = Math.round(std / 24);
  return tage === 1 ? "seit gestern" : `seit ${tage} Tagen`;
}
/** Eine Notiz in EINER Zeile (Liste, „Als Nächstes“, Vorschau): Zeilenumbrüche werden zu „ · “ — vorher klebte
 *  „Firma: Yoga Loft Ansprechpartner: …“ ohne Trennung zusammen. Die Akte zeigt die Notiz mit allen Umbrüchen. */
const notizZeile = (n: string) => n.replace(/\s*\n\s*/g, " · ").trim();
const datumKurz = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" });
const datumLang = (d: Date) => d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" });
const zeitTag = (iso: string) => new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
/** Ein Datum (Mittag UTC) zu einem Tagesschlüssel — damit +n Tage nie die Berliner Tagesgrenze verfehlt. */
const ausKey = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
const plusTage = (key: string, n: number) => { const d = ausKey(key); d.setUTCDate(d.getUTCDate() + n); return dayKey(d); };
// ═══════════════════════════════════════════════════════════════════════════
// DER UMRECHNER IST WEG — UND DAS IST DIE KORREKTUR (25.08.2026)
//
// Hier stand eine Funktion `berlinIso`, die die Wandzeit in einen absoluten Zeitpunkt umrechnen sollte. Sie zog den
// Zeitversatz zweimal ab — GEMESSEN über alle 52.704 Viertelstunden des Jahres 2026: 52.698 davon falsch. Jeder von
// Hand angelegte Termin landete ein bis zwei Stunden zu früh (Befund Florentine, `kein_slot` in fiaon_termin_versuche).
// Der Server kann das längst und besser: `parseBerlinInput` (server/lib/fiaon-time.ts) nimmt eine nackte Wandzeit als
// Berliner Zeit. Das `datetime-local`-Feld liefert genau dieses Format — es geht so, wie es eingetippt wurde.
// Eine Rechnung, die es nur einmal gibt, kann nicht auseinanderlaufen.
// ═══════════════════════════════════════════════════════════════════════════
const hm = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
// ═══════════════════════════════════════════════════════════════════════════
// DAS ZEITFENSTER DER WOCHENANSICHT (24.08.2026)
//
// Justin: „Mach den Kalender bitte so ‚kleiner', dass man darin nicht mehr scrollen muss — man soll auf 1 Blick eine
// volle und cleane Übersicht haben." Die Woche zeigt nur das Fenster, in dem wirklich etwas passiert: die hinterlegten
// Arbeitszeiten, erweitert um jeden Termin außerhalb davon, plus eine Stunde Luft. Die Stundenhöhe wird so gerechnet,
// dass dieses Fenster in den freien Platz passt — ein Blick statt Scrollen, ohne dass ein Termin verlorengeht.
// ═══════════════════════════════════════════════════════════════════════════
const MIN_BLOCK = 34;               // Mindesthöhe eines Terminblocks – lesbar auch bei 20 min
const MIN_SPANNE = 8;               // nie weniger als 8 Stunden zeigen – sonst wirkt der Tag gestaucht
const STUNDE_PX_MIN = 26;           // darunter wird eine Stunde unlesbar
const STUNDE_PX_MAX = 62;           // darüber wirkt ein leerer Tag auseinandergezogen

/** Das Fenster [vonStunde, bisStunde) aus Arbeitszeiten und Terminen. */
function zeitFenster(bloecke: [number, number][], termineMin: number[]): [number, number] {
  const werte: number[] = [];
  for (const [v, b] of bloecke) { werte.push(v); werte.push(b); }
  // Termine zählen mit ihrem Ende (großzügig 60 min), damit der letzte nicht halb am unteren Rand klebt.
  for (const m of termineMin) { werte.push(m); werte.push(m + 60); }
  if (!werte.length) return [8, 20];                       // nichts hinterlegt: der klassische Bürotag
  let von = Math.floor(Math.min(...werte) / 60) - 1;
  let bis = Math.ceil(Math.max(...werte) / 60) + 1;
  von = Math.max(0, von); bis = Math.min(24, bis);
  // Auf die Mindestspanne aufziehen – erst nach unten, dann nach oben.
  while (bis - von < MIN_SPANNE && bis < 24) bis++;
  while (bis - von < MIN_SPANNE && von > 0) von--;
  return [von, bis];
}
const anrufen = (nummer: string | null | undefined, personId: number | null | undefined, name: string) => { if (!nummer) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId: personId ?? null, name } })); };
/** E-567: Ein Netzfehler (fetch wirft) endete vorher still mit hängendem Knopf — jetzt wird er zu einer Antwort mit Text. */
const OHNE_NETZ = { ok: false, status: 0, json: { error: "Keine Verbindung zum Server — bitte noch einmal." } };
const sicher = (p: Promise<any>): Promise<any> => p.catch(() => OHNE_NETZ);

/** Die Bestätigung an der Stelle (Akte bzw. über der Fläche) — `warn`: was danach noch zu tun ist (z. B. Mail ging nicht raus). */
interface Gemeldet { key: string | null; text: string; warn: string | null; nr: number }
// ── E-567 Fix-Runde 1: WARNUNG STATT GRÜNEM ERFOLG ─────────────────────────────────────────────────────────
// Der Server hängt an manche Erfolge an, dass die Mail an den Kunden NICHT rausging („… ging NICHT raus — bitte den Kunden
// selbst informieren“). Das stand vorher als grüner Erfolg da (4 s). Jetzt: der Erfolg grün, die Warnung getrennt (rot, 7 s).
const WARNUNG = /nicht\s+raus|persönlich mitteilen|selbst informieren/i;
function trenneWarnung(text: string): [string, string | null] {
  if (!WARNUNG.test(text)) return [text, null];
  const m = /^([\s\S]+?[.!])\s+([\s\S]+)$/.exec(text);
  if (m && !WARNUNG.test(m[1])) return [m[1], m[2]];
  return ["Gespeichert.", text];
}

// ── Termin (zwei Quellen: Verlauf = eigene Notiz, Termin = vom Kunden gebucht) ──
interface Termin {
  id: number; ref: string; payment_reference?: string | null; outcome: string | null;
  scheduled_at: string | null; promised_date: string | null; note: string | null;
  first_name: string | null; last_name: string | null; contact_name: string | null; company_name: string | null;
  payment_status: string; phone: string | null; phone_country_code: string | null; contact_phone: string | null;
  art?: "verlauf" | "termin"; schluessel?: string; status?: string; abgesagt?: boolean; absageText?: string | null;
  buchungsquelle?: string; person_id?: number | null; quelle?: string; dauer_min?: number | null;
  /** E-580: gesetzt, sobald ein Mensch das Ergebnis eingetragen hat (fiaon_termine.erledigt_am) — entscheidet über „Verschieben“. */
  erledigt_am?: string | null;
  // ── WER HAT GEBUCHT? (24.08.2026) ── Der Server sagt es (`selbstGebucht`), die Marke folgt ihm.
  selbstGebucht?: boolean; herkunft?: string | null;
  /** E-567: die Art als Schlüssel (der Server liefert ihn mit) — für den Farbpunkt ohne Blau. */
  terminArt?: string | null;
  terminArtText?: string | null; terminArtTon?: string | null; terminArtErklaerung?: string | null;
  /** Wann der Termin eingetragen wurde (fiaon_termine.created_at, seit 24.09.2026). */
  gebucht_am?: string | null;
}
const tName = (a: Termin) => a.company_name || [a.first_name, a.last_name].filter(Boolean).join(" ") || a.contact_name || a.ref;
const tPhone = (a: Termin) => a.phone ? `${a.phone_country_code || ""}${a.phone}`.replace(/\s/g, "") : a.contact_phone ? a.contact_phone.replace(/\s/g, "") : null;
const tZeit = (a: Termin) => new Date(a.scheduled_at || a.promised_date || 0);
const tKey = (a: Termin) => a.schluessel ?? `${a.art ?? "verlauf"}:${a.id}`;
// ── HAT DER KUNDE SELBST GEWÄHLT? (24.08.2026) ── Die eine Antwort für Zeile, Akte und Vorschau.
const tSelbstGebucht = (a: Termin) =>
  a.quelle === "termin" && (a.selbstGebucht ?? a.buchungsquelle !== "agent_manuell");
// ── HAT MARA DEN TERMIN VEREINBART? (24.09.2026, E-236) ── Aufschrift aus shared/fiaon-mara-marke.ts.
const tMara = (a: Termin): MaraMarke | null => (a.quelle === "termin" ? maraMarke(a.herkunft) : null);
// ── E-283 (05.10.2026): DAS LIMIT-GESPRÄCH ZÄHLT NUR GEFÜHRT ─────────────────
// Diese Wege aus dem Abschluss heißen: Das Gespräch fand NICHT statt — „Niemand dran", „Mailbox", „Falsche Nummer"
// (unter beiden Urteilen) und „Ohne Ergebnis".
const tIstLimit = (a: Termin) => a.art === "termin" && a.buchungsquelle === LIMIT_QUELLE;
// ── E-458 Nr. 11 (29.10.2026): DAS GLOBAL-GESPRÄCH ENDET MIT EINEM VON DREI ERGEBNISSEN ──
// Stattgefunden / Nicht erreicht / Verschoben — ohne die Privat-Abfrage und ohne die Privat-Folgen.
// Vorbei und noch offen heißt: Das Ergebnis fehlt. Texte und Folgen: shared/fiaon-global-gespraech.ts.
const tIstGlobal = (a: Termin) => a.art === "termin" && a.buchungsquelle === "global";
const globalFolge = (k: string) => GLOBAL_ERGEBNIS_WAHL.find((w) => w.key === k)?.folge ?? "";
const LIMIT_NICHT_GEFUEHRT = ["nicht_erreicht", "mailbox", "nummer_falsch", "notiz"];
/** Global-Gespräch vorbei und noch offen → das Ergebnis fehlt (dieselbe Regel wie bisher in der Zeile). */
const ergebnisFehlt = (a: Termin, jetzt: number) => tIstGlobal(a) && !a.abgesagt && tZeit(a).getTime() < jetzt && (a.status === "gebucht" || a.status === "verpasst");
/** Frisch von Mara eingetragen — die Marke bekommt den Zusatz „neu". */
const tMaraNeu = (a: Termin) => !!tMara(a) && !!a.gebucht_am
  && Date.now() - new Date(a.gebucht_am).getTime() < MARA_NEU_STUNDEN * 3_600_000;
// ── DER TERMIN FUEHRT IN SEINEN ARBEITSBEREICH (27.08.2026, Team-P.11) ─────
//   onboarding_call → Onboarding-Raum · inkasso_call → Forderungsmanagement · global → Firmen-Cockpit (E-188)
//   alles andere    → CRM-/Vertriebsakte. Die echte Gesprächsart steht bei Terminen in `buchungsquelle`.
const akteHref = (a: { person_id?: number | null; personId?: number | null; ref?: string | null; quelle?: string; buchungsquelle?: string }) => {
  const pid = a.person_id ?? a.personId;
  if ((a.buchungsquelle === "global" || a.quelle === "global") && pid) return `/agent/firmen?person=${pid}`;
  if (a.quelle === "onboarding_call" && pid) return `/agent/onboarding?person=${pid}`;
  if (a.quelle === "inkasso_call" && pid) return `/agent/collections?person=${pid}`;
  return pid ? `/agent/kunden?person=${pid}` : `/agent/kunden?ref=${encodeURIComponent(a.ref || "")}`;
};
const zeilenId = (a: Termin) => `r-kalender-z-${tKey(a).replace(/[^a-z0-9]+/gi, "-")}`;

interface Block { wochentag: number; von: string; bis: string }

// ── Spaltenaufteilung im Wochenraster ───────────────────────────────────────
// Blöcke bekommen eine Mindesthöhe (MIN_BLOCK); wer sich dadurch – oder echt –
// überlappt, wird nebeneinander versetzt statt übereinander gestapelt.
interface WLage { top: number; hoehe: number; links: number; breite: number } // top/hoehe px, links/breite %
function wochenLayout(liste: Termin[], H: number, vonMin: number, gesamtPx: number): Map<string, WLage> {
  const its = liste.map((a) => {
    const dauer = Math.max(15, Number(a.dauer_min) || 30);
    const hoehe = Math.max(MIN_BLOCK, (dauer / 60) * H);
    // Der Versatz um `vonMin` ist der Kern: 09:00 sitzt bei 09:00 minus Fensteranfang.
    const top = Math.max(0, Math.min(((minuten(tZeit(a)) - vonMin) / 60) * H, gesamtPx - hoehe));
    return { key: tKey(a), top, ende: top + hoehe };
  }).sort((x, y) => x.top - y.top || y.ende - x.ende);
  const res = new Map<string, WLage>();
  let gruppe: typeof its = []; let gruppenEnde = -1;
  const abschliessen = () => {
    if (!gruppe.length) return;
    const spaltenEnde: number[] = []; const spalte = new Map<string, number>();
    for (const it of gruppe) {
      let s = spaltenEnde.findIndex((e) => e <= it.top + 1);
      if (s === -1) { s = spaltenEnde.length; spaltenEnde.push(0); }
      spaltenEnde[s] = it.ende + 2; spalte.set(it.key, s); // 2 px Luft = „beinahe überlappend“ zählt mit
    }
    const n = spaltenEnde.length;
    for (const it of gruppe) res.set(it.key, { top: it.top, hoehe: it.ende - it.top, links: (spalte.get(it.key)! / n) * 100, breite: 100 / n });
    gruppe = [];
  };
  for (const it of its) {
    if (gruppe.length && it.top >= gruppenEnde) { abschliessen(); gruppenEnde = -1; }
    gruppe.push(it); gruppenEnde = Math.max(gruppenEnde, it.ende + 2);
  }
  abschliessen();
  return res;
}

// ── E-498 (12.11.2026): „ZEIT BLOCKIEREN" ───────────────────────────────────
// Eine gesperrte Zeit ist KEIN Termin (kein Kunde, keine Mail, kein Telefon): Sie sperrt nur die Zeit für die
// Buchungsseiten (Global-Kalender, Terminlinks, Mara). Server: GET/POST /agent/sperrzeiten, POST …/:id/loeschen
// (server/routes/fiaon-kalender.ts), Regeln in server/lib/fiaon-sperrzeit-regeln.ts.
interface Sperre { id: number; beginn: string; ende: string; grund: string | null; kurz: string }

/** Von–bis einer Sperre an einem Berliner Tag, in Minuten seit Mitternacht — über die Tagesgrenze hinaus abgeschnitten. */
function sperreMinuten(s: Sperre, key: string): [number, number] {
  const b = new Date(s.beginn); const e = new Date(s.ende);
  return [dayKey(b) === key ? minuten(b) : 0, dayKey(e) === key ? minuten(e) : 24 * 60];
}

const zwei = (n: number) => String(n).padStart(2, "0");
/** Vorschlag für das Formular: heute die nächste volle Stunde, sonst 09:00 — jeweils eine Stunde lang (Berliner Wandzeit). */
function sperrVorschlag(tagKey: string, heuteKey: string, jetzt: Date): [string, string] {
  const h = tagKey === heuteKey ? Math.min(22, teile(jetzt).h + 1) : 9;
  return [`${tagKey}T${zwei(h)}:00`, `${tagKey}T${zwei(h + 1)}:00`];
}
/** Wandzeit „JJJJ-MM-TTTHH:MM" plus eine Stunde — reine Zeichen- und UTC-Rechnung, ohne Zeitzone. */
function plusEineStunde(wert: string): string {
  const d = new Date(`${wert}:00Z`);
  if (Number.isNaN(d.getTime())) return wert;
  d.setUTCHours(d.getUTCHours() + 1);
  return d.toISOString().slice(0, 16);
}

/** Kalender mit durchgestrichenem Strich — eigenes SVG nach fiaon-zeichen.tsx (20er-Raster, 1,5 px, currentColor). */
function ZeichenSperre({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
      <path d="M3 8.5h14M7 2.5v3.5M13 2.5v3.5M7.5 11.5l5 4M12.5 11.5l-5 4" />
    </svg>
  );
}
/** Kalender mit Pluszeichen — eigenes SVG nach fiaon-zeichen.tsx (20er-Raster, 1,5 px, currentColor). */
function ZeichenKalenderAbo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
      <path d="M3 8.5h14M7 2.5v3.5M13 2.5v3.5M10 10.5v4M8 12.5h4" />
    </svg>
  );
}

function SperrZeile({ s, onFrei, busy, fehler }: { s: Sperre; onFrei: () => void; busy?: boolean; fehler?: string | null }) {
  return (
    <div className="r-kalender-sperre" data-fiaon="sperre">
      <span className="r-kalender-sperre-muster" aria-hidden="true" />
      <span className="r-kalender-sperre-text"><b>Gesperrt</b> · {s.kurz}{s.grund ? <> · <em>{s.grund}</em></> : null}</span>
      <button type="button" className="on-leise-knopf klein" disabled={busy} onClick={onFrei} aria-label={`Gesperrte Zeit ${s.kurz} freigeben`}>{busy ? "Gibt frei …" : "Freigeben"}</button>
      {fehler && <FehlerText text={fehler} />}
    </div>
  );
}

/**
 * Die Ziele des Rundgangs (rundgaenge.ts, RUNDGANG_CALENDAR) — diese Klassen stehen an GENAU diesen Elementen
 * (Rundgang-Pflegepflicht): Legende, „Termin anlegen“ (der erste .ca-knopf), „Zeit blockieren“, „Im Handy-Kalender“,
 * „Tag | Woche“ (der erste .ca-reiter — vorher traf er „Ich | Team“) und „Ich | Team“.
 */
const RG = { arten: "ca-arten", knopf: "ca-knopf", sperren: "ca-sperren-knopf", abo: "ca-abo", reiter: "ca-reiter", bereich: "ca-bereich" } as const;

/** Die Legende: Art des Termins als kleiner Punkt (Global zuerst — das Geschäft von heute). */
const LEGENDE = [terminArtAusQuelle("global"), ...TERMIN_ARTEN];

export default function AgentCalendarPage() { return <AgentShell><CalendarInnen /></AgentShell>; }

function CalendarInnen() {
  // E-567: der Raum im neuen Office-Stil (titel „Calendar“ wie in der Leiste). In der alten Ansicht steht er in der hellen Fläche.
  useNeueSeite("Calendar");
  const melden = useMeldung();
  const handy = useIstHandy();
  const [fragen, frageDialog] = useRueckfrage();

  // 25.08.2026 (Florentine): „Der Kalender sollte beim Öffnen standardmäßig
  // direkt auf heute stehen." Die Woche bleibt einen Klick entfernt.
  const [ansicht, setAnsichtRoh] = useState<"tag" | "woche">("tag");
  // E-516 (16.11.2026, Florentine): „Ich | Team" — der Teamkalender zeigt die Termine aller Kollegen (Justin: alle mit
  // Namen). Die Wahl merkt sich der Browser (nur Bequemlichkeit, ohne Speicher geht es mit „Ich" los).
  const [bereich, setBereichRoh] = useState<"ich" | "team">(() => {
    try { return window.localStorage.getItem("fiaon-calendar-bereich") === "team" ? "team" : "ich"; } catch { return "ich"; }
  });
  // E-567 Fix-Runde 1: Beim Wechsel Ich/Team und Tag/Woche hält die Bühne kurz ihre Höhe (halteHoehe) — vorher sprang die
  // Seite nach oben, weil der neue Inhalt einen Moment niedriger war. Am Handy zeigt Tag/Woche wieder die Liste (zurListeAmHandy).
  const setBereich = (b: "ich" | "team") => {
    if (b !== bereich) halteHoehe();
    setBereichRoh(b); try { window.localStorage.setItem("fiaon-calendar-bereich", b); } catch { /* egal */ }
  };
  const setAnsicht = (v: "tag" | "woche") => { if (v !== ansicht) halteHoehe(); setAnsichtRoh(v); zurListeAmHandy(); };
  const haltRef = useRef<HTMLDivElement>(null);
  const haltZeit = useRef<number | null>(null);
  const halteHoehe = () => {
    const el = haltRef.current; if (!el) return;
    el.style.minHeight = `${el.offsetHeight}px`;
    if (haltZeit.current) window.clearTimeout(haltZeit.current);
    haltZeit.current = window.setTimeout(() => { if (haltRef.current) haltRef.current.style.minHeight = ""; haltZeit.current = null; }, 1600);
  };
  useEffect(() => () => { if (haltZeit.current) window.clearTimeout(haltZeit.current); }, []);
  const [aboUmfang, setAboUmfang] = useState<"eigene" | "team">("eigene");
  const [, navigiere] = useLocation();
  // E-051 → E-567: Die Kundenakte ist der erste, große Knopf in der Akte rechts (und Doppelklick auf die Zeile).
  const zurAkte = (a: Termin) => navigiere(akteHref(a));
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setJetzt(new Date()), 60_000); return () => clearInterval(i); }, []);
  const heuteKey = dayKey(jetzt);
  const [tagKey, setTagKey] = useState(heuteKey);
  const [wochenVersatz, setWochenVersatz] = useState(0);

  const [termine, setTermine] = useState<Termin[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [standAm, setStandAm] = useState<Date | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  /** E-567 Fix-Runde 1: welcher Zeitraum zuletzt wirklich geladen wurde — ein Tag außerhalb sagt „Lädt …“ statt „Kein Termin“. */
  const [geladen, setGeladen] = useState<{ von: number; bis: number } | null>(null);
  /** Noch nie geladen und das Laden ist gescheitert: dann sagt die Seite das — nie „Heute frei.“ (es wurde ja nichts geladen). */
  const nieGeladen = !!fehler && !standAm;
  const [busy, setBusy] = useState<string | null>(null);
  const [bloecke, setBloecke] = useState<Block[]>([]);
  const [stundenWoche, setStundenWoche] = useState<number | null>(null);
  const [vollstaendig, setVollstaendig] = useState(true);
  /** Der Termin im Blatt rechts (Woche, Team, Direktlink außerhalb der Liste). */
  const [detail, setDetail] = useState<Termin | null>(null);
  // E-458 Nr. 11: „Verschoben“ (Global-Gespräch) öffnet den Termin gleich beim Verschieben.
  const [detailModus, setDetailModus] = useState<"verschieben" | null>(null);
  useEffect(() => { if (!detail) setDetailModus(null); }, [detail]);
  // E-580 (17.12.2026, Team: „Verschieben funktioniert nicht“): Lehnt der Server eine Aktion ab, steht der Grund IN der Akte
  // über dem Knopf (fehlerAm, unten bei den Rückmeldungen) — nicht nur oben auf der Seite. Main hatte dafür `dialogFehler`
  // im alten Detail-Fenster; im neuen Aussehen übernimmt `rueck(a, …, true)` genau das.
  const [anlegen, setAnlegen] = useState(false);
  // E-263 (29.09.2026): das Blatt „In meinen Kalender" (Kalender-Abo).
  const [aboOffen, setAboOffen] = useState(false);
  // E-498 (12.11.2026): gesperrte Zeiten („Zeit blockieren") — nur die eigenen, kommenden.
  const [sperren, setSperren] = useState<Sperre[]>([]);
  const [sperrOffen, setSperrOffen] = useState(false);
  const [sperrBusy, setSperrBusy] = useState(false);
  const sperrenLaden = useCallback(() => {
    api("/agent/sperrzeiten").then((r) => { if (r.ok) setSperren(r.json.sperrzeiten ?? []); }).catch(() => {});
  }, []);
  useEffect(() => { sperrenLaden(); }, [sperrenLaden]);
  /** Die Sperren, die diesen Berliner Tag berühren (Ende genau um Mitternacht gehört noch zum Vortag). */
  const sperrenAm = useCallback((key: string) => sperren.filter((s) => {
    const b = dayKey(new Date(s.beginn)); const e = dayKey(new Date(new Date(s.ende).getTime() - 1));
    return b <= key && key <= e;
  }), [sperren]);

  // ── RÜCKMELDUNGEN (E-567) ────────────────────────────────────────────────────
  // VORHER stand jede Rückmeldung als Satz OBEN unter der Überschrift (4,5 s, die Seite scrollte nicht hin) — wer unten
  // klickte oder ein Fenster offen hatte, sah nichts. NACHHER: die Meldung im Bild (useMeldung) UND an der Stelle:
  // Fehler direkt über dem Knopf des offenen Formulars (fehlerAm), Erfolg oben in der Akte bzw. über der Fläche (gemeldet).
  const [gemeldet, setGemeldet] = useState<Gemeldet | null>(null);
  const [fehlerAm, setFehlerAm] = useState<{ key: string; text: string; nr: number } | null>(null);
  const [freiFehler, setFreiFehler] = useState<{ id: number; text: string } | null>(null);
  const meldeNr = useRef(0);
  /** Gespeichert und die Zeile ist danach weg: welche war es? (Dann rückt die nächste nach.) */
  const entfernt = useRef<string | null>(null);
  const rueck = (a: Termin | null, text: string, warn = false) => {
    meldeNr.current += 1;
    if (warn) { melden(text, "fehler"); if (a) setFehlerAm({ key: tKey(a), text, nr: meldeNr.current }); return; }
    // E-567 Fix-Runde 1: (1) „… ging NICHT raus — bitte selbst informieren“ ist eine Warnung, kein grüner Erfolg —
    // Erfolg und Warnung stehen getrennt, die Warnung bleibt länger (vorher alles grün, 4 s).
    // (2) Mit Namen: Am Handy steht nach dem Speichern schon der nächste Termin da — ohne Namen wusste man nicht, wofür.
    const [gutText, warnText] = trenneWarnung(text);
    const mitName = a && !gutText.includes(tName(a)) ? `${tName(a)}: ${gutText}` : gutText;
    melden(mitName, "gut");
    if (warnText) melden(warnText, "fehler");
    setFehlerAm(null); if (a) entfernt.current = tKey(a);
    setGemeldet({ key: a ? tKey(a) : null, text: mitName, warn: warnText, nr: meldeNr.current });
  };
  const flash = (text: string, warn = false) => rueck(null, text, warn);
  // Die Bestätigung bleibt 9 Sekunden an ihrer Stelle; eine neue ersetzt sie (VORHER räumte flash() alte Zeitgeber nicht weg).
  // Mit Warnung bleibt sie stehen, bis man etwas anderes tut — die Warnung verlangt etwas von dir.
  useEffect(() => { if (!gemeldet || gemeldet.warn) return; const t = window.setTimeout(() => setGemeldet(null), 9000); return () => window.clearTimeout(t); }, [gemeldet]);

  const sperreFrei = async (s: Sperre) => {
    setSperrBusy(true); setFreiFehler(null);
    const r = await api(`/agent/sperrzeiten/${s.id}/loeschen`, { method: "POST" }).catch(() => ({ ok: false, json: null as any }));
    setSperrBusy(false);
    if (r.ok) { setSperren((v) => v.filter((x) => x.id !== s.id)); flash("Zeit freigegeben — die Buchungsseiten bieten sie wieder an."); }
    else { const text = r.json?.error || "Das hat nicht geklappt."; flash(text, true); setFreiFehler({ id: s.id, text }); sperrenLaden(); }
  };

  // Woche: Montag der angezeigten Woche (Berliner Zeit)
  const montagKey = useMemo(() => plusTage(heuteKey, -(teile(jetzt).wd - 1) + wochenVersatz * 7), [heuteKey, wochenVersatz]); // eslint-disable-line react-hooks/exhaustive-deps
  const wochenKeys = useMemo(() => Array.from({ length: 7 }, (_, i) => plusTage(montagKey, i)), [montagKey]);

  // E-567: Ein Tag weit außerhalb (vor heute −14 / nach heute +28 und nicht in der gezeigten Woche) wurde nie geladen und
  // wirkte leer. Dann reicht der Zeitraum bis zu diesem Tag — derselbe Aufruf, nur weiter gefasst.
  const tagFenster = useMemo(() => {
    const t = ausKey(tagKey).getTime(); const n = Date.now(); const m = ausKey(montagKey).getTime();
    const drin = (t >= n - 13 * 864e5 && t <= n + 27 * 864e5) || (t >= m && t <= m + 7 * 864e5);
    return drin ? null : tagKey;
  }, [tagKey, montagKey]);
  // E-567 Fix-Runde 1: Scheitert das Laden, steht es nicht mehr nur oben unter der Werkzeugzeile (wer unten auf
  // „Aktualisieren“ drückte, sah nichts — der Knopf sprang still zurück). Es kommt eine Meldung ins Bild: nach einem Klick
  // (laut) immer, beim stillen Neuladen nur, wenn der Fehler neu ist (nicht alle zwei Minuten dieselbe Meldung).
  const meldenRef = useRef(melden);
  meldenRef.current = melden;
  const fehlerBisher = useRef<string | null>(null);
  const laden = useCallback((laut = false) => {
    const tagMs = tagFenster ? ausKey(tagFenster).getTime() : null;
    const von = new Date(Math.min(Date.now() - 14 * 864e5, ausKey(montagKey).getTime() - 864e5, tagMs != null ? tagMs - 864e5 : Infinity));
    const bis = new Date(Math.max(Date.now() + 28 * 864e5, ausKey(montagKey).getTime() + 9 * 864e5, tagMs != null ? tagMs + 2 * 864e5 : -Infinity));
    setLaedtNeu(true);
    const scheitern = (text: string) => {
      if (laut || fehlerBisher.current == null) meldenRef.current(text === "Keine Verbindung." ? "Keine Verbindung zum Server — der Kalender wurde nicht geladen." : text, "fehler");
      fehlerBisher.current = text; setFehler(text);
    };
    api(`/agent/calendar?from=${encodeURIComponent(von.toISOString())}&to=${encodeURIComponent(bis.toISOString())}`).then((r) => {
      if (r.ok) { setTermine([...(r.json.data ?? []), ...(r.json.gebuchteTermine ?? [])]); setFehler(null); fehlerBisher.current = null; setStandAm(new Date()); setGeladen({ von: von.getTime(), bis: bis.getTime() }); }
      else scheitern(r.json?.error || "Der Kalender konnte nicht geladen werden.");
      setLaedt(false); setLaedtNeu(false);
    }).catch(() => { scheitern("Keine Verbindung."); setLaedt(false); setLaedtNeu(false); });
  }, [montagKey, tagFenster]);
  useEffect(() => { laden(); }, [laden]);
  useEffect(() => {
    api("/agent/arbeitszeiten").then((r) => { if (r.ok) { setBloecke(r.json.bloecke || []); setStundenWoche(Number(r.json.stundenProWoche ?? 0)); setVollstaendig(!!r.json.vollstaendig); } }).catch(() => {});
  }, []);

  const freiAm = useCallback((wd: number) => bloecke.filter((b) => b.wochentag === wd).map((b) => [hm(b.von), hm(b.bis)] as [number, number]), [bloecke]);
  const inVerfuegbarkeit = useCallback((d: Date) => { const m = minuten(d); return freiAm(teile(d).wd).some(([v, b]) => m >= v && m < b); }, [freiAm]);

  const ueberfaellig = useMemo(() => termine.filter((a) => !a.abgesagt && tZeit(a) < jetzt && dayKey(tZeit(a)) !== heuteKey).sort((a, b) => +tZeit(a) - +tZeit(b)), [termine, jetzt, heuteKey]);
  const proTag = useCallback((key: string) => termine.filter((a) => dayKey(tZeit(a)) === key).sort((a, b) => +tZeit(a) - +tZeit(b)), [termine]);
  const heuteListe = useMemo(() => proTag(heuteKey), [proTag, heuteKey]);
  const tagListe = useMemo(() => proTag(tagKey), [proTag, tagKey]);

  // ── 24.08.2026: „HEUTE N TERMINE" HIESS HIER ETWAS ANDERES ALS AUF DEM DASHBOARD ──
  // Diese Seite mischt ZWEI Quellen: gebuchte Termine UND selbst notierte Rückrufe/Zahlungs-Zusagen. Die Zahl
  // „Termine" ist dieselbe wie auf dem Dashboard (gebucht, nicht abgesagt); die Rückrufe stehen in ihrer eigenen Kachel.
  const heuteTermine = useMemo(() => heuteListe.filter((a) => a.quelle === "termin" && !a.abgesagt), [heuteListe]);
  const heuteRueckrufe = useMemo(() => heuteListe.filter((a) => a.quelle !== "termin"), [heuteListe]);
  const wocheGesamt = useMemo(
    () => wochenKeys.reduce((s, k) => s + proTag(k).filter((a) => !a.abgesagt).length, 0),
    [wochenKeys, proTag],
  );

  // ── Aktionen (unverändert aus kalender.tsx; Rückmeldung jetzt über rueck) ──
  const entfernen = (a: Termin) => { entfernt.current = tKey(a); setTermine((v) => v.filter((x) => tKey(x) !== tKey(a))); };
  // ══════════════════════════════════════════════════════════════════════════
  // DER HAKEN — UND WOHIN DER KUNDE DANACH GEHT (Justin, 25.08.2026)
  // „Wenn ich im Kalender auf den Haken klicke, dass es gepasst hat — wo verschwindet der Kunde dann hin?"
  // Die ehrliche Antwort war: nirgendwohin (GEMESSEN: 47 von 69 erledigten Terminen ohne Gesprächsergebnis).
  // NACHHER fragt „Erledigt“ nach dem Ergebnis, bevor es den Termin schließt — mit GENAU denselben Wegen wie das
  // Softphone nach dem Auflegen (shared/fiaon-anruf-nachbereitung.ts). Startgespräche behalten ihren eigenen Weg.
  // ══════════════════════════════════════════════════════════════════════════
  const erledigt = async (a: Termin) => {
    const art = a.terminArtText || (a.quelle ? terminArtAusQuelle(a.quelle).text : "");
    const istStart = a.quelle === "onboarding_call" || art === "Onboarding";
    // E-458 Nr. 11: Ein Global-Gespräch fragt nicht nach dem Privat-Ergebnis — „Stattgefunden“ schließt es direkt.
    if (!istStart && !tIstGlobal(a) && a.person_id) { setAbschluss(a); return; }
    setFehlerAm(null);
    setBusy(tKey(a));
    const r = a.art === "termin"
      ? await sicher(api(`/agent/termine/${a.id}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis: "erledigt" }) }))
      : await sicher(api(`/agent/calendar/${a.id}/done`, { method: "POST" }));
    setBusy(null);
    if (r.ok) { rueck(a, r.json?.hinweis || "Termin als erledigt markiert."); entfernen(a); setDetail(null); laden(); } else rueck(a, r.json?.error || "Das hat nicht geklappt.", true);
  };

  /** Der Termin, für den gerade das Ergebnis gefragt wird (steht IN seiner Akte). */
  const [abschluss, setAbschluss] = useState<Termin | null>(null);

  /** Ergebnis festhalten UND den Termin schließen — in dieser Reihenfolge. */
  const abschlussBuchen = async (a: Termin, art: string, zusatz: Record<string, unknown>) => {
    // ── 05.10.2026 (E-283): EIN LIMIT-GESPRÄCH ZÄHLT NUR GEFÜHRT ──────────────
    // Kam es nicht zustande, nimmt es den Weg von „Kam nicht zustande": Der Kunde bekommt „Wir haben Sie verpasst"
    // mit dem Link in seinen Bereich bzw. die Bitte um die richtige Nummer, und bucht neu.
    if (tIstLimit(a) && LIMIT_NICHT_GEFUEHRT.includes(art)) {
      const ok = await nichtZustande(a, art === "nummer_falsch" ? "nummer_falsch" : "nicht_erschienen");
      if (ok) setAbschluss(null);
      return ok;
    }
    setFehlerAm(null);
    setBusy(tKey(a));
    const e = await sicher(api(`/agent/crm/kunden/${a.person_id}/aktivitaet`, {
      method: "POST", body: JSON.stringify({ art, ...zusatz }),
    }));
    if (!e.ok) { setBusy(null); rueck(a, e.json?.error || "Das Ergebnis wurde nicht gespeichert.", true); return false; }
    // Erst wenn das Ergebnis steht, wird der Termin geschlossen. Andersherum wäre der Termin weg und das Ergebnis verloren.
    // E-283: `gefuehrt` sagt dem Server, ob das Gespräch stattfand — beim Limit-Gespräch zählt nur das.
    const r = a.art === "termin"
      ? await sicher(api(`/agent/termine/${a.id}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis: "erledigt", gefuehrt: !LIMIT_NICHT_GEFUEHRT.includes(art) }) }))
      : await sicher(api(`/agent/calendar/${a.id}/done`, { method: "POST" }));
    setBusy(null);
    rueck(a, r.ok ? (e.json?.meldung || "Ergebnis festgehalten.") : (r.json?.error || "Ergebnis steht, Termin blieb offen."), !r.ok);
    setAbschluss(null); entfernen(a); setDetail(null); laden();
    return true;
  };
  /**
   * Der Termin kam nicht zustande — mit Grund, und der Grund entscheidet.
   * 24.08.2026 (Justin): „wenn man aufs X klickt, eben wieder gefragt warum nicht, und entsprechend dann ein
   * E-Mail-Event auslösen (aber auch die Funktion: Kunde löschen!)". Der Server bekommt den Grund und löst die passende
   * Nachricht aus. E-567: Die Rückfrage vor „kein Interesse“ steht im Office-Dialog (vorher ein Browserfenster).
   */
  const nichtZustande = async (a: Termin, grund: string, opt: { ohneMail?: boolean } = {}): Promise<boolean> => {
    // E-490 F6: Beim Global-Gespräch fragen „Nicht erreicht“ und „Nummer falsch“ vorher in der Akte — mit dem Haken
    // „Kunde schon persönlich angeschrieben — keine Mail und keine WhatsApp“ (ohneMail). Der Server wertet ihn nur bei diesen Gründen.
    const ohneMail = tIstGlobal(a) && GLOBAL_GRUENDE_MIT_MAIL.includes(grund) && opt.ohneMail === true;
    // E-458 Nr. 11: Beim Global-Gespräch sperrt „kein Interesse“ niemanden — die Firma geht im Cockpit auf „kein Interesse“.
    if (grund === "kein_interesse" && tIstGlobal(a)) {
      if (!(await fragen({ titel: `${tName(a)} hat kein Interesse mehr?`, text: "Die Firma steht im Firmen-Cockpit dann auf „kein Interesse“. Es geht keine Mail raus.", ja: "Ja, kein Interesse" }))) return false;
    } else if (grund === "kein_interesse") {
      // E-567: Bei einem selbst notierten Rückruf hakt jeder Grund den Eintrag nur ab (POST …/done) — die Rückfrage sagt
      // das jetzt auch so (vorher versprach sie eine Sperre, die bei diesen Einträgen nie passiert).
      const sicherJa = await fragen(a.art === "termin"
        ? { titel: `${tName(a)} will nicht mehr?`, text: "Der Mensch wird gesperrt: Er erscheint bei keinem Mitarbeiter mehr, und die Verteilung fasst ihn nicht mehr an.", folge: "Zahlungs- und Vertragsdaten bleiben erhalten — gelöscht wird nichts.", ja: "Ja, sperren" }
        : { titel: `${tName(a)} will nicht mehr?`, text: "Das ist ein selbst notierter Rückruf: Er wird nur abgehakt. Es geht keine Mail raus, und gesperrt wird niemand.", ja: "Ja, abhaken" });
      if (!sicherJa) return false;
    }
    setFehlerAm(null);
    setBusy(tKey(a));
    const r = a.art === "termin"
      ? await sicher(api(`/agent/termine/${a.id}/nicht-zustande`, { method: "POST", body: JSON.stringify({ grund, ...(ohneMail ? { ohneMail: true } : {}) }) }))
      : await sicher(api(`/agent/calendar/${a.id}/done`, { method: "POST" }));
    setBusy(null);
    if (r.ok) { rueck(a, r.json?.hinweis || "Vermerkt."); entfernen(a); setDetail(null); laden(); }
    else rueck(a, r.json?.error || "Das hat nicht geklappt.", true);
    return r.ok;
  };

  const verpasst = async (a: Termin, opt: { ohneMail?: boolean } = {}): Promise<boolean> => {
    if (a.art !== "termin") return false;
    // E-458 Nr. 11 / E-490 F6: Beim Global-Gespräch fragt „Nicht erreicht“ vorher in der Akte (mit dem Haken
    // „schon persönlich angeschrieben“) — der Klick schickt sonst dem Unternehmen eine Mail.
    const ohneMail = tIstGlobal(a) && opt.ohneMail === true;
    setFehlerAm(null);
    setBusy(tKey(a));
    const r = await sicher(api(`/agent/termine/${a.id}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis: "verpasst", ...(ohneMail ? { ohneMail: true } : {}) }) }));
    setBusy(null);
    if (r.ok) { rueck(a, r.json?.hinweis || "Als nicht erschienen vermerkt."); entfernen(a); setDetail(null); laden(); return true; }
    rueck(a, r.json?.error || "Das hat nicht geklappt.", true); return false;
  };
  // ── ZWEI ARTEN, ZWEI WEGE (25.08.2026) ──────────────────────────────────
  // Daniel und Florentine: „Eine Funktion zum Verschieben fehlt." Die ART entscheidet, welcher Weg genommen wird:
  // gebuchter Termin → /agent/termine/:id/verschieben, Rückruf aus dem Verlauf → /agent/calendar/:id/reschedule.
  const verschieben = async (a: Termin, wert: string) => {
    setFehlerAm(null);
    setBusy(tKey(a));
    const r = a.art === "termin"
      ? await sicher(api(`/agent/termine/${a.id}/verschieben`, { method: "POST", body: JSON.stringify({ beginn: wert }) }))
      : await sicher(api(`/agent/calendar/${a.id}/reschedule`, { method: "POST", body: JSON.stringify({ scheduledAt: wert }) }));
    setBusy(null);
    if (r.ok) { rueck(a, r.json?.hinweis ? `${r.json.meldung} ${r.json.hinweis}` : (r.json?.meldung || "Termin verschoben.")); setDetail(null); laden(); return true; }
    rueck(a, r.json?.error || "Das hat nicht geklappt.", true); return false;
  };
  const uebergeben = async (a: Termin, agentId: number, grund: string, trotzdem = false): Promise<boolean> => {
    setFehlerAm(null);
    setBusy(tKey(a));
    const r = await sicher(api(`/agent/termine/${a.id}/uebergeben`, { method: "POST", body: JSON.stringify({ agentId, grund, trotzdem }) }));
    setBusy(null);
    if (r.ok) { rueck(a, r.json?.hinweis || "Termin übergeben."); setDetail(null); laden(); return true; }
    // 04.09.2026 (E-120): Der Kollege hat zur Terminzeit keine Zeit hinterlegt.
    // Die Leitung darf übersteuern (Krankheit, Vertretung) — mit Rückfrage (E-567: im Office-Dialog).
    if (r.status === 409 && r.json?.code === "NICHT_VERFUEGBAR" && !trotzdem && r.json?.hinweis?.includes("Leitung")) {
      if (await fragen({ titel: "Trotzdem übergeben?", text: String(r.json.error || ""), folge: "Der Grund steht dann im Verlauf des Kunden.", ja: "Trotzdem übergeben" })) {
        return uebergeben(a, agentId, `${grund} (außerhalb seiner Zeiten, Leitung hat übersteuert)`, true);
      }
      return false;
    }
    rueck(a, r.json?.error || "Die Übergabe hat nicht geklappt.", true); return false;
  };
  const absagen = async (a: Termin): Promise<boolean> => {
    if (a.art !== "termin") return false;
    setFehlerAm(null);
    setBusy(tKey(a));
    const r = await sicher(api(`/agent/termine/${a.id}/absagen`, { method: "POST" }));
    setBusy(null);
    if (r.ok) { rueck(a, "Termin abgesagt – der Kunde wird informiert."); setDetail(null); laden(); return true; }
    rueck(a, r.json?.error || "Das hat nicht geklappt.", true); return false;
  };

  // ── Vorschau im Wochenraster (Maus drauf = Vorschau, Klick = der Termin im Blatt rechts) ────────
  const [popover, setPopover] = useState<{ a: Termin; fest: boolean; links: number; oben: number } | null>(null);
  const wocheRef = useRef<HTMLDivElement | null>(null);

  // ── DAS ZEITFENSTER UND DIE STUNDENHÖHE (24.08.2026) ─────────────────────
  // Erst das Fenster aus Arbeitszeiten UND Terminen, dann die Stundenhöhe, die dieses Fenster in den freien Platz einpasst.
  const [platzH, setPlatzH] = useState(620);
  const [vonStunde, bisStunde] = useMemo(() => {
    const alleBloecke: [number, number][] = [];
    for (let wd = 1; wd <= 7; wd++) alleBloecke.push(...freiAm(wd));
    const inWoche = termine.filter((a) => wochenKeys.includes(dayKey(tZeit(a))));
    return zeitFenster(alleBloecke, inWoche.map((a) => minuten(tZeit(a))));
  }, [freiAm, termine, wochenKeys]);
  const spanne = Math.max(1, bisStunde - vonStunde);
  const vonMin = vonStunde * 60;
  const stundePx = Math.min(STUNDE_PX_MAX, Math.max(STUNDE_PX_MIN, Math.floor(platzH / spanne)));
  const rasterPx = spanne * stundePx;
  const arbeitsplatz = bereich === "ich" && (ansicht === "tag" || handy);

  // Wie viel Platz ist da? Vom oberen Rand des Rasters bis zum Fensterende, abzüglich Kopfzeile, Legende und Luft.
  // E-567: neu abgestimmt auf die helle Fläche (ohne den Zoom der alten dunklen Fläche).
  useEffect(() => {
    if (ansicht !== "woche" || laedt || arbeitsplatz) return;
    const messen = () => {
      const el = wocheRef.current;
      if (!el) return;
      const oben = el.getBoundingClientRect().top + window.scrollY;
      const KOPFZEILE = 62;   // die Tagesleiste im Raster
      const RESERVE = 44;     // Rand der Karte + Luft zum Fensterende
      const frei = window.innerHeight - Math.min(oben, 520) - KOPFZEILE - RESERVE;
      setPlatzH((alt) => (Math.abs(alt - frei) > 4 ? Math.max(260, frei) : alt));
    };
    messen();
    window.addEventListener("resize", messen);
    const t = window.setTimeout(messen, 120);   // nach dem ersten Aufbau nachfassen
    return () => { window.removeEventListener("resize", messen); window.clearTimeout(t); };
  }, [ansicht, laedt, spanne, arbeitsplatz]);
  const hoverTimer = useRef<number | null>(null);
  const zuTimer = useRef<number | null>(null);
  useEffect(() => () => { if (hoverTimer.current) window.clearTimeout(hoverTimer.current); if (zuTimer.current) window.clearTimeout(zuTimer.current); }, []);
  const popAuf = (a: Termin, el: HTMLElement, fest: boolean) => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (zuTimer.current) window.clearTimeout(zuTimer.current);
    const r = el.getBoundingClientRect();
    const links = r.right + 316 < window.innerWidth ? r.right + 10 : Math.max(8, r.left - 312);
    const oben = Math.max(12, Math.min(window.innerHeight - 320, r.top - 6));
    setPopover({ a, fest, links, oben });
  };
  const hoverAuf = (a: Termin, el: HTMLElement) => {
    if (popover?.fest || detail) return;
    if (!window.matchMedia?.("(hover: hover)").matches) return;   // am Touch-Gerät öffnet der Tipp gleich den Termin
    if (zuTimer.current) window.clearTimeout(zuTimer.current);
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => popAuf(a, el, false), 120);
  };
  const hoverZu = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (zuTimer.current) window.clearTimeout(zuTimer.current);
    zuTimer.current = window.setTimeout(() => setPopover((p) => (p && !p.fest ? null : p)), 250);
  };
  /** Klick auf einen Block (Woche) oder eine Zeile im Blatt-Modus: der Termin im Blatt rechts. */
  const imBlattOeffnen = (a: Termin) => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    setPopover(null); setFehlerAm(null); setDetail(a);
  };

  // ── B: DIE LISTE LINKS UND IHRE AUSWAHL (E-567) ───────────────────────────────
  const [auswahl, setAuswahl] = useState<string | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const wocheListe = useMemo(() => wochenKeys.flatMap((k) => proTag(k)), [wochenKeys, proTag]);
  const gezeigt = useMemo(() => (arbeitsplatz ? (ansicht === "tag" ? tagListe : wocheListe) : []), [arbeitsplatz, ansicht, tagListe, wocheListe]);
  const gezeigtKeys = useMemo(() => new Set(gezeigt.map(tKey)), [gezeigt]);
  // „Überfällig“ unter der Liste — ohne die Einträge, die darüber schon stehen (sonst stünde ein Termin zweimal da).
  const ueberfaelligListe = useMemo(() => ueberfaellig.filter((a) => !gezeigtKeys.has(tKey(a))), [ueberfaellig, gezeigtKeys]);
  const liste = useMemo(() => [...gezeigt, ...ueberfaelligListe], [gezeigt, ueberfaelligListe]);
  const gewaehlt = liste.find((a) => tKey(a) === auswahl) ?? liste[0] ?? null;
  // Gespeichert, und die Zeile ist danach weg: die nächste in derselben Liste rückt nach — der Fluss reißt nicht ab.
  const vorige = useRef<string[]>([]);
  // Welcher Termin stand zuletzt in der Akte? (Auch ohne Klick — dann ist es der erste der Liste.)
  const vorigeAnzeige = useRef<string | null>(null);
  useEffect(() => {
    const keys = liste.map(tKey);
    const war = vorigeAnzeige.current;
    if (war && !keys.includes(war)) {
      const alt = vorige.current.indexOf(war);
      const nachAktion = entfernt.current === war;
      const naechste = nachAktion && alt >= 0 && keys.length ? liste[Math.min(alt, keys.length - 1)] : null;
      if (auswahl === war || nachAktion) setAuswahl(naechste ? tKey(naechste) : null);
      if (nachAktion && handy && mobilAkte && !formOffen) {
        // E-567 Fix-Runde 1 (Handy): Der Termin ist erledigt und weg — zurück in die Liste. Vorher stand die Bestätigung über
        // der Akte des NÄCHSTEN Kunden, ohne Namen, und der Fokus fiel ins Leere. Jetzt: Liste, Bestätigung darüber, Fokus
        // auf der nachgerückten Zeile; unter der Meldung oben (am Handy steht sie oben) bleibt Platz.
        setMobilAkte(false);
        window.setTimeout(() => {
          const ziel = (naechste ? document.getElementById(zeilenId(naechste)) : null) ?? listeKopfRef.current;
          if (!ziel) return;
          const bestaetigung = flaecheRef.current?.querySelector<HTMLElement>(".r-kalender-liste > .r-kalender-bestaetigung");
          const oben = (bestaetigung ?? ziel).getBoundingClientRect().top + window.scrollY - 96;
          window.scrollTo({ top: Math.max(0, oben), behavior: sanft() });
          ziel.focus({ preventScroll: true });
        }, 80);
      } else if (nachAktion && (!document.activeElement || document.activeElement === document.body)) {
        // Der Fokus fällt nicht ins Leere: auf die nachgerückte Zeile — sonst auf die Akte rechts (dort steht die Bestätigung).
        window.requestAnimationFrame(() => (naechste ? document.getElementById(zeilenId(naechste)) : akteRef.current)?.focus({ preventScroll: true }));
      }
    }
    if (entfernt.current && !keys.includes(entfernt.current)) entfernt.current = null;
    vorige.current = keys;
  }, [liste]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { vorigeAnzeige.current = gewaehlt ? tKey(gewaehlt) : null; });

  const flaecheRef = useRef<HTMLDivElement>(null);
  const akteRef = useRef<HTMLElement>(null);
  const ueberRef = useRef<HTMLDivElement>(null);
  /** Kopf der Liste links — Ziel für den Fokus nach dem Wechsel Woche → Tag (vorher fiel er ins Leere). */
  const listeKopfRef = useRef<HTMLHeadingElement>(null);
  const leisteRef = useRef<HTMLDivElement>(null);

  // ── E-567 Fix-Runde 1: KEIN STILLER DATENVERLUST ───────────────────────────────────────────────────────────
  // Ein Klick auf eine andere Zeile, auf „Öffnen“ in „Als Nächstes“ oder auf ein anderes Formular schloss „Termin anlegen“
  // bzw. „Zeit blockieren“ ohne Rückfrage — was schon eingetragen war, war weg. Jetzt fragt der Office-Dialog, wenn etwas drinsteht.
  const formDirty = useRef(false);
  const darfFormVerlassen = async (): Promise<boolean> => {
    if (!arbeitsplatz || !(anlegen || sperrOffen) || !formDirty.current) return true;
    const ja = await fragen({
      titel: anlegen ? "„Termin anlegen“ verlassen?" : "„Zeit blockieren“ verlassen?",
      text: "Was du schon eingetragen hast, geht dabei verloren.", ja: "Ja, verlassen", nein: "Weiter ausfüllen",
    });
    if (ja) formDirty.current = false;
    return ja;
  };
  /** Ein Formular aus der Werkzeugzeile öffnen — mit derselben Rückfrage, wenn im offenen schon etwas steht. */
  const oeffneForm = async (art: "anlegen" | "sperren" | "abo") => {
    const schon = art === "anlegen" ? anlegen : art === "sperren" ? sperrOffen : aboOffen;
    if (!schon && !(await darfFormVerlassen())) return;
    if (art === "anlegen") setAnlegen(true);
    else if (art === "sperren") setSperrOffen(true);
    else { setAboUmfang("eigene"); setAboOffen(true); }
  };
  /**
   * Am Handy: Tag/Woche, ‹ ›, „Heute“, Ich/Team und die Kacheln zeigen wieder die Liste. Vorher blieb die Akte des alten
   * Termins stehen, und die Liste darunter wechselte unsichtbar (ein offenes Formular bleibt offen — es geht nichts verloren).
   */
  const zurListeAmHandy = () => { if (handy && mobilAkte && !(anlegen || sperrOffen || aboOffen)) setMobilAkte(false); };
  // Gespeichert: Die Bestätigung steht oben in der Akte — dorthin, falls die Akte (oder am Handy die Seite) weiter unten stand.
  useEffect(() => {
    if (!gemeldet || !arbeitsplatz) return;
    const t = window.requestAnimationFrame(() => {
      const el = akteRef.current; if (!el) return;
      if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior: sanft() });
      if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: sanft() });
    });
    return () => window.cancelAnimationFrame(t);
  }, [gemeldet?.nr]); // eslint-disable-line react-hooks/exhaustive-deps
  const waehlen = async (a: Termin) => {
    if (!(await darfFormVerlassen())) return;
    setAuswahl(tKey(a)); setGemeldet(null);
    if (abschluss && tKey(abschluss) !== tKey(a)) setAbschluss(null);
    setAnlegen(false); setSperrOffen(false); setAboOffen(false);
    // Am Handy wird die Akte zur ganzen Seite: nach oben an ihren Anfang, der Fokus geht mit (die Zeile ist dann ausgeblendet).
    if (handy) { setMobilAkte(true); window.requestAnimationFrame(() => { flaecheRef.current?.scrollIntoView({ block: "start", behavior: sanft() }); akteRef.current?.focus({ preventScroll: true }); }); }
  };
  const zurueckZurListe = () => {
    const vorher = gewaehlt;
    // E-567 Fix-Runde 1: Kam das Formular aus der Werkzeugzeile („Termin anlegen“ …), geht „Zurück“ dorthin — nicht zu
    // einer Zeile, die man gar nicht angetippt hatte.
    const knopf = formOffen && oeffner.current?.isConnected && oeffner.current.closest(".r-kalender-leiste") ? oeffner.current : null;
    setMobilAkte(false); setAnlegen(false); setSperrOffen(false); setAboOffen(false); setAbschluss(null);
    window.requestAnimationFrame(() => {
      if (knopf) { knopf.scrollIntoView({ block: "center", behavior: sanft() }); knopf.focus({ preventScroll: true }); return; }
      const z = vorher ? document.getElementById(zeilenId(vorher)) : null; (z ?? flaecheRef.current)?.scrollIntoView({ block: "center", behavior: sanft() }); z?.focus({ preventScroll: true });
    });
  };
  const tasten = (e: React.KeyboardEvent, gruppe: Termin[]) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = Math.max(0, gruppe.findIndex((x) => gewaehlt && tKey(x) === tKey(gewaehlt)));
    const n = gruppe[Math.max(0, Math.min(gruppe.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setAuswahl(tKey(n)); document.getElementById(zeilenId(n))?.focus(); }
  };
  /** Pfeiltasten in der Überfällig-Karte unter dem Raster (dort wählt eine Zeile nichts aus — sie öffnet das Blatt). */
  const tastenFokus = (e: React.KeyboardEvent, gruppe: Termin[]) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = gruppe.findIndex((x) => document.activeElement?.id === zeilenId(x));
    const n = gruppe[Math.max(0, Math.min(gruppe.length - 1, (i < 0 ? 0 : i) + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) document.getElementById(zeilenId(n))?.focus();
  };
  /**
   * Eine Zeile der Liste. E-567 Fix-Runde 1: Nur EINE Zeile je Liste ist ein Tab-Halt (die gewählte, sonst die erste) —
   * vorher war jede Zeile ein eigener Halt, bis „Zur Akte“ waren es viele Tab-Schritte. Pfeiltasten wählen, Enter öffnet
   * die Kundenakte (wie vor dem Umbau), Klick und Leertaste wählen aus.
   */
  const zeile = (a: Termin, i: number, gruppe: Termin[], datum = false) => {
    const fokus = gewaehlt && gruppe.some((x) => tKey(x) === tKey(gewaehlt)) ? tKey(gewaehlt) : gruppe[0] ? tKey(gruppe[0]) : null;
    return <ListenZeile key={tKey(a)} a={a} i={i} datum={datum} an={!!gewaehlt && tKey(gewaehlt) === tKey(a)} tab={fokus === tKey(a) ? 0 : -1}
                        ausser={!inVerfuegbarkeit(tZeit(a))} jetzt={jetzt.getTime()} onWaehlen={() => void waehlen(a)} onAkte={() => zurAkte(a)} />;
  };
  /**
   * Die Einträge eines Tages in der Reihenfolge der Uhrzeit — E-567 Fix-Runde 1: gesperrte Zeiten stehen jetzt ZWISCHEN den
   * Terminen, wo sie hingehören (vorher immer ganz oben, auch 21:00 über dem Termin um 10:00). Die Termine bleiben Listen
   * (Pfeiltasten springen über eine Sperre hinweg), die Sperre steht als eigene Zeile dazwischen.
   */
  const tagesFolge = (key: string, termineDesTages: Termin[], label: string): ReactNode[] => {
    const sp = sperrenAm(key).map((s) => ({ s, ab: sperreMinuten(s, key)[0] })).sort((x, y) => x.ab - y.ab);
    const teileListe: ReactNode[] = []; let block: Termin[] = []; let j = 0;
    const zeilenAbschliessen = () => {
      if (!block.length) return;
      const b = block; block = [];
      teileListe.push(
        <div key={`z-${tKey(b[0])}`} className="r-kalender-zeilen" role="listbox" aria-label={label} onKeyDown={(e) => tasten(e, termineDesTages)}>
          {b.map((a) => zeile(a, termineDesTages.indexOf(a), termineDesTages))}
        </div>,
      );
    };
    const sperrZeile = (s: Sperre) => <SperrZeile key={`s${s.id}`} s={s} busy={sperrBusy} fehler={freiFehler?.id === s.id ? freiFehler.text : null} onFrei={() => void sperreFrei(s)} />;
    for (const a of termineDesTages) {
      const ab = minuten(tZeit(a));
      while (j < sp.length && sp[j].ab <= ab) { zeilenAbschliessen(); teileListe.push(sperrZeile(sp[j].s)); j++; }
      block.push(a);
    }
    zeilenAbschliessen();
    while (j < sp.length) { teileListe.push(sperrZeile(sp[j].s)); j++; }
    return teileListe;
  };
  /** Liegt dieser Tag außerhalb dessen, was zuletzt geladen wurde? (Dann lädt er noch — oder das Laden ist gescheitert.) */
  const nichtGeladen = (key: string) => !!geladen && (ausKey(key).getTime() < geladen.von || ausKey(key).getTime() > geladen.bis);
  /** Woche → ein Tag (Kopf im Raster): danach steht der Fokus auf dem Kopf der Tagesliste — vorher fiel er ins Leere. */
  const zumTag = (key: string) => {
    setTagKey(key); setAnsicht("tag");
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => listeKopfRef.current?.focus({ preventScroll: true })));
  };
  // ── E-567 Fix-Runde 1: KLICK = BLATT, DOPPELKLICK = KUNDENAKTE (Woche) ─────────────────────────────────────────
  // Vorher öffnete der erste Klick sofort das Blatt — sein Schleier fing den zweiten Klick ab, der versprochene Doppelklick
  // zur Kundenakte tat nichts. Jetzt wartet der Klick einen Augenblick (240 ms); kommt der zweite, geht es zur Akte.
  // Tastatur (Enter/Leertaste, detail 0) und Touch öffnen sofort — dort gibt es keinen Doppelklick.
  const klickZeit = useRef<number | null>(null);
  useEffect(() => () => { if (klickZeit.current) window.clearTimeout(klickZeit.current); }, []);
  const blockKlick = (a: Termin, e?: React.MouseEvent) => {
    if (klickZeit.current) { window.clearTimeout(klickZeit.current); klickZeit.current = null; }
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (!e || e.detail === 0 || !window.matchMedia?.("(hover: hover)").matches) { imBlattOeffnen(a); return; }
    if (e.detail > 1) return;   // der zweite Klick eines Doppelklicks — onDoubleClick übernimmt
    klickZeit.current = window.setTimeout(() => { klickZeit.current = null; imBlattOeffnen(a); }, 240);
  };
  const blockDoppel = (a: Termin) => {
    if (klickZeit.current) { window.clearTimeout(klickZeit.current); klickZeit.current = null; }
    zurAkte(a);
  };
  /** Einen Termin zeigen (Direktlink, „Als Nächstes“): in der Liste wählen — sonst im Blatt rechts. */
  const zeigeTermin = async (t: Termin) => {
    const k = tKey(t);
    if (arbeitsplatz) {
      if (!(await darfFormVerlassen())) return;
      const sichtbar = (ansicht === "tag" ? tagListe : wocheListe).some((x) => tKey(x) === k) || ueberfaellig.some((x) => tKey(x) === k);
      if (!sichtbar) { setAnsicht("tag"); setTagKey(dayKey(tZeit(t))); }
      setAuswahl(k); setGemeldet(null); setAnlegen(false); setSperrOffen(false); setAboOffen(false);
      if (handy) setMobilAkte(true);
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        if (handy) { flaecheRef.current?.scrollIntoView({ block: "start", behavior: sanft() }); akteRef.current?.focus({ preventScroll: true }); }
        else { document.getElementById(zeilenId(t))?.scrollIntoView({ block: "nearest", behavior: sanft() }); akteRef.current?.scrollIntoView({ block: "nearest", behavior: sanft() }); akteRef.current?.focus({ preventScroll: true }); }
      }));
    } else imBlattOeffnen(t);
  };
  // Team: „Aktualisieren“ im Fuß lädt auch den Teamkalender neu (Zähler statt Ref — der Teamkalender hört darauf).
  const [teamNeu, setTeamNeu] = useState(0);
  /**
   * Team-Blatt „Unter „Ich“ öffnen“ (der eigene Termin): wechselt zu „Ich“, auf den Tag des Termins, und wählt ihn aus —
   * vorher stand dort nur der Satz „alles Weitere unter „Ich““, und man musste ihn selbst suchen.
   */
  const imIchOeffnen = (id: number, beginn: string) => {
    const t = termine.find((x) => x.art === "termin" && Number(x.id) === id) ?? null;
    setBereich("ich"); setAnsicht("tag"); setTagKey(dayKey(t ? tZeit(t) : new Date(beginn)));
    setGemeldet(null); setAnlegen(false); setSperrOffen(false); setAboOffen(false);
    if (!t) return;
    setAuswahl(tKey(t));
    if (handy) setMobilAkte(true);
    // Der Fokus landet auf dem gewählten Termin (am Handy auf seiner Akte) — nicht im Leeren, wenn das Blatt zugeht.
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      if (handy) { flaecheRef.current?.scrollIntoView({ block: "start", behavior: sanft() }); akteRef.current?.focus({ preventScroll: true }); }
      else { const z = document.getElementById(zeilenId(t)); z?.scrollIntoView({ block: "nearest", behavior: sanft() }); z?.focus({ preventScroll: true }); }
    }));
  };
  const zuUeberfaellig = () => {
    if (!ueberfaellig.length) return;
    if (bereich !== "ich") setBereich("ich");
    const erstes = ueberfaelligListe[0] ?? ueberfaellig[0];
    if (!handy && (ansicht === "tag" || bereich !== "ich")) setAuswahl(tKey(erstes));
    // E-567 Fix-Runde 1: Am Handy mit offener Akte tat die Kachel nichts (die Liste war ausgeblendet) — jetzt erst die Liste.
    zurListeAmHandy();
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      (ueberRef.current ?? document.getElementById(zeilenId(erstes)))?.scrollIntoView({ block: "start", behavior: sanft() });
    }));
  };
  /** E-567 Fix-Runde 1: „Diese Woche“ — am Handy steht die Woche weit unter der Kachel; die Seite rückt zur Werkzeugzeile. */
  const zurWoche = () => {
    setBereich("ich"); setAnsicht("woche"); zurListeAmHandy();
    if (handy) window.requestAnimationFrame(() => window.requestAnimationFrame(() => leisteRef.current?.scrollIntoView({ block: "start", behavior: sanft() })));
  };

  // E-458 Nr. 11: Die Aufgabe „Ergebnis fehlt“ verlinkt /agent/kalender?termin=<id> — der Termin öffnet sich gleich.
  // E-567: auch ein zweiter Link, wenn man schon im Kalender ist; steht der Termin nicht (mehr) im Kalender, sagt es eine Meldung.
  const suche = useSearch();
  const tiefLink = useRef<number | null>((() => {
    try { const v = Number(new URLSearchParams(window.location.search).get("termin")); return Number.isInteger(v) && v > 0 ? v : null; } catch { return null; }
  })());
  const ersteSuche = useRef(true);
  useEffect(() => {
    if (ersteSuche.current) { ersteSuche.current = false; return; }
    const v = Number(new URLSearchParams(suche).get("termin"));
    if (Number.isInteger(v) && v > 0) tiefLink.current = v;
  }, [suche]);
  useEffect(() => {
    const id = tiefLink.current;
    // E-567 Fix-Runde 1: erst nach einem GELUNGENEN Laden (standAm) — scheiterte das erste Laden, hieß es vorher
    // „Diesen Termin gibt es nicht mehr“, obwohl nur die Verbindung fehlte. Der Link wartet bis zum nächsten Laden.
    if (!id || laedt || !standAm) return;
    const t = termine.find((x) => x.art === "termin" && Number(x.id) === id);
    tiefLink.current = null;
    if (t) void zeigeTermin(t);
    else melden("Diesen Termin gibt es im Kalender nicht mehr — vielleicht ist er schon erledigt oder liegt bei einem Kollegen.", "fehler");
  }, [termine, laedt, suche, standAm]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Formulare: Anlegen, Zeit blockieren, Handy-Kalender — immer nur eins, rechts im Platz der Akte ─────
  useEffect(() => { if (anlegen) { setSperrOffen(false); setAboOffen(false); } }, [anlegen]);
  useEffect(() => { if (sperrOffen) { setAnlegen(false); setAboOffen(false); } }, [sperrOffen]);
  useEffect(() => { if (aboOffen) { setAnlegen(false); setSperrOffen(false); } }, [aboOffen]);
  const formOffen = anlegen || sperrOffen || aboOffen;
  const mobilDurchForm = useRef(false);
  const formKopfRef = useRef<HTMLHeadingElement>(null);
  // Auch beim Wechsel von einem Formular zum anderen (z. B. „Termin anlegen“ → „Zeit blockieren“) rückt es ins Bild.
  const formArt = anlegen ? "anlegen" : sperrOffen ? "sperren" : aboOffen ? "abo" : null;
  // Der Knopf, der das (zuletzt gewechselte) Formular geöffnet hat — gemerkt beim Zeichnen, bevor ein Feld mit autoFocus
  // den Fokus nimmt. Beim Schließen kehrt der Fokus genau dorthin zurück (nicht zum Knopf des ersten Formulars).
  const oeffner = useOeffner(formOffen);
  const vorigeFormArt = useRef<string | null>(null);
  if (formArt && vorigeFormArt.current && formArt !== vorigeFormArt.current && typeof document !== "undefined") {
    const aktiv = document.activeElement as HTMLElement | null;
    if (aktiv && aktiv !== document.body && !akteRef.current?.contains(aktiv)) oeffner.current = aktiv;
  }
  vorigeFormArt.current = formArt;
  /** Welches Formular zuletzt offen war — damit der Fokus beim Schließen einen Ersatz findet, wenn der Öffner weg ist. */
  const letzteFormArt = useRef<string | null>(null);
  useEffect(() => {
    if (formOffen) {
      letzteFormArt.current = formArt;
      if (arbeitsplatz) {
        if (handy && !mobilAkte) { mobilDurchForm.current = true; setMobilAkte(true); }
        window.requestAnimationFrame(() => {
          (handy ? flaecheRef.current : akteRef.current)?.scrollIntoView({ block: handy ? "start" : "nearest", behavior: sanft() });
          // Hat das Formular kein Feld mit Fokus, geht der Fokus aufs erste Feld (E-567 Fix-Runde 1: am Handy war die Akte beim
          // Aufbau noch ausgeblendet, autoFocus griff nicht — der Fokus landete auf der Überschrift statt im Suchfeld), sonst auf
          // die Überschrift (z. B. Handy-Kalender: dort gibt es kein Feld) — nie im Leeren.
          window.setTimeout(() => {
            const akte = akteRef.current;
            if (akte?.contains(document.activeElement)) return;
            const feld = akte?.querySelector<HTMLElement>(".r-kalender-formular input:not([type='checkbox']):not([readonly]), .r-kalender-formular select, .r-kalender-formular textarea");
            (feld ?? formKopfRef.current)?.focus({ preventScroll: true });
          }, 60);
        });
      }
    } else {
      if (mobilDurchForm.current) { mobilDurchForm.current = false; setMobilAkte(false); }
      const el = oeffner.current; oeffner.current = null;
      // Im Blatt gibt das Blatt den Fokus zurück; in der Akte rechts machen wir es hier (nur, wenn er sonst ins Leere fiele).
      // E-567 Fix-Runde 1: Kam das Formular aus der leeren Akte, ist sein Knopf beim Schließen neu gezeichnet (der alte ist weg) —
      // dann der gleichnamige Knopf dort, sonst der in der Werkzeugzeile.
      const art = letzteFormArt.current;
      const insLeere = () => !document.activeElement || document.activeElement === document.body;
      if (arbeitsplatz && insLeere()) {
        window.requestAnimationFrame(() => {
          if (!insLeere()) return;
          const ersatz = art ? (akteRef.current?.querySelector<HTMLElement>(`[data-form-knopf="${art}"]`) ?? leisteRef.current?.querySelector<HTMLElement>(`[data-form-knopf="${art}"]`)) : null;
          const ziel = el?.isConnected ? el : ersatz;
          if (!ziel) return;
          // Am Handy war die Akte die ganze Seite — der Knopf in der Werkzeugzeile rückt ins Bild, wo man weitermacht.
          if (handy) ziel.scrollIntoView({ block: "nearest", behavior: sanft() });
          ziel.focus({ preventScroll: true });
        });
      }
    }
  }, [formArt]); // eslint-disable-line react-hooks/exhaustive-deps
  // Wechsel zwischen Liste (Tag) und Raster (Woche/Team): das Blatt bzw. die Handy-Akte passt sich an.
  useEffect(() => { if (arbeitsplatz) { setDetail(null); setPopover(null); } else setMobilAkte(false); }, [arbeitsplatz]);

  // Frisch halten, ohne zu stören (E-567): alle zwei Minuten und beim Zurückkommen ins Fenster — nie, solange ein
  // Formular offen ist. VORHER lud „Ich“ nie von selbst neu: Buchungen von Kunden oder Mara erschienen erst nach F5.
  const akteForm = useRef(false);
  useEffect(() => {
    const leise = () => {
      if (document.visibilityState !== "visible" || formOffen || abschluss || detail || akteForm.current) return;
      if (standAm && Date.now() - standAm.getTime() < 60_000) return;
      laden();
    };
    const i = window.setInterval(leise, 120_000);
    window.addEventListener("focus", leise);
    return () => { window.clearInterval(i); window.removeEventListener("focus", leise); };
  }, [laden, formOffen, abschluss, detail, standAm]);

  const wochenTitel = `${datumKurz(ausKey(wochenKeys[0]))} – ${datumKurz(ausKey(wochenKeys[6]))}`;
  const tagDate = ausKey(tagKey);
  const datumText = ansicht === "tag"
    ? (tagKey === heuteKey ? `Heute, ${datumKurz(tagDate)}` : tagDate.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }))
    : wochenTitel;

  // ── C: der Satz oben und „Als Nächstes“ ───────────────────────────────────────
  // E-567 Fix-Runde 1: Scheiterte schon das erste Laden, stand hier „Heute frei.“ — als gäbe es keine Termine. Jetzt sagt die
  // Seite, dass nichts geladen ist (und wie es weitergeht). Und: „Schraffiert“ statt „Grau“ — grau ist im Tagband deine Zeit.
  const titelSatz = nieGeladen ? "Kalender nicht geladen." : laedt ? "Einen Moment …" : heuteTermine.length
    ? `Heute ${heuteTermine.length} ${heuteTermine.length === 1 ? "Termin" : "Termine"}.`
    : heuteRueckrufe.length ? `Heute ${heuteRueckrufe.length} ${heuteRueckrufe.length === 1 ? "Rückruf" : "Rückrufe"}.` : "Heute frei.";
  const unterSatz = nieGeladen
    ? `${fehler === "Keine Verbindung." ? "Keine Verbindung zum Server." : fehler} Deine Termine sind nicht weg — tippe auf „Nochmal laden“.`
    : ueberfaellig.length
      ? `Dazu ${ueberfaellig.length} überfällig — Ergebnis nachtragen oder neu ansetzen.`
      : "Deine Termine und Rückrufe. Schraffiert heißt: außerhalb deiner Zeiten — dort bucht niemand.";
  const naechst = useMemo(() => {
    const offenHeute = heuteListe.filter((a) => !a.abgesagt);
    const kommt = offenHeute.find((a) => tZeit(a).getTime() >= jetzt.getTime() - 15 * 60_000);
    if (kommt) return { a: kommt, art: "kommt" as const };
    if (offenHeute.length) return { a: offenHeute[offenHeute.length - 1], art: "offen" as const };
    return ueberfaellig[0] ? { a: ueberfaellig[0], art: "ueber" as const } : null;
  }, [heuteListe, ueberfaellig, jetzt]);

  const aktion = (a: Termin) => ({
    onErledigt: () => void erledigt(a),
    onNichtZustande: (g: string, o?: { ohneMail?: boolean }) => nichtZustande(a, g, o),
    onVerpasst: (o?: { ohneMail?: boolean }) => verpasst(a, o),
    onVerschieben: (w: string) => verschieben(a, w),
    onUebergeben: (id: number, g: string) => uebergeben(a, id, g),
    onAbsagen: () => absagen(a),
    onBuchen: (art: string, zusatz: Record<string, unknown>) => abschlussBuchen(a, art, zusatz),
    onAbschlussZu: () => setAbschluss(null),
    onForm: (offen: boolean) => { akteForm.current = offen; },
    onFehlerWeg: () => setFehlerAm((f) => (f && f.key === tKey(a) ? null : f)),
  });
  const akteFuer = (a: Termin, imBlatt: boolean) => (
    <Akte key={tKey(a)} a={a} imBlatt={imBlatt} busy={busy === tKey(a)} ausser={!inVerfuegbarkeit(tZeit(a))} jetzt={jetzt.getTime()} heuteKey={heuteKey}
          fehler={fehlerAm?.key === tKey(a) ? fehlerAm.text : null} fehlerNr={fehlerAm?.key === tKey(a) ? fehlerAm.nr : 0}
          startModus={imBlatt ? detailModus : null} abschlussOffen={!!abschluss && tKey(abschluss) === tKey(a)} {...aktion(a)} />
  );
  const meldeDirty = (d: boolean) => { formDirty.current = d; };
  const formular = anlegen
    ? <Anlegen vorschlag={tagKey === heuteKey ? "" : `${tagKey}T10:00`} imBlatt={!arbeitsplatz} onZu={() => setAnlegen(false)} onFertig={(t) => { setAnlegen(false); flash(t); laden(); }} onDirty={meldeDirty} />
    : sperrOffen
      ? <ZeitBlockieren vorschlag={sperrVorschlag(ansicht === "tag" ? tagKey : heuteKey, heuteKey, jetzt)} sperren={sperren} busy={sperrBusy} freiFehler={freiFehler} imBlatt={!arbeitsplatz}
                        onZu={() => setSperrOffen(false)} onGeaendert={sperrenLaden} onFrei={(s) => void sperreFrei(s)} onDirty={meldeDirty} />
      : aboOffen
        // E-567: ohne key={aboUmfang} — beim Umschalten „Meine | Team“ blieb sonst der Fokus nicht am Schalter (alles wurde neu gebaut).
        ? <KalenderAboBlatt umfang={aboUmfang} imBlatt={!arbeitsplatz} onUmfang={setAboUmfang} onZu={() => setAboOffen(false)} />
        : null;
  const formTitel = anlegen ? "Termin anlegen" : sperrOffen ? "Zeit blockieren" : aboOffen ? (aboUmfang === "team" ? "Termine des Teams im Handy-Kalender" : "Deine Termine im Handy-Kalender") : "";
  const formZu = () => { setAnlegen(false); setSperrOffen(false); setAboOffen(false); };

  return (
    <div className="r-kalender on-seite" data-fiaon="kalender">
      {/* ── C · Kopf: Datum klein, ein großer dünner Satz ── */}
      <Seitenkopf auge={`${datumLang(jetzt)} · ${uhr(jetzt)} Uhr`} titel={titelSatz} unter={unterSatz} />

      {/* ── C · Kacheln: „Als Nächstes“ (die eine dunkle Stelle) und vier dünne Zahlen ── */}
      <div className="r-kalender-kacheln">
        <section className="r-kalender-naechst" style={{ ["--i" as any]: 0 }} aria-label="Als Nächstes">
          {naechst ? (() => {
            const a = naechst.a; const d = tZeit(a); const tel = tPhone(a); const fehlt = ergebnisFehlt(a, jetzt.getTime());
            return (
              <>
                <span className="r-kalender-naechst-auge">
                  {naechst.art === "kommt" ? "Als Nächstes" : naechst.art === "offen" ? (fehlt ? "Ergebnis fehlt" : "Noch offen") : "Überfällig"}
                  {a.terminArtText ? ` · ${a.terminArtText}` : ""}
                </span>
                <span className="r-kalender-naechst-zeit">{naechst.art === "ueber" ? `${datumKurz(d)} · ${uhr(d)}` : uhr(d)}</span>
                <b className="r-kalender-naechst-titel">{tName(a)}</b>
                <span className="r-kalender-naechst-text">
                  {naechst.art === "kommt" ? `${bisZumTermin(d, jetzt.getTime())}${a.note ? ` · ${notizZeile(a.note)}` : ""}` : "Vorbei — bitte eintragen, wie es war."}
                </span>
                <div className="r-kalender-naechst-knoepfe">
                  <button type="button" className="r-kalender-weiss" onClick={() => zeigeTermin(a)}>{naechst.art === "kommt" ? "Öffnen" : "Ergebnis eintragen"}</button>
                  {tel && <button type="button" className="r-kalender-glas" onClick={() => anrufen(tel, a.person_id, tName(a))} aria-label={`${tName(a)} anrufen`}>Anrufen</button>}
                </div>
              </>
            );
          })() : nieGeladen ? (
            // E-567 Fix-Runde 1: nichts geladen — dann nicht „Heute steht nichts an.“, sondern der Weg zum Nachladen.
            <>
              <span className="r-kalender-naechst-auge">Als Nächstes</span>
              <b className="r-kalender-naechst-titel gross">Deine Termine sind noch nicht geladen.</b>
              <span className="r-kalender-naechst-text">Sobald die Verbindung steht, siehst du hier deinen nächsten Termin.</span>
              <div className="r-kalender-naechst-knoepfe">
                <button type="button" className="r-kalender-weiss" onClick={() => { if (!laedtNeu) laden(true); }} aria-disabled={laedtNeu}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
              </div>
            </>
          ) : (
            <>
              <span className="r-kalender-naechst-auge">Als Nächstes</span>
              <b className="r-kalender-naechst-titel gross">{laedt ? "Lädt deine Termine …" : heuteListe.length ? "Heute ist nichts mehr offen." : "Heute steht nichts an."}</b>
              <span className="r-kalender-naechst-text">Neue Buchungen erscheinen hier von selbst.</span>
            </>
          )}
        </section>
        <div className="on-kennzahl r-kalender-kachel" style={{ ["--i" as any]: 1 }}>
          <span>Rückrufe heute</span>
          <b>{nieGeladen ? "–" : <Zahl n={heuteRueckrufe.length} />}</b>
          <small>{nieGeladen ? "noch nicht geladen" : "selbst notiert, heute fällig"}</small>
        </div>
        <button type="button" className={`on-kennzahl r-kalender-kachel${ueberfaellig.length ? " mit-punkt" : ""}`} style={{ ["--i" as any]: 2 }} onClick={zuUeberfaellig}
                disabled={!ueberfaellig.length} aria-label={`Überfällig: ${ueberfaellig.length}${ueberfaellig.length ? " – zur Liste springen" : ""}`}>
          <span>Überfällig</span>
          {ueberfaellig.length > 0 && <i className="on-punkt-farbe warn" aria-hidden="true" />}
          <b>{nieGeladen ? "–" : <Zahl n={ueberfaellig.length} />}</b>
          <small>{nieGeladen ? "noch nicht geladen" : ueberfaellig.length ? "Antippen: Ergebnis nachtragen ›" : "Nichts liegen geblieben"}</small>
        </button>
        <button type="button" className="on-kennzahl r-kalender-kachel" style={{ ["--i" as any]: 3 }} onClick={zurWoche}
                aria-label={`Diese Woche: ${nieGeladen ? "noch nicht geladen" : `${wocheGesamt} Termine und Rückrufe`} – Woche ansehen`}>
          <span>Diese Woche</span>
          {/* 24.08.2026: gezählt werden gebuchte Termine UND notierte Rückrufe, ohne die abgesagten. */}
          <b>{nieGeladen ? "–" : <Zahl n={wocheGesamt} />}</b>
          <small>Termine &amp; Rückrufe · Woche ansehen ›</small>
        </button>
        <Link href="/agent/arbeitszeiten" className={`on-kennzahl r-kalender-kachel${vollstaendig ? "" : " mit-punkt"}`} style={{ ["--i" as any]: 4 }}>
          <span>Verfügbarkeit</span>
          {!vollstaendig && <i className="on-punkt-farbe warn" aria-hidden="true" />}
          <b>{stundenWoche == null ? "–" : `${stundenWoche.toLocaleString("de-DE")} h`}</b>
          <small>{vollstaendig ? "pro Woche · Zeiten ändern ›" : "Verfügbarkeit eintragen ›"}</small>
        </Link>
      </div>

      {/* ── Werkzeugzeile: wessen Termine, Tag/Woche, Datum, Anlegen/Blockieren/Handy-Kalender ── */}
      <div className="r-kalender-leiste" ref={leisteRef}>
        <div className="r-kalender-leiste-links">
          {/* E-516: „Ich | Team" — vor Tag/Woche, damit klar ist, WESSEN Termine darunter stehen. */}
          <div className={`on-segment ${RG.bereich} r-kalender-segment`} role="group" aria-label="Wessen Termine">
            <button type="button" aria-pressed={bereich === "ich"} onClick={() => setBereich("ich")}>Ich</button>
            <button type="button" aria-pressed={bereich === "team"} onClick={() => setBereich("team")}>Team</button>
          </div>
          <div className={`on-segment ${RG.reiter} r-kalender-segment`} role="group" aria-label="Tag oder Woche">
            <button type="button" aria-pressed={ansicht === "tag"} onClick={() => { setAnsicht("tag"); setTagKey(heuteKey); }}>Tag</button>
            <button type="button" aria-pressed={ansicht === "woche"} onClick={() => setAnsicht("woche")}>Woche</button>
          </div>
          <div className="r-kalender-nav">
            <button type="button" className="on-rund" aria-label={ansicht === "tag" ? "Einen Tag zurück" : "Eine Woche zurück"} title={ansicht === "tag" ? "Einen Tag zurück" : "Eine Woche zurück"}
                    onClick={() => { zurListeAmHandy(); if (ansicht === "tag") setTagKey(plusTage(tagKey, -1)); else setWochenVersatz(wochenVersatz - 1); }}><ChevronLeft size={17} aria-hidden="true" /></button>
            {/* E-567 Fix-Runde 1: „Lädt …“ steht unter dem Datum — auch am Handy (dort war es ausgeblendet: kein Ladezeichen beim Blättern). */}
            <span className="r-kalender-datum" aria-live="polite">
              <span>{datumText}</span>
              {laedtNeu && !laedt && <small className="r-kalender-laedt">Lädt …</small>}
            </span>
            <button type="button" className="on-rund" aria-label={ansicht === "tag" ? "Einen Tag weiter" : "Eine Woche weiter"} title={ansicht === "tag" ? "Einen Tag weiter" : "Eine Woche weiter"}
                    onClick={() => { zurListeAmHandy(); if (ansicht === "tag") setTagKey(plusTage(tagKey, 1)); else setWochenVersatz(wochenVersatz + 1); }}><ChevronRight size={17} aria-hidden="true" /></button>
            {(ansicht === "tag" ? tagKey !== heuteKey : wochenVersatz !== 0) && <button type="button" className="on-leise-knopf klein r-kalender-heute" onClick={() => { zurListeAmHandy(); setTagKey(heuteKey); setWochenVersatz(0); }}>Heute</button>}
          </div>
        </div>
        <div className="r-kalender-leiste-rechts">
          {/* E-567 Fix-Runde 1: Steht im offenen Formular schon etwas, fragt der Wechsel zu einem anderen erst nach (oeffneForm). */}
          <button type="button" className={`on-knopf ${RG.knopf}`} data-form-knopf="anlegen" onClick={() => void oeffneForm("anlegen")} aria-expanded={anlegen}><Plus size={16} strokeWidth={1.75} aria-hidden="true" /> <span>Termin anlegen</span></button>
          {/* E-498: Zeiten sperren, die nicht im System stehen (Zoom, Treffen vor Ort) — die Buchungsseiten bieten sie dann nicht mehr an. */}
          <button type="button" className={`on-leise-knopf ${RG.sperren}`} data-form-knopf="sperren" onClick={() => void oeffneForm("sperren")} aria-expanded={sperrOffen}>
            <ZeichenSperre /> <span>Zeit blockieren</span>
            {sperren.length > 0 && <><em className="r-kalender-zaehler" aria-hidden="true">{sperren.length}</em><span className="on-nur-leser"> ({sperren.length} gesperrt)</span></>}
          </button>
          {/* E-263: Abo für den Handy-Kalender (eigene Termine; im Blatt umschaltbar auf das Team). */}
          <button type="button" className={`on-leise-knopf ${RG.abo}`} data-form-knopf="abo" onClick={() => void oeffneForm("abo")} aria-expanded={aboOffen}><ZeichenKalenderAbo /> <span>Im Handy-Kalender</span></button>
        </div>
      </div>

      {/* Neu laden ging schief, der letzte Stand steht noch da (scheiterte schon das erste Laden, sagt es die Fläche unten groß). */}
      {fehler && !nieGeladen && (
        <p className="on-hinweis r-kalender-ladefehler" role="alert">
          <i className="on-punkt-farbe rot" aria-hidden="true" />
          <span>Neu laden hat nicht geklappt ({fehler}) — du siehst den Stand von {standAm ? uhr(standAm) : "vorhin"} Uhr.</span>
          <button type="button" className="on-text-knopf" aria-disabled={laedtNeu} onClick={() => { if (!laedtNeu) laden(true); }}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
        </p>
      )}
      {!arbeitsplatz && gemeldet && <Bestaetigung g={gemeldet} />}

      {/* E-567 Fix-Runde 1: Die Hülle hält beim Wechsel kurz ihre Höhe (halteHoehe) — die Seite springt nicht nach oben. */}
      <div ref={haltRef} className="r-kalender-halt">
      {/* Im Team bleibt der Teamkalender beim Wechsel Tag ↔ Woche stehen (vorher neu gebaut: ausgeblendete Personen waren
          wieder da, die Daten weg, das Skelett kam). „Ich“ baut die Bühne neu (Liste ↔ Raster sind andere Flächen). */}
      <div key={bereich === "team" ? "team" : `ich-${arbeitsplatz ? `liste-${ansicht}` : "raster"}`} className="r-kalender-buehne">
        {/* E-516: der Teamkalender — eigene Daten (GET /agent/calendar/team), eigene Spalten je Person. */}
        {bereich === "team" && (
          <TeamKalender ansicht={ansicht} tagKey={tagKey} heuteKey={heuteKey} wochenKeys={wochenKeys} jetzt={jetzt}
                        onTag={(k) => { setTagKey(k); setAnsicht("tag"); }}
                        onTeamAbo={() => { setAboUmfang("team"); setAboOffen(true); }} onGeaendert={laden} flash={flash} fragen={fragen}
                        neu={teamNeu} onIch={imIchOeffnen} />
        )}

        {/* ── B · Liste links, Akte rechts (Tag; am Handy auch die Woche) ── */}
        {arbeitsplatz && (laedt ? (
          <div className="r-kalender-laden" aria-busy="true" aria-label="Deine Termine werden geladen"><div className="on-skelett" /><div className="on-skelett gross" /></div>
        ) : nieGeladen ? <NichtGeladen fehler={fehler} laedt={laedtNeu} onNochmal={() => laden(true)} /> : (
          <div ref={flaecheRef} className={`r-kalender-flaeche${mobilAkte ? " akte-offen" : ""}`}>
            <section className="r-kalender-liste" aria-label={ansicht === "tag" ? "Termine des Tages" : "Termine der Woche"}>
              <header className="r-kalender-liste-kopf">
                <div>
                  <h2 ref={listeKopfRef} tabIndex={-1}>{ansicht === "tag" ? (tagKey === heuteKey ? "Heute" : datumLang(tagDate)) : `Woche ${wochenTitel}`}</h2>
                  {/* 24.08.2026: Die Zeile zählt genau das, was darunter steht — gebuchte Termine und notierte Rückrufe. */}
                  <p>{gezeigt.length ? `${gezeigt.length} ${gezeigt.length === 1 ? "Eintrag" : "Einträge"} · ${handy ? "antippen öffnet ihn" : "antippen öffnet ihn rechts"}` : "nichts geplant"}</p>
                </div>
                <span className="r-kalender-liste-zahl"><Zahl n={gezeigt.length} /></span>
              </header>
              {/* Am Handy nach dem Speichern: die Bestätigung über der Liste (die Akte ist dann zu). */}
              {handy && !mobilAkte && gemeldet && <Bestaetigung g={gemeldet} />}
              {ansicht === "tag" ? (
                <>
                  <Tagband frei={freiAm(teile(tagDate).wd)} sperren={sperrenAm(tagKey).map((s) => sperreMinuten(s, tagKey))}
                           jetzt={tagKey === heuteKey ? minuten(jetzt) : null} tagText={tagKey === heuteKey ? "heute" : datumLang(tagDate)} />
                  {nichtGeladen(tagKey) ? (
                    // E-567 Fix-Runde 1: Ein Tag außerhalb des geladenen Zeitraums sagte „Kein Termin“, solange er noch lud.
                    <p className="r-kalender-nichts tag" role="status">{laedtNeu ? "Lädt die Termine für diesen Tag …" : "Dieser Tag ist noch nicht geladen — oben auf „Nochmal laden“ tippen."}</p>
                  ) : (
                    <>
                      {tagesFolge(tagKey, tagListe, "Termine an diesem Tag")}
                      {/* E-567 Fix-Runde 1: links nur eine ruhige Zeile — den leeren Zustand mit den Knöpfen trägt die Akte rechts
                          (vorher zweimal derselbe Haken-Baustein nebeneinander, auf verschiedener Höhe). */}
                      {tagListe.length === 0 && <p className="r-kalender-nichts tag">{sperrenAm(tagKey).length ? "Sonst kein Termin an diesem Tag." : "Kein Termin an diesem Tag."} {freiAm(teile(tagDate).wd).length ? "Deine Zeiten sind frei für Buchungen." : "Und keine Verfügbarkeit an diesem Tag — Kunden können hier nichts buchen."}</p>}
                    </>
                  )}
                </>
              ) : nichtGeladen(wochenKeys[0]) || nichtGeladen(wochenKeys[6]) ? (
                <p className="r-kalender-nichts tag" role="status">{laedtNeu ? "Lädt die Termine dieser Woche …" : "Diese Woche ist noch nicht geladen — oben auf „Nochmal laden“ tippen."}</p>
              ) : wocheListe.length === 0 && wochenKeys.every((k) => sperrenAm(k).length === 0) ? (
                // E-567 Fix-Runde 1 (Handy): eine leere Woche ist EIN Satz — vorher siebenmal „nicht verfügbar / Kein Termin.“.
                <Leer titel="Diese Woche ist nichts geplant."
                      text={vollstaendig ? "Neue Buchungen von Kunden und von Mara erscheinen hier von selbst." : "Wo keine Zeiten stehen, kann niemand bei dir buchen."}
                      knopf={!vollstaendig ? <Link href="/agent/arbeitszeiten" className="on-text-knopf r-kalender-frei-link">Verfügbarkeit eintragen ›</Link> : undefined} />
              ) : (
                // Handy: die Woche als Tage untereinander, jeder Termin eine Zeile.
                wochenKeys.map((key, i) => {
                  const tag = proTag(key); const frei = freiAm(i + 1); const istHeute = key === heuteKey;
                  return (
                    <div key={key} className={`r-kalender-tag-gruppe${istHeute ? " heute" : ""}`}>
                      <h3><span>{istHeute ? "Heute" : `${TAGE[i]}, ${datumKurz(ausKey(key))}`}</span>
                        <small>{frei.length ? frei.map(([v, b]) => `${zwei(Math.floor(v / 60))}:${zwei(v % 60)}–${zwei(Math.floor(b / 60))}:${zwei(b % 60)}`).join(" · ") : "nicht verfügbar"}</small></h3>
                      {tag.length === 0 && sperrenAm(key).length === 0 ? <p className="r-kalender-nichts">Kein Termin.</p> : tagesFolge(key, tag, `Termine am ${TAGE[i]}`)}
                    </div>
                  );
                })
              )}
              {/* 25.08.2026 (Florentine): „zuerst die normalen Termine und darunter die überfälligen". */}
              {ueberfaelligListe.length > 0 && (
                <div className="r-kalender-ueber" ref={ueberRef}>
                  <h3><i className="on-punkt-farbe warn" aria-hidden="true" />Überfällig ({ueberfaelligListe.length})</h3>
                  <p>Nach dem Tagesgeschäft aufräumen: Ergebnis nachtragen oder neu ansetzen.</p>
                  <div className="r-kalender-zeilen" role="listbox" aria-label="Überfällige Termine" onKeyDown={(e) => tasten(e, ueberfaelligListe)}>
                    {ueberfaelligListe.map((a, i) => zeile(a, i, ueberfaelligListe, true))}
                  </div>
                </div>
              )}
            </section>

            <section ref={akteRef} tabIndex={-1} className="r-kalender-akte" aria-label={formular ? formTitel : "Termin"} aria-live="polite">
              {handy && <button type="button" className="r-kalender-zurueck" onClick={zurueckZurListe}><ChevronLeft size={16} aria-hidden="true" />Zurück zur Liste</button>}
              {gemeldet && <Bestaetigung g={gemeldet} />}
              {formular ? (
                <div className="r-kalender-akte-innen" key={anlegen ? "anlegen" : sperrOffen ? "sperren" : "abo"}>
                  <div className="r-kalender-form-kopf">
                    <div><span className="r-kalender-auge">{anlegen ? "Neu" : sperrOffen ? "Ohne Kunde" : "Abo"}</span><h2 className="r-kalender-titel" ref={formKopfRef} tabIndex={-1}>{formTitel}</h2></div>
                    {!handy && <button type="button" className="on-rund" onClick={formZu} aria-label="Schließen" title="Schließen (Esc)"><X size={16} aria-hidden="true" /></button>}
                  </div>
                  {formular}
                </div>
              ) : gewaehlt ? akteFuer(gewaehlt, false) : (
                // Nichts in der Liste: statt „Wähle links einen Termin“ (da ist keiner) sagt die Akte, was man jetzt tun kann.
                <div className="r-kalender-akte-innen r-kalender-frei">
                  <Leer titel={ansicht === "tag" ? (tagKey === heuteKey ? "Heute ist alles frei." : "An diesem Tag ist alles frei.") : "Diese Woche ist alles frei."}
                        text="Neue Buchungen von Kunden und von Mara erscheinen links von selbst."
                        knopf={
                          <span className="r-kalender-frei-knoepfe">
                            <button type="button" className="on-knopf" data-form-knopf="anlegen" onClick={() => setAnlegen(true)}>Termin anlegen</button>
                            <button type="button" className="on-leise-knopf" data-form-knopf="sperren" onClick={() => setSperrOffen(true)}>Zeit blockieren</button>
                          </span>
                        } />
                  {!vollstaendig && (
                    <p className="on-hinweis r-kalender-frei-hinweis">
                      <i className="on-punkt-farbe warn" aria-hidden="true" />
                      <span>{stundenWoche ? "Deine Verfügbarkeit ist noch nicht vollständig." : "Du hast noch keine Zeiten eingetragen."} Wo keine Zeiten stehen, kann niemand bei dir buchen.{" "}
                        <Link href="/agent/arbeitszeiten" className="on-text-knopf r-kalender-frei-link">Verfügbarkeit eintragen ›</Link></span>
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>
        ))}

        {/* ── Woche (Rechner): Raster über die volle Breite; Klick öffnet den Termin im Blatt rechts ── */}
        {bereich === "ich" && !arbeitsplatz && (laedt ? (
          <div className="r-kalender-laden" aria-busy="true" aria-label="Die Woche wird geladen"><div className="on-skelett gross" /></div>
        ) : nieGeladen ? <NichtGeladen fehler={fehler} laedt={laedtNeu} onNochmal={() => laden(true)} /> : (
          <>
            <section className="r-kalender-woche" aria-label="Wochenansicht" ref={wocheRef} onScroll={() => setPopover(null)}>
              <div className="r-kalender-w-zeiten">
                <div className="r-kalender-w-ecke" />
                <div className="r-kalender-w-zeitspalte" style={{ height: rasterPx }}>
                  {Array.from({ length: spanne + 1 }, (_, i) => <span key={i} style={{ top: i * stundePx }}>{String((vonStunde + i) % 24).padStart(2, "0")}</span>)}
                </div>
              </div>
              {wochenKeys.map((key, i) => {
                const d = ausKey(key); const tag = proTag(key); const frei = freiAm(i + 1); const istHeute = key === heuteKey;
                const lage = wochenLayout(tag, stundePx, vonMin, rasterPx);
                // Minuten seit Mitternacht → Pixel im Fenster. Der Versatz um `vonMin` ist der Unterschied zu vorher.
                const px = (m: number) => ((m - vonMin) / 60) * stundePx;
                return (
                  <div key={key} className={`r-kalender-w-tag${istHeute ? " heute" : ""}`} style={{ ["--i" as any]: i }}>
                    <button type="button" className="r-kalender-w-kopf" onClick={() => zumTag(key)} title="Diesen Tag öffnen" aria-label={`${istHeute ? "Heute, " : ""}${TAGE[i]} ${datumKurz(d)} – Tag öffnen`}>
                      <b>{TAGE[i]}</b><small>{datumKurz(d)}</small>
                    </button>
                    <div className="r-kalender-w-spalte" style={{ height: rasterPx }}>
                      <div className="r-kalender-w-ausser" />
                      {frei.map(([v, b], k) => <div key={k} className="r-kalender-w-frei" style={{ top: px(v), height: px(b) - px(v) }} />)}
                      {/* E-498: gesperrte Zeit — schraffiert, unter den Terminen (Reihenfolge im DOM), nie klickbar. */}
                      {sperrenAm(key).map((s) => {
                        const [v, b] = sperreMinuten(s, key);
                        const oben = px(Math.max(v, vonMin)); const unten = px(Math.min(b, bisStunde * 60));
                        if (unten <= oben) return null;
                        return <div key={`s${s.id}`} className="r-kalender-w-sperre" style={{ top: oben, height: unten - oben }} title={`Gesperrt: ${s.kurz}${s.grund ? ` – ${s.grund}` : ""}`} />;
                      })}
                      {Array.from({ length: spanne + 1 }, (_, h) => <div key={h} className="r-kalender-w-linie" style={{ top: h * stundePx }} />)}
                      {istHeute && minuten(jetzt) >= vonMin && minuten(jetzt) <= bisStunde * 60 && <div className="r-kalender-w-jetzt" style={{ top: px(minuten(jetzt)) }} />}
                      {tag.map((a) => {
                        const l = lage.get(tKey(a))!;
                        const kompakt = l.hoehe < 50; // erst ab ausreichender Höhe zweizeilig
                        const mara = tMara(a);
                        return (
                          <button key={tKey(a)} type="button"
                                  className={`r-kalender-w-termin${a.art === "verlauf" ? " verlauf" : ""}${a.abgesagt ? " abgesagt" : ""}${a.status === "verpasst" ? " verpasst" : ""}${tZeit(a) < jetzt && !a.abgesagt ? " vorbei" : ""}${!inVerfuegbarkeit(tZeit(a)) ? " ausser" : ""}${kompakt ? " kompakt" : ""}${mara ? " mara" : ""}${detail && tKey(detail) === tKey(a) ? " an" : ""}`}
                                  style={{ top: l.top, height: l.hoehe, left: `calc(${l.links}% + 3px)`, width: `calc(${l.breite}% - 6px)` } as CSSProperties}
                                  onClick={(e) => blockKlick(a, e)}
                                  onDoubleClick={() => blockDoppel(a)}
                                  onMouseEnter={(e) => hoverAuf(a, e.currentTarget)}
                                  onMouseLeave={hoverZu}
                                  title={`${uhr(tZeit(a))} ${tName(a)}${mara ? ` – ${mara.titel}` : ""} – Klick öffnet den Termin, Doppelklick die Kundenakte`}>
                            {/* E-567 Fix-Runde 1: Der Name steht in einem eigenen Teil mit „…“ — vorher wurde er hart abgeschnitten
                                („Weber & Söl“), und schmale Blöcke zeigten nur die Uhrzeit. Kompakt darf er in die zweite Zeile. */}
                            {kompakt
                              ? <span className="eins"><i className="r-kalender-art" data-art={artSchluessel(a)} aria-hidden="true" /><b>{uhr(tZeit(a))}</b><span className="r-kalender-kurz">{tName(a)}</span></span>
                              : <><span className="zeit"><i className="r-kalender-art" data-art={artSchluessel(a)} aria-hidden="true" /><b>{uhr(tZeit(a))}</b></span><span className="name">{tName(a)}</span>{mara && l.hoehe >= 64 && <span className="r-kalender-w-mara">{mara.text}</span>}</>}
                            {mara && <span className="on-nur-leser"> – {mara.titel}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
            {/* Überfällig — in der Woche UNTER dem Raster (vorher darüber: eine lange Liste machte die Stunden klein). */}
            {ueberfaellig.length > 0 && (
              <div className="on-karte r-kalender-ueber-karte" ref={ueberRef}>
                <div className="on-karte-kopf">
                  <div><h2><i className="on-punkt-farbe warn" aria-hidden="true" /> Überfällig ({ueberfaellig.length})</h2><p>Nach dem Tagesgeschäft aufräumen: Ergebnis nachtragen oder neu ansetzen. Antippen öffnet den Termin rechts, Doppelklick oder Enter die Kundenakte.</p></div>
                </div>
                <div className="r-kalender-zeilen" role="listbox" aria-label="Überfällige Termine" onKeyDown={(e) => tastenFokus(e, ueberfaellig)}>
                  {ueberfaellig.map((a, i) => {
                    const fokus = ueberfaellig.some((x) => detail && tKey(x) === tKey(detail)) ? tKey(detail!) : tKey(ueberfaellig[0]);
                    return <ListenZeile key={tKey(a)} a={a} i={i} datum an={!!detail && tKey(detail) === tKey(a)} tab={fokus === tKey(a) ? 0 : -1} ausser={!inVerfuegbarkeit(tZeit(a))} jetzt={jetzt.getTime()}
                                        onWaehlen={(e) => blockKlick(a, e)} onDoppel={() => blockDoppel(a)} onAkte={() => zurAkte(a)} />;
                  })}
                </div>
              </div>
            )}
          </>
        ))}
      </div>
      </div>

      {/* ── Fuß: was die Punkte bedeuten (Rundgang-Ziel .ca-arten), Erklärung eingeklappt, Stand ── */}
      <footer className="r-kalender-fuss">
        <div className={`${RG.arten} r-kalender-legende`} aria-label="Was die Punkte bedeuten">
          {LEGENDE.map((a) => (
            <span key={a.art} title={a.erklaerung}><i className="r-kalender-art" data-art={a.art} aria-hidden="true" />{a.text}</span>
          ))}
          <span title="Rückruf, den Mara per WhatsApp oder E-Mail vereinbart hat — oder über Maras Link gebucht"><i className="r-kalender-mara" aria-hidden="true" />von Mara</span>
          {bereich === "ich" && !arbeitsplatz && (
            <>
              <span><i className="r-kalender-muster dienst" aria-hidden="true" />deine Zeiten</span>
              <span><i className="r-kalender-muster ausser" aria-hidden="true" />außerhalb deiner Zeiten</span>
              <span title="Zeit, die du über „Zeit blockieren“ gesperrt hast — die Buchungsseiten bieten sie nicht an"><i className="r-kalender-muster sperre" aria-hidden="true" />gesperrt</span>
              <span><i className="r-kalender-muster jetzt" aria-hidden="true" />jetzt</span>
            </>
          )}
        </div>
        {/* Aufgeklappt rückt die Erklärung ins Bild — sie steht ganz unten, sonst ginge sie unter dem Bildrand auf. */}
        <details className="r-kalender-erklaerung"
                 onToggle={(e) => { const d = e.currentTarget; if (d.open) window.requestAnimationFrame(() => d.scrollIntoView({ block: "nearest", behavior: sanft() })); }}>
          <summary>Was bedeuten die Arten?</summary>
          {/* 24.08.2026 (Justin): Nicht JEDER Termin ist ein Startgespräch — der erste Satz sagt, was dieser Kalender zeigt.
              E-567: kurze Sätze untereinander statt eines langen Absatzes. */}
          <ul className="r-kalender-erklaerung-liste">
            <li>Hier stehen alle deine Termine: Vertrieb, Rückrufe, Zahlungen, Startgespräche, Support und Limit-Gespräche. Der Punkt vor jedem Termin zeigt die Art.</li>
            {/* E-283 (05.10.2026) */}
            <li>Limit-Gespräche buchen Kunden mit Pro, Ultra oder High-End alle drei Monate selbst im Kundenbereich. Du kannst eins jederzeit über „Termin anlegen“ eintragen.</li>
            {/* 24.09.2026 (E-236) */}
            <li>„von Mara“ (ein Ring statt eines Punkts): Mara hat den Rückruf per WhatsApp oder E-Mail für dich vereinbart. Darunter steht, worum es geht.</li>
          </ul>
          {/* E-051: Startgespräche haben ihren eigenen Raum – hier nur der Wegweiser. */}
          <Link href="/agent/onboarding" className="on-text-knopf r-kalender-wegweiser">Startgespräche führst du im Raum Onboarding — zum Raum ›</Link>
        </details>
        <div className={`r-kalender-stand${fehler ? " fehlt" : ""}`}>
          {/* E-567 Fix-Runde 1: Ging das Neuladen schief, steht es auch HIER neben dem Knopf (vorher nur oben, außerhalb des Bildes,
              und der Knopf sprang zurück, als hätte es geklappt). Der Knopf bleibt bedienbar (gesperrt fiel der Fokus ins Leere). */}
          <span role="status">
            {fehler && <i className="on-punkt-farbe rot" aria-hidden="true" />}
            {fehler ? `${standAm ? `Stand ${uhr(standAm)} Uhr · ` : ""}Neu laden hat nicht geklappt` : standAm ? `Stand ${uhr(standAm)} Uhr` : ""}
          </span>
          {/* Im Team lädt „Aktualisieren“ auch den Teamkalender (vorher nur die eigenen Termine — man sah keinen Unterschied). */}
          <button type="button" className="on-leise-knopf klein" aria-disabled={laedtNeu}
                  onClick={() => { if (laedtNeu) return; laden(true); sperrenLaden(); if (bereich === "team") setTeamNeu((n) => n + 1); }}>{laedtNeu ? "Lädt …" : fehler ? "Nochmal laden" : "Aktualisieren"}</button>
        </div>
      </footer>

      {/* ── Das Blatt rechts: Woche/Team (Termin, Formulare). In der Tagesliste steht alles in der Akte rechts. ── */}
      <Seitenblatt offen={!arbeitsplatz && (formOffen || !!detail)} label={formular ? formTitel : detail ? tName(detail) : "Termin"}
                   auge={formular ? (anlegen ? "Neu" : sperrOffen ? "Ohne Kunde" : "Abo") : detail ? `${detail.art === "termin" ? (tIstGlobal(detail) ? "Gespräch" : "Termin") : "Rückruf"} · ${datumLang(tZeit(detail))}` : undefined}
                   titel={formular ? formTitel : detail ? tName(detail) : ""}
                   zu={() => { if (formular) formZu(); else setDetail(null); }}>
        {!arbeitsplatz && formular ? formular : null}
        {!arbeitsplatz && !formular && detail ? akteFuer(detail, true) : null}
      </Seitenblatt>

      {popover && (
        <Popover a={popover.a} fest={popover.fest} links={popover.links} oben={popover.oben}
                 ausser={!inVerfuegbarkeit(tZeit(popover.a))}
                 onZu={() => setPopover(null)}
                 onHalten={() => { if (zuTimer.current) window.clearTimeout(zuTimer.current); }}
                 onLoslassen={hoverZu}
                 onDetails={() => imBlattOeffnen(popover.a)} />
      )}
      {frageDialog}

      {/* ── Der Rundgang: GENAU EINMAL, an der Wurzel der Seite (24.08.2026: vorher siebenmal in der Woche). ── */}
      <Rundgang raum="calendar" titel={RUNDGAENGE.calendar.titel} schritte={RUNDGAENGE.calendar.schritte} />
    </div>
  );
}

// ── Eine Zeile in der Liste ──────────────────────────────────────────────────
/**
 * Warum ein Termin nicht zustande kam — und was jeder Grund auslöst.
 * 24.08.2026 (Justin): „wenn man aufs X klickt, eben wieder gefragt warum nicht, und entsprechend dann ein
 * E-Mail-Event auslösen (aber auch die Funktion: Kunde löschen!)". Die `folge` steht unter jedem Knopf:
 * Wer klickt, soll vorher wissen, was der Kunde erhält.
 */
const GRUENDE: { key: string; label: string; folge: string }[] = [
  { key: "nicht_erschienen", label: "Nicht erschienen / nicht abgenommen",
    folge: "Er bekommt eine Mail mit dem Link auf einen neuen Termin." },
  { key: "nummer_falsch", label: "Telefonnummer stimmt nicht",
    folge: "Er wird gebeten, seine Rufnummer selbst zu berichtigen." },
  { key: "abgesagt", label: "Hat abgesagt / passte nicht",
    folge: "Der Termin wird abgesagt, er bekommt eine neue Einladung." },
];

/** Wer hat den Termin in den Kalender gebracht — als kurzer Text für die Zeile (dieselbe Regel wie WerMarke). */
function werText(a: Termin, verlaufText: string): string | null {
  const mara = tMara(a);
  if (a.quelle !== "termin") return verlaufText;
  if (mara?.vonMaraEingetragen) return null;          // die Marke rechts sagt es schon
  if (tSelbstGebucht(a)) return "Kunde hat gebucht";
  return "selbst eingetragen";
}

function ListenZeile({ a, i, an, datum, ausser, jetzt, tab, onWaehlen, onDoppel, onAkte }: {
  a: Termin; i: number; an: boolean; datum?: boolean; ausser: boolean; jetzt: number;
  /** Roving tabindex: 0 für die eine Zeile, die per Tab erreichbar ist, −1 für die anderen (Pfeiltasten wandern). */
  tab: 0 | -1;
  onWaehlen: (e?: React.MouseEvent) => void;
  /** Doppelklick — ohne Angabe die Kundenakte (onAkte). */
  onDoppel?: () => void;
  onAkte: () => void;
}) {
  const d = tZeit(a); const mara = tMara(a); const fehlt = ergebnisFehlt(a, jetzt);
  const unter = [a.terminArtText, werText(a, a.scheduled_at ? "selbst notiert" : "Zahlungs-Zusage")].filter(Boolean).join(" · ");
  return (
    <button id={zeilenId(a)} type="button" role="option" aria-selected={an} tabIndex={tab}
            className={`r-kalender-zeile${an ? " an" : ""}${a.abgesagt ? " abgesagt" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}
            onClick={(e) => onWaehlen(e)} onDoubleClick={onDoppel ?? onAkte}
            // E-567 Fix-Runde 1: Enter öffnet die Kundenakte wie vor dem Umbau (Inventur: „Enter/Doppelklick = Kundenakte“);
            // Klick und Leertaste wählen aus. Vorher wählte Enter nur aus — mit der Tastatur kam man kaum zur Akte.
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); onAkte(); } }}
            title="Antippen: den Termin öffnen · Doppelklick oder Enter: Kundenakte">
      <span className={`r-kalender-zeit${ausser ? " ausser" : ""}`}>
        <b>{uhr(d)}</b>
        <small>{datum ? datumKurz(d) : ausser ? "außerhalb" : bisZumTermin(d, jetzt, true)}</small>
      </span>
      <span className="r-kalender-zeile-text">
        <b><i className="r-kalender-art" data-art={artSchluessel(a)} aria-hidden="true" />{tName(a)}</b>
        {unter && <small>{unter}</small>}
        {a.absageText && <small className="r-kalender-zeile-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" />{a.absageText}</small>}
        {a.status === "verpasst" && !tIstGlobal(a) && <small className="r-kalender-zeile-hinweis"><i className="on-punkt-farbe rot" aria-hidden="true" />Ohne Ergebnis verstrichen</small>}
        {fehlt && <small className="r-kalender-zeile-hinweis"><i className="on-punkt-farbe warn" aria-hidden="true" />Ergebnis fehlt – bitte eintragen</small>}
        {/* 24.09.2026 (E-236): worum es geht — eine Zeile, der volle Text in der Akte (Umbrüche als „ · “). */}
        {a.note && <small className="r-kalender-zeile-notiz" title={a.note}>{notizZeile(a.note)}</small>}
      </span>
      {mara && <span className="r-kalender-zeile-marke"><i className="r-kalender-mara" aria-hidden="true" />{mara.text}{tMaraNeu(a) ? " · neu" : ""}<span className="on-nur-leser"> – {mara.titel}</span></span>}
    </button>
  );
}

/** Die Bestätigung an der Stelle — mit der Warnung darunter, wenn der Server eine gemeldet hat (z. B. Mail ging nicht raus). */
function Bestaetigung({ g }: { g: Gemeldet }) {
  return (
    <div className="r-kalender-bestaetigung" key={g.nr}>
      <Gut text={g.text} />
      {g.warn && <p className="on-hinweis r-kalender-warnung" role="alert"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>{g.warn}</span></p>}
    </div>
  );
}

/** E-567 Fix-Runde 1: Das erste Laden ist gescheitert — statt „Kein Termin“/„alles frei“ steht da, was los ist, mit „Nochmal laden“. */
function NichtGeladen({ fehler, laedt, onNochmal }: { fehler: string | null; laedt: boolean; onNochmal: () => void }) {
  return (
    <div className="on-karte r-kalender-nichtgeladen" role="alert">
      <span className="r-kalender-nichtgeladen-zeichen" aria-hidden="true"><i className="on-punkt-farbe rot" /></span>
      <b>Der Kalender ließ sich nicht laden.</b>
      <p>{fehler === "Keine Verbindung." ? "Keine Verbindung zum Server." : fehler} Deine Termine sind nicht weg — sie stehen hier, sobald das Laden klappt.</p>
      <button type="button" className="on-knopf" aria-disabled={laedt} onClick={() => { if (!laedt) onNochmal(); }}>{laedt ? "Lädt …" : "Nochmal laden"}</button>
    </div>
  );
}

// ── „VON MARA" — EINE AUFSCHRIFT FÜR ZEILE, VORSCHAU UND AKTE (E-236) ─────
function MaraMarkeSpan({ m, neu }: { m: MaraMarke; neu?: boolean }) {
  return (
    <span className="on-marke-chip" title={m.titel} data-fiaon="mara-marke">
      <i className="r-kalender-mara" aria-hidden="true" />{m.text}{neu && <em className="r-kalender-neu">neu</em>}
      <span className="on-nur-leser"> – {m.titel}</span>
    </span>
  );
}

/**
 * Wer hat den Termin in den Kalender gebracht? Eine Antwort für alle Anzeigen (24.08.2026).
 * 24.09.2026 (E-236): Hat Mara den Rückruf eingetragen, ersetzt ihre Marke das „selbst eingetragen". Hat der Kunde
 * über Maras Link gebucht, bleibt „Kunde hat gebucht" und die Marke „über Maras Link" steht daneben.
 */
function WerMarke({ a, verlaufText }: { a: Termin; verlaufText: string }) {
  const mara = tMara(a);
  if (a.quelle !== "termin") return <span className="r-kalender-chip-leise">{verlaufText}</span>;
  if (mara?.vonMaraEingetragen) return <MaraMarkeSpan m={mara} neu={tMaraNeu(a)} />;
  if (tSelbstGebucht(a)) {
    return <>
      <span className="r-kalender-chip-leise">Kunde hat gebucht</span>
      {mara && <MaraMarkeSpan m={mara} neu={tMaraNeu(a)} />}
    </>;
  }
  return <span className="r-kalender-chip-leise">selbst eingetragen</span>;
}

/**
 * Die Notiz zum Termin in der Akte — mit allen Zeilenumbrüchen. E-567 Fix-Runde 1: Eine lange Notiz (mehr als vier Zeilen)
 * steht erst gekürzt da, „Ganze Notiz zeigen“ klappt sie auf — vorher schob sie alles darunter aus dem Bild.
 */
function Notiz({ text }: { text: string }) {
  const lang = text.split("\n").length > 4 || text.length > 280;
  const [auf, setAuf] = useState(false);
  return (
    <div className={`r-kalender-notiz${lang && !auf ? " zu" : ""}`}>
      <StickyNote size={14} strokeWidth={1.75} aria-hidden="true" />
      <div className="r-kalender-notiz-text">
        <span>{text}</span>
        {lang && <button type="button" className="on-text-knopf r-kalender-notiz-mehr" aria-expanded={auf} onClick={() => setAuf(!auf)}>{auf ? "Weniger zeigen" : "Ganze Notiz zeigen ›"}</button>}
      </div>
    </div>
  );
}

// ── DIE AKTE RECHTS: alles zu einem Termin, alle Knöpfe, alle Formulare (E-567) ──────────
// VORHER: die Zeile (Haken, X mit Gründen, „Wie ging das Gespräch aus?“), die Vorschau und das Detail-Fenster
// (Verschieben, Übergeben, Absagen, Nicht erschienen) und darüber noch „Termin abschließen“ — vier Orte für einen
// Termin. NACHHER EIN Ort. Jedes Formular öffnet direkt unter den Knöpfen und scrollt ins Bild; Fehler stehen über
// dem Speichern-Knopf. Die Wege zum Server sind dieselben — auch die zwei Wege für „Nicht erreicht“ beim
// Global-Gespräch bleiben getrennt: „Wie ging das Gespräch aus?“ → …/nicht-zustande, „Wie ging es aus?“ → …/ergebnis.
type AkteForm = null | "grund" | "ne" | "verschieben" | "uebergeben" | "absagen" | "nicht_erreicht";
function Akte({ a, imBlatt, busy, ausser, jetzt, heuteKey, fehler, fehlerNr, startModus, abschlussOffen, onErledigt, onNichtZustande, onVerpasst, onVerschieben, onUebergeben, onAbsagen, onBuchen, onAbschlussZu, onForm, onFehlerWeg }: {
  a: Termin; imBlatt: boolean; busy: boolean; ausser: boolean; jetzt: number; heuteKey: string; fehler: string | null; fehlerNr: number;
  /** E-458 Nr. 11: „Verschoben“ beim Global-Gespräch öffnet gleich das Feld für die neue Zeit. */
  startModus?: "verschieben" | null;
  abschlussOffen: boolean;
  onErledigt: () => void; onNichtZustande: (grund: string, opt?: { ohneMail?: boolean }) => Promise<boolean>; onVerpasst: (opt?: { ohneMail?: boolean }) => Promise<boolean>;
  onVerschieben: (wert: string) => Promise<boolean>; onUebergeben: (agentId: number, grund: string) => Promise<boolean>; onAbsagen: () => Promise<boolean>;
  onBuchen: (art: string, zusatz: Record<string, unknown>) => Promise<boolean>; onAbschlussZu: () => void; onForm: (offen: boolean) => void;
  /** Ein alter Fehler gehört zum alten Formular: geht es zu oder ein anderes auf, verschwindet er. */
  onFehlerWeg: () => void;
}) {
  const tel = tPhone(a); const d = tZeit(a); const istTermin = a.art === "termin"; const gebucht = istTermin && !a.abgesagt && a.status !== "verpasst";
  const mara = tMara(a); const istGlobal = tIstGlobal(a); const fehlt = ergebnisFehlt(a, jetzt);
  // EIN Formular zur Zeit. Die Namen von vorher bleiben: setGrundOffen/setNeOffen (Zeile), setModus (Detail-Fenster).
  const [form, setForm] = useState<AkteForm>(startModus ?? null);
  const grundOffen = form === "grund"; const neOffen = form === "ne";
  const modus = form === "verschieben" || form === "uebergeben" || form === "absagen" || form === "nicht_erreicht" ? form : null;
  const setGrundOffen = (v: boolean) => setForm(v ? "grund" : null);
  const setNeOffen = (v: boolean) => setForm(v ? "ne" : null);
  const setModus = (m: null | "verschieben" | "uebergeben" | "absagen" | "nicht_erreicht") => setForm(m);
  // E-490 F6: der Haken „schon persönlich angeschrieben“ — einmal für die Gründe/„Nicht erreicht?“, einmal für „Nicht erreicht“ (Ergebnis).
  const [ohneMail, setOhneMail] = useState(false);
  const [ohneMailD, setOhneMailD] = useState(false);
  // ══════════════════════════════════════════════════════════════════════════
  // DAS FELD IST VORGEFÜLLT (26.08.2026, Florentines Punkt 7)
  // „Wenn ich einen Termin am Laptop im Kalender verschieben möchte, wird die eingetragene Uhrzeit teilweise nicht
  // übernommen." Das Feld startete LEER; am Laptop besteht es aus Abschnitten (TT.MM.JJJJ --:--) — wer nur das Datum
  // tippt, hat einen leeren Wert oder 00:00. NACHHER steht die BISHERIGE Zeit im Feld.
  // E-567: Der Rücksetzer, der beim Öffnen gleich wieder alles leerte (und „Verschoben“ ins Leere laufen ließ), ist weg —
  // ein anderer Termin bekommt ohnehin eine eigene, frische Akte (key).
  // ══════════════════════════════════════════════════════════════════════════
  // E-580: Berliner Wandzeit im Format, das `datetime-local` erwartet (shared/fiaon-termin-verschieben.ts, nur formatToParts).
  const [wert, setWert] = useState(() => berlinFeldWert(a.scheduled_at ?? null));
  // E-580: „Verschieben“ nur, wo es der Server auch tut (abgesagt / abgeschlossen → nicht; „nicht erschienen — offen“ → ja).
  const verschiebbar = istTermin ? terminVerschiebbar({ status: a.status, quelle: a.buchungsquelle ?? null, erledigtAm: a.erledigt_am ?? null, abgesagt: a.abgesagt }) : { ok: true as const, wiederOeffnen: false };
  const [kollegen, setKollegen] = useState<{ id: number; name: string; rolle: string; zustaendig?: boolean; imDienst?: boolean | null; listeVoll?: boolean; mandate?: number; mandateMax?: number }[]>([]);
  const [kollegenStand, setKollegenStand] = useState<"laedt" | "ok" | "fehler">("laedt");
  const [soll, setSoll] = useState<string | null>(null);
  const [agentId, setAgentId] = useState("");
  const [grund, setGrund] = useState("");
  // Mit ?termin= sortiert der Server die Zuständigen nach oben (C12-e).
  useEffect(() => {
    if (modus !== "uebergeben") return;
    setKollegen([]); setKollegenStand("laedt");
    void api(`/agent/termine/uebernehmer?termin=${a.id}`)
      .then((r) => { if (r.ok) { setKollegen(r.json?.kollegen ?? []); setSoll(r.json?.soll ?? null); setKollegenStand("ok"); } else setKollegenStand("fehler"); })
      .catch(() => setKollegenStand("fehler"));
  }, [modus, a.id]);

  // „Termin abschließen“ und die Formulare hier schließen sich gegenseitig.
  useEffect(() => { if (abschlussOffen) setForm(null); }, [abschlussOffen]);
  useEffect(() => { if (form && abschlussOffen) onAbschlussZu(); }, [form]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onForm(!!form || abschlussOffen); }, [form, abschlussOffen]); // eslint-disable-line react-hooks/exhaustive-deps
  const ersterLauf = useRef(true);
  useEffect(() => { if (ersterLauf.current) { ersterLauf.current = false; return; } if (fehler) onFehlerWeg(); }, [form, abschlussOffen]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onForm(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Was aufgeht, kommt ins Bild (Inventur: die Gründe öffneten unter der Zeile, auch unterhalb des Bildrands).
  const formRef = useRef<HTMLDivElement>(null);
  // Fokus: geht ein Formular zu („Abbrechen“, gespeichert), kehrt er zum Knopf zurück, der es geöffnet hat.
  const oeffnerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (form || abschlussOffen) {
      const aktiv = document.activeElement as HTMLElement | null;
      if (aktiv && aktiv !== document.body && !formRef.current?.contains(aktiv)) oeffnerRef.current = aktiv;
      return;
    }
    const el = oeffnerRef.current; oeffnerRef.current = null;
    if (el && el.isConnected && (!document.activeElement || document.activeElement === document.body)) el.focus({ preventScroll: true });
  }, [form, abschlussOffen]);
  useEffect(() => {
    if (!form && !abschlussOffen) return;
    const t = window.setTimeout(() => {
      formRef.current?.scrollIntoView({ block: "nearest", behavior: sanft() });
      // E-567 Fix-Runde 1: Wechselt ein Formular ins nächste (z. B. „Verschoben — neue Zeit eintragen“ in den Gründen), ist
      // der angeklickte Knopf weg — der Fokus fiel ins Leere. Dann geht er aufs erste Feld des neuen Formulars.
      if (!document.activeElement || document.activeElement === document.body) {
        formRef.current?.querySelector<HTMLElement>("input:not([type='checkbox']), select, textarea, .on-knopf:not(:disabled)")?.focus({ preventScroll: true });
      }
    }, 30);
    return () => window.clearTimeout(t);
  }, [form, abschlussOffen]);
  /** Ein Speichern ohne Ergebnis und ohne Fehler (z. B. Rückfrage „Trotzdem übergeben?“ mit Esc verneint): Der Knopf war
   *  während des Speicherns gesperrt, der Fokus fiel ins Leere — er geht zurück auf den Hauptknopf des Formulars. */
  const fokusZurueckInsFormular = () => window.setTimeout(() => {
    if (document.activeElement && document.activeElement !== document.body) return;
    formRef.current?.querySelector<HTMLElement>(".r-kalender-form .on-knopf:not(:disabled), .r-kalender-form .on-leise-knopf:not(:disabled)")?.focus({ preventScroll: true });
  }, 60);
  // Ein Fehler: hinscrollen und in den Fokus — das ungültige Feld, sonst der Fehlertext selbst.
  const fehlerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fehler) return;
    const t = window.setTimeout(() => {
      const mitFeld = formRef.current?.querySelector("[aria-invalid='true']") ? formRef.current : null;
      zeigeFehler(mitFeld ?? fehlerRef.current);
    }, 40);
    return () => window.clearTimeout(t);
  }, [fehler, fehlerNr]);
  const fehlerHier = fehler ? <div ref={fehlerRef} tabIndex={-1} className="r-kalender-fehler-huelle"><FehlerText text={fehler} /></div> : null;
  const tagW = (() => { const k = dayKey(d); return k === heuteKey ? "heute" : k === plusTage(heuteKey, 1) ? "morgen" : k === plusTage(heuteKey, -1) ? "gestern" : datumLang(d); })();

  return (
    <div className="r-kalender-akte-innen">
      {!imBlatt && <span className="r-kalender-auge">{istTermin ? (istGlobal ? "Gespräch" : "Termin") : "Rückruf"} · {tagW}</span>}
      {!imBlatt && <h2 className="r-kalender-titel">{tName(a)}</h2>}
      <p className="r-kalender-wann">
        <b>{zeitTag(d.toISOString())} Uhr</b> · deutsche Zeit{a.dauer_min ? ` · ${a.dauer_min} Min.` : ""} · {bisZumTermin(d, jetzt)}
      </p>
      <div className="r-kalender-chips">
        {a.terminArtText && <span className="on-marke-chip" title={mara?.vonMaraEingetragen ? mara.titel : a.terminArtErklaerung || undefined}><i className="r-kalender-art" data-art={artSchluessel(a)} aria-hidden="true" />{a.terminArtText}</span>}
        {/* Wie in der Zeile: nur bei `selbstGebucht` (24.08.2026), Mara zuerst (E-236). Ein selbst notierter Verlaufseintrag heißt hier „Rückruf-Termin“. */}
        <WerMarke a={a} verlaufText={a.scheduled_at ? "Rückruf-Termin" : "Zahlungs-Zusage"} />
        {a.abgesagt && <span className="on-marke-chip"><i className="on-punkt-farbe still" aria-hidden="true" />{a.absageText || "abgesagt"}</span>}
        {a.status === "verpasst" && <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />nicht erschienen – offen</span>}
        {ausser && <span className="on-marke-chip" title="Liegt außerhalb deiner eingetragenen Verfügbarkeit"><i className="on-punkt-farbe warn" aria-hidden="true" />außerhalb deiner Zeiten</span>}
        {(a.payment_reference || a.ref) && <span className="r-kalender-chip-leise" title="Kennung des Kunden">{a.payment_reference || a.ref}</span>}
      </div>

      {/* E-567 Fix-Runde 1: Die Knöpfe stehen direkt unter Titel und Marken (wie auf der Startseite) — vorher schob eine lange
          Notiz „Zur Akte“ und „Anrufen“ unter den Bildrand. */}
      <div className="r-kalender-knoepfe">
        {/* E-051: „Zur Akte“ ist der Hauptweg. */}
        <Link href={akteHref(a)} className="on-knopf">{istGlobal ? "Zur Akte (Firmen-Cockpit)" : "Zur Akte"}</Link>
        {tel && <button type="button" className="on-leise-knopf" onClick={() => anrufen(tel, a.person_id, tName(a))}><Phone size={15} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>}
      </div>

      {a.status === "verpasst" && !istGlobal && <p className="r-kalender-achtung"><i className="on-punkt-farbe rot" aria-hidden="true" />Ohne Ergebnis verstrichen – mit „Nicht erschienen“ abschließen.</p>}
      {a.note && <Notiz text={a.note} />}
      {/* 24.09.2026 (E-236): Bei einem Mara-Termin sagt der Satz, WER ihn vereinbart hat und wann. */}
      {mara && (
        <p className="r-kalender-satz">
          {mara.satz}
          {a.gebucht_am ? ` Eingetragen am ${zeitTag(a.gebucht_am)} Uhr.` : ""}
          {tSelbstGebucht(a) ? " Verschieben geht — sag ihm vorher Bescheid; die neue Zeit bekommt er auch per Mail." : ""}
        </p>
      )}
      {!mara && tSelbstGebucht(a) && <p className="r-kalender-satz">Diese Zeit hat der Kunde selbst gewählt. Verschieben geht — sag ihm vorher Bescheid; die neue Zeit bekommt er auch per Mail.</p>}

      {fehlt ? (
        // E-458 Nr. 11: Global-Gespräch vorbei, Ergebnis fehlt — die drei Knöpfe zuerst.
        <div className="r-kalender-gruppe ausgang" data-fiaon="global-ergebnis">
          <h3><i className="on-punkt-farbe warn" aria-hidden="true" />Ergebnis fehlt — wie ging das Gespräch aus?</h3>
          <div className="r-kalender-wahl">
            <button type="button" className="on-leise-knopf" disabled={busy} title={globalFolge("stattgefunden")} onClick={onErledigt}>Stattgefunden</button>
            <button type="button" className="on-leise-knopf" disabled={busy} title={globalFolge("nicht_erreicht")} aria-expanded={neOffen}
                    onClick={() => { setOhneMail(false); setNeOffen(true); }}>Nicht erreicht</button>
            <button type="button" className="on-leise-knopf" disabled={busy || a.status !== "gebucht"} title={globalFolge("verschoben")} aria-expanded={modus === "verschieben"} onClick={() => setModus("verschieben")}>Verschoben</button>
            <button type="button" className="on-leise-knopf" disabled={busy} aria-expanded={grundOffen} onClick={() => { setGrundOffen(!grundOffen); setOhneMail(false); }}>Anderer Grund …</button>
          </div>
          <p className="r-kalender-klein">{busy && !form && !abschlussOffen ? <span role="status">Speichert …</span> : <>Stattgefunden: {globalFolge("stattgefunden")}</>}</p>
        </div>
      ) : (
        <div className="r-kalender-gruppe">
          <h3>Wie ging es aus?</h3>
          <div className="r-kalender-wahl">
            {!a.abgesagt && <button type="button" className="on-leise-knopf" disabled={busy} onClick={onErledigt} aria-expanded={abschlussOffen}
                                    title={istGlobal ? globalFolge("stattgefunden") : "Gespräch hat stattgefunden"}>{istGlobal ? "Stattgefunden" : "Erledigt"}</button>}
            <button type="button" className="on-leise-knopf" disabled={busy || a.abgesagt === true} aria-expanded={grundOffen}
                    title="Termin kam nicht zustande — Grund wählen" onClick={() => { setGrundOffen(!grundOffen); setOhneMail(false); }}>Kam nicht zustande</button>
            {/* E-490 F6: Beim Global-Gespräch öffnet „Nicht erreicht“ die Rückfrage mit dem Haken (Modus „nicht_erreicht“). */}
            {istTermin && !a.abgesagt && <button type="button" className="on-leise-knopf" disabled={busy} aria-expanded={modus === "nicht_erreicht"}
                                                 onClick={() => { if (istGlobal) { setOhneMailD(false); setModus("nicht_erreicht"); } else void onVerpasst(); }}
                                                 title={istGlobal ? globalFolge("nicht_erreicht") : "Kunde ist nicht erschienen – zählt als Fehlversuch"}>{istGlobal ? "Nicht erreicht" : "Nicht erschienen"}</button>}
          </div>
          <p className="r-kalender-klein">
            {busy && !form && !abschlussOffen ? <span role="status">Speichert …</span> : a.abgesagt ? "Dieser Termin ist abgesagt — hier gibt es nichts mehr einzutragen."
              : istGlobal ? "„Kam nicht zustande“ fragt nach dem Grund — unter jedem Grund steht, was das Unternehmen bekommt."
                : `${a.person_id && a.art === "termin" ? "„Erledigt“ fragt nach dem Ergebnis. " : ""}„Kam nicht zustande“ fragt nach dem Grund — unter jedem Grund steht, was der Kunde bekommt.${istTermin ? " „Nicht erschienen“ gilt sofort (Fehlversuch, der Kunde bekommt einen Link für einen neuen Termin)." : ""}`}
          </p>
        </div>
      )}

      {/* E-580: Ist kein Knopf übrig (abgesagt und nicht verschiebbar), fällt die ganze Gruppe weg — keine leere Überschrift. */}
      {(verschiebbar.ok || (istTermin && !a.abgesagt) || gebucht) && (
        <div className="r-kalender-gruppe">
          <h3>Termin ändern</h3>
          <div className="r-kalender-wahl">
            {/* 25.08.2026: Verschieben gibt es bei JEDEM Termin (vorher nur bei Verlaufseinträgen).
                E-580 (17.12.2026): aber nur, wo es der Server auch tut (abgesagt / abgeschlossen → nicht). */}
            {verschiebbar.ok && <button type="button" className="on-leise-knopf" aria-expanded={modus === "verschieben"} onClick={() => setModus("verschieben")}>Verschieben</button>}
            {istTermin && !a.abgesagt && <button type="button" className="on-leise-knopf" disabled={busy} aria-expanded={modus === "uebergeben"} onClick={() => setModus("uebergeben")}>Übergeben</button>}
            {gebucht && <button type="button" className="on-leise-knopf r-kalender-vorsicht" disabled={busy} aria-expanded={modus === "absagen"} onClick={() => setModus("absagen")}>Absagen</button>}
          </div>
        </div>
      )}

      {!form && !abschlussOffen && fehlerHier}

      <div ref={formRef} className="r-kalender-form-platz">
        {abschlussOffen && <TerminAbschluss a={a} busy={busy} fehler={fehler} fehlerHier={fehlerHier} onZu={onAbschlussZu} onBuchen={onBuchen} />}

        {/* E-490 F6: die Rückfrage vor „Nicht erreicht“ (Weg …/nicht-zustande) — mit dem Haken „schon persönlich angeschrieben“. */}
        {neOffen && istGlobal && (
          <div className="r-kalender-form" data-fiaon="nicht-erreicht">
            <h3>Nicht erreicht?</h3>
            <p className="r-kalender-form-hinweis">{NICHT_ERREICHT_SATZ}</p>
            <label className="on-haken r-kalender-haken-zeile">
              <input type="checkbox" checked={ohneMail} onChange={(e) => setOhneMail(e.target.checked)} />
              <span>{OHNE_MAIL_HAKEN}</span>
            </label>
            {ohneMail && <p className="r-kalender-form-hinweis">{OHNE_MAIL_HINWEIS}</p>}
            {fehlerHier}
            <div className="r-kalender-form-reihe">
              <button type="button" className="on-knopf" disabled={busy}
                      onClick={() => void onNichtZustande("nicht_erschienen", { ohneMail }).then((ok) => { if (ok) setNeOffen(false); else fokusZurueckInsFormular(); })}>
                {busy ? "Trägt ein …" : ohneMail ? "Nicht erreicht — ohne Nachricht" : "Nicht erreicht eintragen"}
              </button>
              <button type="button" className="on-leise-knopf" onClick={() => setNeOffen(false)}>Abbrechen</button>
            </div>
          </div>
        )}

        {grundOffen && istGlobal && (
          <div className="r-kalender-form">
            <h3>Warum kam das Gespräch nicht zustande?</h3>
            {/* E-490 F6: VOR den Gründen — gilt für „Nicht erreicht“ und „Telefonnummer stimmt nicht“ (die schicken sonst die Mail). */}
            <label className="on-haken r-kalender-haken-zeile">
              <input type="checkbox" checked={ohneMail} onChange={(e) => setOhneMail(e.target.checked)} />
              <span>{OHNE_MAIL_HAKEN}</span>
            </label>
            {ohneMail && <p className="r-kalender-form-hinweis">{OHNE_MAIL_HINWEIS}</p>}
            <div className="r-kalender-gruende">
              {GLOBAL_GRUENDE.map((g) => (
                <button key={g.key} type="button" className={`r-kalender-grund${g.key === "kein_interesse" ? " vorsicht" : ""}`} disabled={busy}
                        onClick={() => void onNichtZustande(g.key, GLOBAL_GRUENDE_MIT_MAIL.includes(g.key) ? { ohneMail } : {}).then((ok) => { if (ok) setGrundOffen(false); else fokusZurueckInsFormular(); })}>
                  <b>{g.label}</b><small>{ohneMail && GLOBAL_GRUENDE_MIT_MAIL.includes(g.key) ? OHNE_MAIL_FOLGE : g.folge}</small>
                </button>
              ))}
              <button type="button" className="r-kalender-grund" disabled={busy || a.status !== "gebucht"} onClick={() => setModus("verschieben")}>
                <b>Verschoben — neue Zeit eintragen</b><small>{globalFolge("verschoben")}</small>
              </button>
            </div>
            {fehlerHier}
            <div className="r-kalender-form-reihe"><button type="button" className="on-leise-knopf" onClick={() => setGrundOffen(false)}>Abbrechen</button></div>
          </div>
        )}

        {grundOffen && !istGlobal && (
          <div className="r-kalender-form">
            <h3>Warum kam der Termin nicht zustande?</h3>
            {/* E-567: Bei selbst notierten Rückrufen hakt jeder Grund den Eintrag nur ab — die Texte sagen es jetzt auch. */}
            {!istTermin && <p className="r-kalender-form-hinweis">Das ist ein selbst notierter Rückruf: Jeder Grund hakt ihn nur ab. Es geht keine Mail raus.</p>}
            <div className="r-kalender-gruende">
              {GRUENDE.map((g) => (
                <button key={g.key} type="button" className="r-kalender-grund" disabled={busy}
                        onClick={() => void onNichtZustande(g.key).then((ok) => { if (ok) setGrundOffen(false); else fokusZurueckInsFormular(); })}>
                  <b>{g.label}</b><small>{istTermin ? g.folge : "Wird abgehakt — keine Mail."}</small>
                </button>
              ))}
              <button type="button" className="r-kalender-grund vorsicht" disabled={busy}
                      onClick={() => void onNichtZustande("kein_interesse").then((ok) => { if (ok) setGrundOffen(false); else fokusZurueckInsFormular(); })}>
                <b>Kunde will nicht mehr</b><small>{istTermin ? "Keine Mail. Der Mensch wird gesperrt und erscheint bei niemandem mehr." : "Wird abgehakt — keine Mail, niemand wird gesperrt."}</small>
              </button>
            </div>
            {fehlerHier}
            <div className="r-kalender-form-reihe"><button type="button" className="on-leise-knopf" onClick={() => setGrundOffen(false)}>Abbrechen</button></div>
          </div>
        )}

        {/* E-580: Lässt sich der Termin nicht verschieben, steht der Grund hier — statt eines Felds, das der Server ablehnt. */}
        {modus === "verschieben" && !verschiebbar.ok && (
          <div className="r-kalender-form">
            <h3>Neuer Zeitpunkt</h3>
            <FehlerText text={verschiebbar.grund} />
            <div className="r-kalender-form-reihe"><button type="button" className="on-leise-knopf" onClick={() => setModus(null)}>Schließen</button></div>
          </div>
        )}
        {modus === "verschieben" && verschiebbar.ok && (
          <div className="r-kalender-form">
            <h3>Neuer Zeitpunkt</h3>
            <p className="r-kalender-form-hinweis">{istGlobal ? `Deutsche Zeit. ${globalFolge("verschoben")}` : "Deutsche Zeit. Die Erinnerung wird erneut fällig."}{verschiebbar.wiederOeffnen ? " Der Termin war als „nicht erschienen“ markiert und ist danach wieder offen." : ""}</p>
            <label className="on-feld">
              <span>Datum und Uhrzeit</span>
              <input type="datetime-local" className="on-eingabe" value={wert} onChange={(e) => setWert(e.target.value)} aria-label="Neuer Zeitpunkt" aria-invalid={!!fehler} />
            </label>
            {/* Mitternacht ist fast nie gemeint — meist wurde die Uhrzeit vergessen. Lieber nachfragen als still um 00:00 buchen. */}
            {/^\d{4}-\d{2}-\d{2}T00:00$/.test(wert) && <p className="r-kalender-form-hinweis warn"><i className="on-punkt-farbe warn" aria-hidden="true" />Uhrzeit steht auf 00:00 — ist das so gewollt?</p>}
            {fehlerHier}
            <div className="r-kalender-form-reihe">
              <button type="button" className="on-knopf" disabled={!wert || busy} onClick={() => void onVerschieben(wert).then((ok) => { if (ok) setModus(null); else fokusZurueckInsFormular(); })}>{busy ? "Speichert …" : "Speichern"}</button>
              <button type="button" className="on-leise-knopf" onClick={() => setModus(null)}>Abbrechen</button>
            </div>
            {!wert && <p className="r-kalender-klein">Bitte Datum und Uhrzeit wählen.</p>}
          </div>
        )}

        {modus === "uebergeben" && (
          <div className="r-kalender-form">
            <h3>Termin übergeben</h3>
            <p className="r-kalender-form-hinweis">Wer übernimmt? Der Grund ist Pflicht – der Kollege liest ihn morgen früh. Der Kunde bekommt eine Info-Mail mit dem neuen Ansprechpartner; die Zeit bleibt.</p>
            <label className="on-feld">
              <span>Wer übernimmt?</span>
              <select className="on-eingabe" value={agentId} onChange={(e) => setAgentId(e.target.value)} aria-label="Neuer Ansprechpartner">
                <option value="">{kollegenStand === "laedt" ? "Lade die Kollegen …" : "Bitte wählen …"}</option>
                {kollegen.map((k) => <option key={k.id} value={k.id}>{k.name} — {k.rolle}{k.zustaendig ? " · zuständig" : soll ? " · Vertretung" : ""}{`${k.imDienst === false ? " · hat zur Terminzeit keine Zeit hinterlegt" : k.imDienst == null ? " · keine Zeiten hinterlegt (nicht buchbar)" : " · hat Zeit"}${k.listeVoll ? ` · Liste voll (${k.mandate}/${k.mandateMax})` : ""}`}</option>)}
              </select>
            </label>
            {kollegenStand === "fehler" && <FehlerText text="Die Liste der Kollegen ließ sich nicht laden. Bitte „Abbrechen“ und noch einmal öffnen." />}
            <label className="on-feld">
              <span>Grund (ein Satz)</span>
              <input type="text" className="on-eingabe" value={grund} onChange={(e) => setGrund(e.target.value)} placeholder="Zum Beispiel: krank bis Freitag" aria-label="Grund der Übergabe" />
            </label>
            {fehlerHier}
            <div className="r-kalender-form-reihe">
              <button type="button" className="on-knopf" disabled={!agentId || grund.trim().length < 5 || busy} onClick={() => void onUebergeben(Number(agentId), grund.trim()).then((ok) => { if (ok) setModus(null); else fokusZurueckInsFormular(); })}>{busy ? "Übergibt …" : "Übergeben & Kunden informieren"}</button>
              <button type="button" className="on-leise-knopf" onClick={() => setModus(null)}>Abbrechen</button>
            </div>
            {(!agentId || grund.trim().length < 5) && <p className="r-kalender-klein">{!agentId ? "Bitte einen Kollegen auswählen." : "Bitte den Grund in einem Satz (mindestens 5 Zeichen)."}</p>}
          </div>
        )}

        {modus === "absagen" && (
          <div className="r-kalender-form">
            <h3>Termin absagen?</h3>
            <p className="r-kalender-form-hinweis">Der Termin wird abgesagt und der Kunde informiert. Er kann danach einen neuen Termin wählen.</p>
            {fehlerHier}
            <div className="r-kalender-form-reihe">
              <button type="button" className="on-knopf" disabled={busy} onClick={() => void onAbsagen().then((ok) => { if (ok) setModus(null); else fokusZurueckInsFormular(); })}>{busy ? "Sagt ab …" : "Ja, absagen"}</button>
              <button type="button" className="on-leise-knopf" onClick={() => setModus(null)}>Nein</button>
            </div>
          </div>
        )}

        {/* E-490 F6: „Nicht erreicht“ beim Global-Gespräch (Weg …/ergebnis „verpasst“) — mit dem Haken. */}
        {modus === "nicht_erreicht" && istGlobal && (
          <div className="r-kalender-form" data-fiaon="nicht-erreicht">
            <h3>Nicht erreicht?</h3>
            <p className="r-kalender-form-hinweis">{NICHT_ERREICHT_SATZ}</p>
            <label className="on-haken r-kalender-haken-zeile">
              <input type="checkbox" checked={ohneMailD} onChange={(e) => setOhneMailD(e.target.checked)} />
              <span>{OHNE_MAIL_HAKEN}</span>
            </label>
            {ohneMailD && <p className="r-kalender-form-hinweis">{OHNE_MAIL_HINWEIS}</p>}
            {fehlerHier}
            <div className="r-kalender-form-reihe">
              <button type="button" className="on-knopf" disabled={busy} onClick={() => void onVerpasst({ ohneMail: ohneMailD }).then((ok) => { if (!ok) fokusZurueckInsFormular(); })}>{busy ? "Trägt ein …" : ohneMailD ? "Nicht erreicht — ohne Nachricht" : "Nicht erreicht eintragen"}</button>
              <button type="button" className="on-leise-knopf" onClick={() => setModus(null)}>Abbrechen</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tagesband: Verfügbarkeit des Tages, 6–22 Uhr ─────────────────────────────
// E-567 Fix-Runde 1: dieselbe Bildsprache wie die Woche — weiß = deine Zeiten, schraffiert = außerhalb, dunkel schraffiert =
// gesperrt (vorher war im Band grau DEINE Zeit, der Satz oben sagte „grau = außerhalb“, und die Sperre fehlte ganz).
function Tagband({ frei, sperren, jetzt, tagText }: { frei: [number, number][]; sperren: [number, number][]; jetzt: number | null; tagText: string }) {
  const VON = 6 * 60, BIS = 22 * 60; const pos = (m: number) => `${Math.max(0, Math.min(100, ((m - VON) / (BIS - VON)) * 100))}%`;
  const zeit = (m: number) => `${zwei(Math.floor(m / 60))}:${zwei(m % 60)}`;
  const sichtbar = sperren.filter(([v, b]) => b > VON && v < BIS);
  return (
    <div className="r-kalender-tagband-huelle">
      <div className="r-kalender-tagband" role="img"
           aria-label={`Verfügbarkeit ${tagText}: ${frei.length ? frei.map(([v, b]) => `${zeit(v)} bis ${zeit(b)}`).join(", ") : "keine Zeiten eingetragen"}${sperren.length ? `; gesperrt: ${sperren.map(([v, b]) => `${zeit(v)} bis ${zeit(Math.min(b, 24 * 60 - 1))}`).join(", ")}` : ""}`}>
        {frei.map(([v, b], i) => <i key={i} style={{ left: pos(v), width: `calc(${pos(b)} - ${pos(v)})` }} />)}
        {sichtbar.map(([v, b], i) => <b key={`s${i}`} style={{ left: pos(v), width: `calc(${pos(b)} - ${pos(v)})` }} />)}
        {jetzt != null && jetzt >= VON && jetzt <= BIS && <em style={{ left: pos(jetzt) }} />}
      </div>
      <div className="r-kalender-tagband-uhr" aria-hidden="true">
        {[6, 9, 12, 15, 18, 21].map((h) => <span key={h} style={{ left: pos(h * 60) }}>{h}</span>)}
      </div>
      <div className="r-kalender-tagband-legende" aria-hidden="true">
        {/* „jetzt“ und „gesperrt“ stehen nur in der Legende, wenn sie auch im Band zu sehen sind. */}
        <span><i className="r-kalender-muster dienst" />deine Zeiten</span><span><i className="r-kalender-muster ausser" />außerhalb</span>
        {sichtbar.length > 0 && <span><i className="r-kalender-muster sperre" />gesperrt</span>}
        {jetzt != null && jetzt >= VON && jetzt <= BIS && <span><i className="r-kalender-muster jetzt" />jetzt</span>}
      </div>
    </div>
  );
}

// ── Vorschau am Wochenblock: Maus drauf zeigt sie, Klick öffnet den Termin im Blatt rechts ────────
function Popover({ a, fest, links, oben, ausser, onZu, onHalten, onLoslassen, onDetails }: {
  a: Termin; fest: boolean; links: number; oben: number; ausser: boolean;
  onZu: () => void; onHalten: () => void; onLoslassen: () => void; onDetails: () => void;
}) {
  const tel = tPhone(a); const d = tZeit(a);
  const dauer = Number(a.dauer_min) || null;
  const ende = dauer ? new Date(+d + dauer * 60000) : null;
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === "Escape" && escFrei()) onZu(); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [onZu]);
  return (
    <>
      {fest && <div className="r-kalender-vorschau-schleier" onClick={onZu} aria-hidden="true" />}
      <div className="r-kalender-vorschau" role="dialog" aria-label={`Vorschau: ${tName(a)}`} style={{ left: links, top: oben }} onMouseEnter={onHalten} onMouseLeave={onLoslassen}>
        <div className="r-kalender-vorschau-kopf">
          <b>{tName(a)}</b>
          {fest && <button type="button" className="on-rund" onClick={onZu} aria-label="Schließen"><X size={15} aria-hidden="true" /></button>}
        </div>
        <p className="r-kalender-vorschau-zeit"><b>{zeitTag(d.toISOString())} Uhr</b> · {ende && dauer ? `bis ${uhr(ende)} · ${dauer} Min.` : "ohne feste Dauer"}</p>
        <div className="r-kalender-chips">
          {a.terminArtText && <span className="on-marke-chip"><i className="r-kalender-art" data-art={artSchluessel(a)} aria-hidden="true" />{a.terminArtText}</span>}
          {/* Wie in der Zeile: nur bei `selbstGebucht` (24.08.2026), Mara zuerst (E-236). */}
          <WerMarke a={a} verlaufText={a.scheduled_at ? "selbst notiert" : "Zahlungs-Zusage"} />
          {a.abgesagt && <span className="on-marke-chip"><i className="on-punkt-farbe still" aria-hidden="true" />{a.absageText || "abgesagt"}</span>}
          {a.status === "verpasst" && <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />nicht erschienen – offen</span>}
          {ausser && <span className="on-marke-chip"><i className="on-punkt-farbe warn" aria-hidden="true" />außerhalb deiner Zeiten</span>}
        </div>
        {a.note && <p className="r-kalender-vorschau-notiz">{notizZeile(a.note)}</p>}
        <div className="r-kalender-vorschau-knoepfe">
          {/* E-051: „Akte“ ist der Hauptweg. */}
          <Link href={akteHref(a)} className="on-knopf klein">Zur Akte</Link>
          {tel && <button type="button" className="on-leise-knopf klein" onClick={() => anrufen(tel, a.person_id, tName(a))}><Phone size={13} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>}
          <button type="button" className="on-leise-knopf klein" onClick={onDetails}>Alles zum Termin</button>
        </div>
      </div>
    </>
  );
}

// ── Zeit blockieren: von–bis + freiwillige Notiz → POST /agent/sperrzeiten (E-498) ──
// Eine gesperrte Zeit ist kein Termin: kein Kunde, keine Mail, kein Telefon. Sie nimmt die Zeit nur aus dem Angebot
// der Buchungsseiten. Steht in der Zeit schon ein gebuchter Termin, sagt der Server es — er bleibt bestehen.
function ZeitBlockieren({ vorschlag, sperren, busy: freiBusy, freiFehler, imBlatt, onZu, onGeaendert, onFrei, onDirty }: {
  vorschlag: [string, string]; sperren: Sperre[]; busy: boolean; freiFehler: { id: number; text: string } | null; imBlatt: boolean;
  onZu: () => void; onGeaendert: () => void; onFrei: (s: Sperre) => void;
  /** E-567 Fix-Runde 1: Steht schon etwas drin? (Dann fragt ein Zeilenklick nach, bevor das Formular zugeht.) */
  onDirty?: (d: boolean) => void;
}) {
  const melden = useMeldung();
  const [von, setVon] = useState(vorschlag[0]);
  const [bis, setBis] = useState(vorschlag[1]);
  const [grund, setGrund] = useState("");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  /** E-567 Fix-Runde 1: welches Feld der Fehler meint — dort steht er rot (vorher war bei einem Serverfehler kein Feld markiert). */
  const [fehlerFeld, setFehlerFeld] = useState<"von" | "bis" | null>(null);
  const [ergebnis, setErgebnis] = useState<{ id: number | null; kurz: string; schon: boolean; hinweis: string | null } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const fehlerRef = useRef<HTMLDivElement>(null);
  const start = useRef(vorschlag);
  useEffect(() => { onDirty?.(!ergebnis && (grund.trim().length > 0 || von !== start.current[0] || bis !== start.current[1])); }, [grund, von, bis, ergebnis]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onDirty?.(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Fehler zeigen: das markierte Feld in den Fokus — sonst den Fehlertext selbst (vorher fiel der Fokus ins Leere). */
  const fehlerZeigen = () => window.setTimeout(() => zeigeFehler(formRef.current?.querySelector("[aria-invalid='true']") ? formRef.current : fehlerRef.current), 30);
  // Wird die eben gesperrte Zeit gleich wieder freigegeben, wäre „Gesperrt: …“ falsch — dann steht wieder das Formular da.
  useEffect(() => { if (ergebnis?.id != null && !sperren.some((x) => x.id === ergebnis.id)) { setErgebnis(null); setVon(vorschlag[0]); setBis(vorschlag[1]); } }, [sperren]); // eslint-disable-line react-hooks/exhaustive-deps
  // Esc schließt (im Blatt macht es das Blatt) — nur, wenn nicht gerade die Suche oder eine Rückfrage offen ist.
  useEffect(() => { if (imBlatt) return; const f = (e: KeyboardEvent) => { if (e.key === "Escape" && escFrei()) onZu(); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [onZu, imBlatt]);

  const vonAendern = (wert: string) => {
    setVon(wert);
    if (fehlerFeld === "von") setFehlerFeld(null);
    // Ein Ende, das nicht nach dem neuen Beginn liegt, rückt mit: eine Stunde danach.
    if (wert && (!bis || bis <= wert)) setBis(plusEineStunde(wert));
  };
  const speichern = async () => {
    if (!von || !bis) { setFehler("Bitte Beginn und Ende angeben."); setFehlerFeld(!von ? "von" : "bis"); fehlerZeigen(); return; }
    setBusy(true); setFehler(null); setFehlerFeld(null);
    const r = await api("/agent/sperrzeiten", { method: "POST", body: JSON.stringify({ beginn: von, ende: bis, grund: grund.trim() || null }) })
      .catch(() => ({ ok: false, json: null as any }));
    setBusy(false);
    if (!r.ok) {
      const text = r.json?.error || "Das hat nicht geklappt — bitte noch einmal.";
      // Der Fehler-Code des Servers sagt, welches Feld gemeint ist: Ende/Dauer → „Bis“, Beginn/vorbei/zu weit → „Von“.
      setFehler(text);
      const code = String(r.json?.code ?? "");
      setFehlerFeld(["ende_fehlt", "ende_vor_beginn", "zu_kurz", "zu_lang"].includes(code) ? "bis" : ["beginn_fehlt", "vorbei", "zu_weit"].includes(code) ? "von" : null);
      fehlerZeigen(); if (!r.json) melden(text, "fehler");
      return;
    }
    setErgebnis({ id: typeof r.json?.sperrzeit?.id === "number" ? r.json.sperrzeit.id : null, kurz: r.json?.sperrzeit?.kurz || "", schon: !!r.json?.schon, hinweis: r.json?.hinweis ?? null });
    melden(`${r.json?.schon ? "Diese Zeit war schon gesperrt" : "Gesperrt"}: ${r.json?.sperrzeit?.kurz || ""}`);
    setGrund("");
    onGeaendert();
  };
  return (
    <div className="r-kalender-formular" ref={formRef}>
      <p className="r-kalender-form-hinweis">Für Termine, die nicht im System stehen — Zoom, Treffen vor Ort, privat. Die Buchungsseiten bieten die Zeit dann nicht mehr an.</p>
      {ergebnis ? (
        <>
          <Gut text={`${ergebnis.schon ? "Diese Zeit war schon gesperrt: " : "Gesperrt: "}${ergebnis.kurz}. Kunden und Mara bekommen sie nicht mehr angeboten. Es geht keine Mail raus.`} />
          {ergebnis.hinweis && <p className="on-hinweis" role="alert"><i className="on-punkt-farbe warn" aria-hidden="true" />{ergebnis.hinweis}</p>}
          <div className="r-kalender-form-reihe">
            <button type="button" className="on-knopf" onClick={onZu} autoFocus>Fertig</button>
            <button type="button" className="on-leise-knopf" onClick={() => { setErgebnis(null); setVon(vorschlag[0]); setBis(vorschlag[1]); }}>Noch eine Zeit sperren</button>
          </div>
        </>
      ) : (
        <>
          <div className="on-formular-raster">
            <label className="on-feld">
              <span>Von (deutsche Zeit)</span>
              <input type="datetime-local" className="on-eingabe" value={von} onChange={(e) => vonAendern(e.target.value)} aria-label="Von" aria-invalid={!!fehler && (!von || fehlerFeld === "von")} autoFocus />
            </label>
            <label className="on-feld">
              <span>Bis</span>
              <input type="datetime-local" className="on-eingabe" value={bis} onChange={(e) => { setBis(e.target.value); if (fehlerFeld === "bis") setFehlerFeld(null); }} aria-label="Bis"
                     aria-invalid={!!fehler && (!bis || fehlerFeld === "bis" || (!!von && !!bis && bis <= von))} />
            </label>
          </div>
          <label className="on-feld">
            <span>Notiz (freiwillig, nur für dich)</span>
            <input className="on-eingabe" value={grund} maxLength={200} onChange={(e) => setGrund(e.target.value)}
                   placeholder="Zum Beispiel: Zoom, Treffen vor Ort" aria-label="Notiz" />
          </label>
          <p className="r-kalender-form-hinweis">Plane Anfahrt und Puffer mit ein: Gesperrt ist genau die Zeit, die du einträgst. Ein schon gebuchter Termin bleibt bestehen — das System sagt dir, wenn einer in der Zeit liegt.</p>
          {fehler && <div ref={fehlerRef} tabIndex={-1} className="r-kalender-fehler-huelle"><FehlerText text={fehler} /></div>}
          <div className="r-kalender-form-reihe">
            <button type="button" className="on-knopf" disabled={!von || !bis || busy} onClick={() => void speichern()}>{busy ? "Sperrt …" : "Zeit sperren"}</button>
            <button type="button" className="on-leise-knopf" onClick={onZu}>Abbrechen</button>
          </div>
          {(!von || !bis) && <p className="r-kalender-klein">Bitte Beginn und Ende angeben.</p>}
        </>
      )}
      {sperren.length > 0 && (
        <div className="r-kalender-schon">
          <h3>Schon gesperrt ({sperren.length})</h3>
          {sperren.map((s) => <SperrZeile key={s.id} s={s} busy={freiBusy} fehler={freiFehler?.id === s.id ? freiFehler.text : null} onFrei={() => onFrei(s)} />)}
        </div>
      )}
    </div>
  );
}

// ── Termin anlegen: eigener Kunde + Zeitpunkt → POST /agent/termine ──────────
function Anlegen({ vorschlag, imBlatt, onZu, onFertig, onDirty }: { vorschlag: string; imBlatt: boolean; onZu: () => void; onFertig: (meldung: string) => void; onDirty?: (d: boolean) => void }) {
  const melden = useMeldung();
  const [q, setQ] = useState("");
  const [treffer, setTreffer] = useState<{ personId: number; name: string; telefon?: string | null }[]>([]);
  const [sucht, setSucht] = useState(false);
  const [suchFehler, setSuchFehler] = useState(false);
  const [gewaehlt, setGewaehlt] = useState<{ personId: number; name: string } | null>(null);
  const [wann, setWann] = useState(vorschlag);
  // 25.08.2026 (Florentine): „direkt angeben können, um welche Art von Termin es sich handelt".
  // E-283 (05.10.2026): „limit“ — das Limit-Gespräch (Pro/Ultra/High-End). Mitarbeiter buchen es jederzeit,
  // die Sperrfrist von drei Monaten gilt nur für den Kunden; ein zweites offenes lehnt der Server ab.
  const [art, setArt] = useState<"rueckruf" | "zahlung" | "vertrieb" | "onboarding" | "limit">("rueckruf");
  const [notiz, setNotiz] = useState("");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (imBlatt) return; const f = (e: KeyboardEvent) => { if (e.key === "Escape" && escFrei()) onZu(); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [onZu, imBlatt]);
  // E-567 Fix-Runde 1: Steht schon etwas drin, fragt ein Klick auf eine andere Zeile erst nach (vorher war alles weg).
  useEffect(() => { onDirty?.(!!gewaehlt || q.trim().length > 0 || notiz.trim().length > 0 || wann !== vorschlag); }, [gewaehlt, q, notiz, wann]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onDirty?.(false), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Kunde angetippt: Die Trefferliste verschwindet — der Fokus geht auf den gewählten Kunden (vorher fiel er ins Leere).
  const kundeRef = useRef<HTMLButtonElement>(null);
  const warGewaehlt = useRef(false);
  useEffect(() => {
    if (gewaehlt && !warGewaehlt.current) window.setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) kundeRef.current?.focus({ preventScroll: true }); }, 30);
    warGewaehlt.current = !!gewaehlt;
  }, [gewaehlt]);
  useEffect(() => {
    if (q.trim().length < 2) { setTreffer([]); return; }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setSucht(true);
      api(`/agent/kunden/liste?q=${encodeURIComponent(q.trim())}&limit=12`).then((r) => { setTreffer(r.ok ? (r.json.kunden || []) : []); setSuchFehler(!r.ok); setSucht(false); }).catch(() => { setSuchFehler(true); setSucht(false); });
    }, 250);
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, [q]);
  const speichern = async () => {
    if (!gewaehlt || !wann) return;
    // Die Wandzeit geht so, wie sie eingetippt wurde. Der Server liest sie als Berliner Zeit (siehe oben: `berlinIso`).
    setBusy(true); setFehler(null);
    const r = await sicher(api("/agent/termine", { method: "POST", body: JSON.stringify({ personId: gewaehlt.personId, beginn: wann, art, notiz: notiz.trim() || null }) }));
    setBusy(false);
    if (r.ok) onFertig(`Termin angelegt: ${r.json?.termin?.datumText || ""} ${r.json?.termin?.uhrzeit || ""} Uhr – ${gewaehlt.name} bekommt eine Bestätigung.`);
    else {
      const text = r.json?.error || "Der Termin konnte nicht angelegt werden.";
      setFehler(text); if (r.status === 0) melden(text, "fehler");
      window.setTimeout(() => zeigeFehler(formRef.current), 30);
    }
  };
  // Der Server verlangt beim Rückruf einen Grund — fehlt er, steht der Fehler am Feld.
  const notizFehlt = !!fehler && art === "rueckruf" && !notiz.trim();
  return (
    <div className="r-kalender-formular" ref={formRef}>
      <p className="r-kalender-form-hinweis">Für einen deiner Kunden. Er bekommt eine Bestätigung per E-Mail.</p>
      {!gewaehlt ? (
        <>
          <label className="on-feld">
            <span>1 · Welcher Kunde?</span>
            <span className="on-suchfeld"><Search size={15} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, E-Mail oder Nummer" autoFocus aria-label="Kunde suchen" /></span>
          </label>
          {sucht && <p className="r-kalender-klein" role="status">Sucht …</p>}
          {!sucht && q.trim().length >= 2 && suchFehler && <FehlerText text="Die Suche hat gerade nicht geklappt — bitte noch einmal tippen." />}
          {!sucht && q.trim().length >= 2 && !suchFehler && treffer.length === 0 && <p className="r-kalender-klein" role="status">Niemand gefunden. Nur eigene Kunden lassen sich eintragen.</p>}
          {q.trim().length < 2 && <p className="r-kalender-klein">Ab zwei Buchstaben geht die Suche los.</p>}
          {treffer.length > 0 && <div className="r-kalender-treffer">{treffer.map((k) => <button key={k.personId} type="button" onClick={() => setGewaehlt({ personId: k.personId, name: k.name })}><span>{k.name}</span><small>{k.telefon || ""}</small></button>)}</div>}
        </>
      ) : (
        <>
          <div className="on-feld">
            <span>1 · Kunde</span>
            <div className="r-kalender-treffer"><button type="button" ref={kundeRef} className="an" onClick={() => setGewaehlt(null)} aria-label={`${gewaehlt.name} – anderen Kunden wählen`}><span>{gewaehlt.name}</span><small>ändern</small></button></div>
          </div>
          <label className="on-feld">
            <span>2 · Zeitpunkt (deutsche Zeit)</span>
            <input type="datetime-local" className="on-eingabe" value={wann} onChange={(e) => setWann(e.target.value)} aria-label="Zeitpunkt" />
            <small>Buchungen außerhalb deiner Verfügbarkeit lehnt das System ab.</small>
          </label>
          <div className="on-feld">
            <span>3 · Worum geht es?</span>
            <div className="on-wahl r-kalender-arten" role="radiogroup" aria-label="Art des Termins">
              {([["rueckruf", "Rückruf"], ["zahlung", "Zahlung"], ["vertrieb", "Vertrieb"], ["onboarding", "Onboarding"], ["limit", "Limit-Gespräch"]] as const).map(([k, t]) => (
                <button key={k} type="button" role="radio" aria-checked={art === k} onClick={() => setArt(k)}>{t}</button>
              ))}
            </div>
          </div>
          <label className="on-feld">
            <span>{art === "rueckruf" ? "4 · Warum der Rückruf? (Pflicht — steht im Termin)" : "4 · Notiz (freiwillig)"}</span>
            <input className="on-eingabe" value={notiz} onChange={(e) => setNotiz(e.target.value)} aria-invalid={notizFehlt}
                   placeholder={art === "rueckruf" ? "Zum Beispiel: will die Unterlagen besprechen" : "Notiz (freiwillig)"}
                   aria-label="Begründung" />
          </label>
        </>
      )}
      {fehler && <FehlerText text={fehler} />}
      <div className="r-kalender-form-reihe">
        <button type="button" className="on-knopf" disabled={!gewaehlt || !wann || busy} onClick={() => void speichern()}>{busy ? "Legt an …" : "Termin anlegen"}</button>
        <button type="button" className="on-leise-knopf" onClick={onZu}>Abbrechen</button>
      </div>
      {(!gewaehlt || !wann) && <p className="r-kalender-klein">{!gewaehlt ? "Erst den Kunden suchen und antippen." : "Bitte den Zeitpunkt wählen."}</p>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// „IN MEINEN KALENDER" — DAS KALENDER-ABO (29.09.2026, E-263)
//
// Justin: „… ‚Alle Termine zu Kalender hinzufügen' … pflegen sich automatisch ein … wenn ich nochmal drauf klicke und
// 1 neuer Termin ist hinzugekommen dann nur der 1 Termin, nicht alle anderen doppelt."
// Ein ABO, kein Import: Die Kalender-App holt die Termine selbst ab, jeder mit fester Kennung. Server: GET
// /agent/kalender-abo, POST …/erneuern, …/beenden (server/routes/fiaon-kalender.ts); Sätze in shared/fiaon-kalender-abo.ts.
// E-567: EIN Blatt „Im Handy-Kalender“ mit dem Schalter „Meine | Team“ — beide Abos bleiben; „Kopiert“ steht direkt am Knopf.
// ═══════════════════════════════════════════════════════════════════════════
function KalenderAboBlatt({ onZu, umfang = "eigene", imBlatt, onUmfang }: { onZu: () => void; umfang?: "eigene" | "team"; imBlatt: boolean; onUmfang: (u: "eigene" | "team") => void }) {
  // E-516: dasselbe Blatt für das Team-Abo („FIAON · Termine des Teams") — nur ?umfang=team an jedem Aufruf.
  const zusatz = umfang === "team" ? "?umfang=team" : "";
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [abo, setAbo] = useState<KalenderAboSicht | null>(null);
  const [ansicht, setAnsicht] = useState(false);
  const [eingerichtet, setEingerichtet] = useState(true);
  const [beendet, setBeendet] = useState(false);
  const [frage, setFrage] = useState<null | "erneuern" | "beenden">(null);
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  /** E-567: wo die Rückmeldung steht — am Knopf „Link kopieren“ oder unter „Neuer Link / Abo beenden“. */
  const [meldungOrt, setMeldungOrt] = useState<"kopieren" | "aendern">("aendern");
  const [meldungFehler, setMeldungFehler] = useState(false);
  // E-567 Fix-Runde 1: Rückmeldung auch im Bild (useMeldung) — vorher nur an der Stelle. Scheitert das Kopieren, steht die
  // Adresse in einem eigenen Feld zum Markieren (vorher lief sie am Handy über den Kartenrand und war nicht lesbar).
  const melden = useMeldung();
  const [adresseZeigen, setAdresseZeigen] = useState(false);
  const adresseRef = useRef<HTMLInputElement>(null);
  /** Nach „Neues Abo einrichten“: Fokus auf „iPhone / Mac — abonnieren“, sobald das neue Abo da ist (vorher fiel er ins Leere). */
  const nachNeu = useRef(false);

  // E-567: Das Blatt bleibt beim Umschalten „Meine | Team“ stehen (vorher neu gebaut, der Fokus fiel ins Leere) — darum
  // gilt nur die Antwort zum gerade gewählten Umfang, und Rückfrage/Meldung des anderen Abos verschwinden.
  const aktuell = useRef(zusatz);
  aktuell.current = zusatz;
  useEffect(() => { setFrage(null); setMeldung(null); setMeldungFehler(false); setAdresseZeigen(false); }, [zusatz]);
  const laden = useCallback(() => {
    setLaedt(true); setFehler(null);
    const fuer = zusatz;
    api(`/agent/kalender-abo${zusatz}`).then((r) => {
      if (aktuell.current !== fuer) return;
      if (r.ok) { setAbo(r.json.abo ?? null); setAnsicht(!!r.json.ansicht); setEingerichtet(r.json.eingerichtet !== false); setBeendet(false); }
      else setFehler(r.json?.error || "Das Kalender-Abo ließ sich nicht laden.");
      setLaedt(false);
    }).catch(() => { if (aktuell.current !== fuer) return; setFehler("Keine Verbindung."); setLaedt(false); });
  }, [zusatz]);
  useEffect(() => { laden(); }, [laden]);
  useEffect(() => {
    if (!nachNeu.current || laedt) return;
    nachNeu.current = false;
    if (!abo) return;
    melden("Neues Abo ist da — jetzt mit einem der Knöpfe abonnieren.");
    window.setTimeout(() => wurzelRef.current?.querySelector<HTMLElement>(".r-kalender-abo-wege .on-knopf")?.focus({ preventScroll: true }), 30);
  }, [abo, laedt]); // eslint-disable-line react-hooks/exhaustive-deps
  // Rückfrage „Neuer Link / Abo beenden“: der Fokus geht hinein (auf „Abbrechen“) und danach zurück zum Knopf —
  // nach „Abo beenden“ auf „Neues Abo einrichten“.
  const wurzelRef = useRef<HTMLDivElement>(null);
  const frageVon = useRef<"erneuern" | "beenden" | null>(null);
  useEffect(() => {
    const w = wurzelRef.current;
    if (frage) {
      frageVon.current = frage;
      const t = window.setTimeout(() => {
        const f = w?.querySelector<HTMLElement>("[data-abo-frage]");
        f?.scrollIntoView({ block: "nearest", behavior: sanft() });
        f?.querySelector<HTMLElement>("[data-abo-nein]")?.focus({ preventScroll: true });
      }, 30);
      return () => window.clearTimeout(t);
    }
    const von = frageVon.current; frageVon.current = null;
    if (!von) return;
    const t = window.setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body && w?.contains(document.activeElement)) return;
      (w?.querySelector<HTMLElement>(`[data-abo-knopf="${von}"]`) ?? w?.querySelector<HTMLElement>("[data-abo-knopf='neu']"))?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(t);
  }, [frage]);
  useEffect(() => { if (imBlatt) return; const f = (e: KeyboardEvent) => { if (e.key === "Escape" && escFrei()) onZu(); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [onZu, imBlatt]);

  const kopieren = async () => {
    if (!abo) return;
    setMeldungOrt("kopieren");
    try { await navigator.clipboard.writeText(abo.links.ics); setMeldungFehler(false); setAdresseZeigen(false); setMeldung("Kopiert. In Outlook: Kalender hinzufügen → Aus dem Internet → Adresse einfügen."); melden("Link kopiert."); }
    catch {
      setMeldungFehler(true); setAdresseZeigen(true);
      setMeldung("Kopieren ging nicht — die Adresse steht im Feld darunter: markieren und kopieren.");
      melden("Kopieren ging nicht — die Adresse steht zum Markieren im Feld.", "fehler");
      window.setTimeout(() => { adresseRef.current?.focus({ preventScroll: true }); adresseRef.current?.select(); }, 40);
    }
  };
  const aendern = async (aktion: "erneuern" | "beenden") => {
    setBusy(true); setMeldung(null); setMeldungOrt("aendern"); setAdresseZeigen(false);
    const r = await api(`/agent/kalender-abo/${aktion}${zusatz}`, { method: "POST" }).catch(() => ({ ok: false, json: null }));
    setBusy(false); setFrage(null);
    if (!r.ok) { const text = r.json?.error || "Das hat nicht geklappt — bitte noch einmal."; setMeldungFehler(true); setMeldung(text); melden(text, "fehler"); return; }
    setMeldungFehler(false);
    // Gegenprüfung E-263: Der tote Link liefert einen LEEREN Kalender — die App leert sich, das Abo selbst bleibt stehen.
    if (aktion === "beenden") { setAbo(null); setBeendet(true); setMeldung("Abo beendet. Dein FIAON-Kalender wird beim nächsten Abruf leer — danach kannst du ihn in der Kalender-App löschen."); melden("Abo beendet."); }
    else { setAbo(r.json.abo ?? null); setMeldung("Neuer Link erzeugt — der alte gilt nicht mehr. Richte das Abo mit einem der Knöpfe oben einmal neu ein und lösch das alte, leere Abo in der Kalender-App."); melden("Neuer Link erzeugt — der alte gilt nicht mehr."); }
  };
  /** „Neues Abo einrichten“ nach dem Beenden: die alte Meldung „Abo beendet“ geht weg (vorher blieb sie stehen). */
  const neuEinrichten = () => { setMeldung(null); setMeldungFehler(false); nachNeu.current = true; laden(); };
  const rueckmeldung = meldung ? (meldungFehler ? <FehlerText text={meldung} /> : <Gut text={meldung} />) : null;

  return (
    <div className="r-kalender-formular r-kalender-abo" ref={wurzelRef}>
      <div className="on-segment r-kalender-segment" role="group" aria-label="Welche Termine">
        <button type="button" aria-pressed={umfang === "eigene"} onClick={() => onUmfang("eigene")}>Meine Termine</button>
        <button type="button" aria-pressed={umfang === "team"} onClick={() => onUmfang("team")}>Termine des Teams</button>
      </div>
      <p className="r-kalender-form-hinweis">{umfang === "team"
        ? "Ein eigener Kalender „FIAON · Termine des Teams“ mit den Terminen aller Kollegen — deine eigenen stehen in „FIAON · meine Termine“. Hält sich selbst aktuell, nichts doppelt."
        : "Einmal abonnieren — neue Termine kommen von selbst, verschobene ändern sich, abgesagte verschwinden. Nichts doppelt."}</p>

      {laedt && <div className="on-skelett" aria-busy="true" aria-label="Lädt das Abo" />}
      {fehler && <div className="r-kalender-fehler-zeile"><FehlerText text={fehler} /><button type="button" className="on-leise-knopf klein" onClick={laden}>Nochmal</button></div>}
      {!laedt && !fehler && ansicht && <p className="on-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" />In der Ansicht gibt es keinen Link — er ist persönlich, und wer ihn hat, sieht die Termine.</p>}
      {!laedt && !fehler && !ansicht && !eingerichtet && <p className="on-hinweis"><i className="on-punkt-farbe warn" aria-hidden="true" />Das Kalender-Abo ist auf dem Server noch nicht eingerichtet. Die Knöpfe in den Termin-Mails funktionieren trotzdem.</p>}
      {!laedt && !fehler && beendet && (
        <div className="r-kalender-abo-zustand beendet"><span>Kein Abo aktiv.</span> <button type="button" className="on-leise-knopf klein" data-abo-knopf="neu" onClick={() => neuEinrichten()}>Neues Abo einrichten</button></div>
      )}

      {!laedt && !fehler && abo && (
        <>
          <p className={`r-kalender-abo-zustand${abo.aktiv ? " aktiv" : ""}`} data-zustand={abo.aktiv ? "aktiv" : abo.zuletztAbgerufenAm ? "still" : "neu"}>
            <i className={`on-punkt-farbe ${abo.aktiv ? "gruen" : abo.zuletztAbgerufenAm ? "warn" : "still"}`} aria-hidden="true" /><span>{kalenderZustandSatz(abo)}</span>
          </p>
          <div className="r-kalender-abo-wege">
            <a className="on-knopf" href={abo.links.webcal}>iPhone / Mac — abonnieren</a>
            <a className="on-leise-knopf" href={abo.links.google} target="_blank" rel="noreferrer noopener">Google Kalender</a>
            <button type="button" className="on-leise-knopf" onClick={() => void kopieren()}>Link kopieren</button>
          </div>
          {meldungOrt === "kopieren" && rueckmeldung}
          {meldungOrt === "kopieren" && adresseZeigen && (
            <label className="on-feld r-kalender-abo-adresse">
              <span>Abo-Adresse (markieren und kopieren)</span>
              <input ref={adresseRef} readOnly className="on-eingabe" value={abo.links.ics} onFocus={(e) => e.currentTarget.select()} aria-label="Abo-Adresse zum Kopieren" />
            </label>
          )}
          <ul className="r-kalender-abo-hinweise">
            <li>{KALENDER_TEXT.tempo}</li>
            <li>{KALENDER_TEXT.nichtDoppelt}</li>
            <li>{KALENDER_TEXT.googleHandy} {KALENDER_TEXT.googleWecker}</li>
            <li>{KALENDER_TEXT.apple}</li>
            <li>{KALENDER_TEXT.ohne}</li>
          </ul>
          {frage ? (
            <div className="r-kalender-form" role="group" data-abo-frage aria-label={frage === "erneuern" ? "Neuen Link bestätigen" : "Abo beenden bestätigen"}>
              <h3>{frage === "erneuern" ? "Neuen Link erzeugen?" : "Abo beenden?"}</h3>
              <p className="r-kalender-form-hinweis">{frage === "erneuern" ? KALENDER_TEXT.neuFrage : KALENDER_TEXT.endeFrage}</p>
              <div className="r-kalender-form-reihe">
                <button type="button" className="on-knopf" disabled={busy} onClick={() => void aendern(frage)}>{busy ? "Einen Moment …" : frage === "erneuern" ? "Ja, neuen Link erzeugen" : "Ja, Abo beenden"}</button>
                <button type="button" className="on-leise-knopf" data-abo-nein onClick={() => setFrage(null)}>Abbrechen</button>
              </div>
            </div>
          ) : (
            <div className="r-kalender-abo-leise">
              <small>{KALENDER_TEXT.persoenlich}</small>
              <button type="button" className="on-leise-knopf klein" data-abo-knopf="erneuern" onClick={() => setFrage("erneuern")}>Neuen Link erzeugen</button>
              <button type="button" className="on-leise-knopf klein" data-abo-knopf="beenden" onClick={() => setFrage("beenden")}>Abo beenden</button>
            </div>
          )}
        </>
      )}
      {meldungOrt === "aendern" && rueckmeldung}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════
// WAS KAM BEI DEM TERMIN HERAUS? (Justin, 25.08.2026: „wo verschwindet der Kunde dann hin?")
//
// Diese Maske stellt dieselbe Frage wie das Softphone nach dem Auflegen und benutzt DIESELBE geprüfte Entscheidung
// (shared/fiaon-anruf-nachbereitung.ts, 228 Fälle im Prüfstand). Zwei Türen, eine Wahrheit.
// E-567: steht IN der Akte (vorher ein Fenster über dem Fenster). Weg antippen = gewählt; braucht er ein Datum oder eine
// Notiz, steht das Feld direkt darunter — EIN Knopf „Speichern“ statt zweimal denselben Weg tippen. Ein leeres Datum
// oder eine zu kurze Notiz steht jetzt als Fehler am Feld (vorher: leeres Datum ging an den Server, kurze Notiz tat still nichts).
// ═══════════════════════════════════════════════════════════════════════════
function TerminAbschluss({ a, busy, fehler, fehlerHier, onZu, onBuchen }: {
  a: Termin; busy: boolean; fehler: string | null; fehlerHier: React.ReactNode; onZu: () => void;
  onBuchen: (art: string, zusatz: Record<string, unknown>) => Promise<boolean>;
}) {
  const [urteil, setUrteil] = useState<"gut" | "nicht_erreicht" | "schlecht" | null>("gut");
  const [lage, setLage] = useState<NachEingang | null>(null);
  const [lageFehler, setLageFehler] = useState(false);
  const [versuch, setVersuch] = useState(0);
  const [vorname, setVorname] = useState("");
  const [weg, setWeg] = useState<NachWeg | null>(null);
  const [datum, setDatum] = useState("");
  const [notiz, setNotiz] = useState("");
  const [eigenerFehler, setEigenerFehler] = useState<{ text: string; feld: "weg" | "datum" | "notiz" } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Die Lage kommt vom Server — dieselbe Antwort wie die Akte. Ein Termin, bei dem der Mitarbeiter währenddessen etwas
  // eingetragen hat, ist damit richtig erfasst, statt aus dem Kalenderstand geraten.
  // E-567: Schlägt das Laden fehl, steht es da — mit „Nochmal“ (vorher stand „Lade den Stand …“ für immer).
  useEffect(() => {
    let an = true;
    if (!a.person_id) return;
    setLageFehler(false);
    api(`/agent/crm/kunden/${a.person_id}`).then((r) => {
      if (!an) return;
      if (!r.ok || !r.json?.kunde) { setLageFehler(true); return; }
      const k = r.json.kunde;
      setVorname(String(k.name || "").trim().split(/\s+/)[0] || "");
      setLage({
        lage: (r.json.situation?.art ?? "alles_gut") as NachLage,
        hatMandat: !!k.mandatSeit,
        // Der Termin, den wir gerade abschließen, zählt NICHT als „hat einen Termin" — sonst fiele „neuen Termin vereinbart" aus der Auswahl.
        hatTermin: !!(k.terminAm && new Date(k.terminAm).getTime() !== new Date(a.scheduled_at ?? 0).getTime()),
        hatZusage: !!k.zusagedatum,
        ohneKunde: false,
        mitRate: false,
      });
    }).catch(() => { if (an) setLageFehler(true); });
    return () => { an = false; };
  }, [a.person_id, versuch]); // eslint-disable-line react-hooks/exhaustive-deps

  const wege = lage && urteil ? nachbereitungsWege(lage, urteil) : [];
  // E-567 Fix-Runde 1: Das Datum passt zur Art des Felds — „Rückruf“ braucht Datum UND Uhrzeit, „Zahlt am …“ nur ein Datum.
  // Vorher blieb beim Wechsel ein Datum ohne Uhrzeit stehen (Feld leer, Wert noch da), „Datum fehlt“ griff nicht, und der
  // Server setzte still 10:00 Uhr.
  const datumPasst = (wert: string, braucht: NachWeg["braucht"]) =>
    braucht === "termin" ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(wert) : braucht === "zusage" ? /^\d{4}-\d{2}-\d{2}$/.test(wert) : true;
  const waehleWeg = (w: NachWeg) => {
    setWeg(w); setEigenerFehler(null);
    const passt = !!datum && datumPasst(datum, w.braucht);
    if (w.braucht && datum && !passt) setDatum("");
    if (w.braucht && !passt) window.setTimeout(() => formRef.current?.querySelector<HTMLElement>("[data-datum]")?.focus({ preventScroll: false }), 40);
  };
  const speichernWeg = () => {
    const w = weg;
    if (!w) { setEigenerFehler({ text: "Bitte zuerst antippen, was herauskam.", feld: "weg" }); zeigeFehler(formRef.current); return; }
    if (w.braucht && (!datum || !datumPasst(datum, w.braucht))) { setEigenerFehler({ text: w.braucht === "termin" ? "Bitte Datum und Uhrzeit für den Rückruf wählen." : "Bitte das zugesagte Zahlungsdatum wählen.", feld: "datum" }); zeigeFehler(formRef.current); return; }
    if (w.notizPflicht && notiz.trim().length < 10) { setEigenerFehler({ text: "Bitte kurz notieren, was besprochen wurde (mindestens 10 Zeichen).", feld: "notiz" }); zeigeFehler(formRef.current); return; }
    setEigenerFehler(null);
    const zusatz: Record<string, unknown> = {};
    if (w.braucht === "zusage") zusatz.zusageDatum = datum;
    if (w.braucht === "termin") { zusatz.terminDatum = datum.slice(0, 10); zusatz.terminZeit = datum.slice(11, 16); }
    if (notiz.trim()) zusatz.notiz = notiz.trim();
    void onBuchen(w.art, zusatz);
  };

  return (
    <div className="r-kalender-form r-kalender-abschluss" ref={formRef}>
      <h3>Termin abschließen — was kam heraus?</h3>
      {lage && <p className="r-kalender-form-hinweis">{nachLageSatz(lage, vorname)}</p>}
      {!lage && !lageFehler && <div className="on-skelett" aria-busy="true" aria-label="Lade den Stand des Kunden" />}
      {!lage && lageFehler && (
        <div className="r-kalender-fehler-zeile">
          <FehlerText text="Der Stand des Kunden ließ sich nicht laden." />
          <button type="button" className="on-leise-knopf klein" onClick={() => setVersuch((v) => v + 1)}>Nochmal</button>
        </div>
      )}

      {lage && (
        <>
          <div className="on-wahl" role="group" aria-label="Wie lief es?">
            {([["gut", "Gut gelaufen"], ["nicht_erreicht", "Nicht erschienen"], ["schlecht", "Kein Interesse"]] as const).map(([k, t]) => (
              <button key={k} type="button" aria-pressed={urteil === k} onClick={() => { setUrteil(k); setWeg(null); setEigenerFehler(null); }}>{t}</button>
            ))}
          </div>

          <div className="r-kalender-wege" role="radiogroup" aria-label="Was kam heraus?" aria-invalid={eigenerFehler?.feld === "weg" || undefined} tabIndex={-1}>
            {wege.map((w) => (
              <button key={w.art + w.label} type="button" role="radio" aria-checked={weg?.art === w.art && weg?.label === w.label} disabled={busy}
                      className="r-kalender-weg" data-ton={w.ton ?? "still"} onClick={() => waehleWeg(w)}>
                <b>{w.label}</b>{w.hinweis && <small>{w.hinweis}</small>}
              </button>
            ))}
          </div>

          {weg?.braucht && (
            <label className="on-feld">
              <span>{weg.braucht === "termin" ? "Neuer Rückruf — Datum und Uhrzeit" : "Zugesagtes Zahlungsdatum"}</span>
              <input data-datum type={weg.braucht === "termin" ? "datetime-local" : "date"} value={datum}
                     onChange={(e) => { setDatum(e.target.value); if (eigenerFehler?.feld === "datum") setEigenerFehler(null); }} className="on-eingabe"
                     aria-invalid={eigenerFehler?.feld === "datum"} aria-label={weg.braucht === "termin" ? "Neuer Rückruf" : "Zugesagtes Zahlungsdatum"} />
            </label>
          )}
          <label className="on-feld">
            <span>{weg?.notizPflicht ? "Notiz (Pflicht, mindestens 10 Zeichen)" : "Notiz (freiwillig)"}</span>
            <textarea value={notiz} onChange={(e) => { setNotiz(e.target.value); if (eigenerFehler?.feld === "notiz") setEigenerFehler(null); }} rows={3}
                      placeholder="Was wurde besprochen oder vereinbart?" className="on-eingabe"
                      aria-invalid={eigenerFehler?.feld === "notiz"} aria-label="Notiz zum Ergebnis" />
          </label>

          {eigenerFehler && <FehlerText text={eigenerFehler.text} />}
          {!eigenerFehler && fehler && fehlerHier}
          <div className="r-kalender-form-reihe">
            <button type="button" className="on-knopf" disabled={busy} onClick={speichernWeg}>{busy ? "Speichert …" : weg ? `Speichern: ${weg.label}` : "Speichern"}</button>
            <button type="button" className="on-leise-knopf" disabled={busy} onClick={onZu}>Abbrechen</button>
          </div>

          {/* E-283: Beim Limit-Gespräch entscheidet das Ergebnis, ob es zählt — „ohne Ergebnis“ gibt es dort nicht. */}
          {tIstLimit(a) ? (
            <p className="r-kalender-klein">
              Ein Limit-Gespräch zählt nur, wenn es geführt wurde. Kam es nicht zustande, „Nicht erschienen“
              wählen: Der Kunde bekommt den Link in seinen Bereich und bucht neu.
            </p>
          ) : (
            <div className="r-kalender-ohne">
              <button type="button" className="on-text-knopf" disabled={busy}
                      onClick={() => void onBuchen("notiz", { notiz: notiz.trim() || "Termin ohne festgehaltenes Ergebnis abgeschlossen." })}>
                Ohne Ergebnis schließen
              </button>
              <p className="r-kalender-klein">
                Ein Termin ohne Ergebnis ist für den nächsten Anruf ein verlorenes Gespräch — der Mensch erzählt dann alles noch einmal.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
