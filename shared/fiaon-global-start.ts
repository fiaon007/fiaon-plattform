// ═══════════════════════════════════════════════════════════════════════════
// E-561 (09.12.2026): DIE GLOBAL-STARTANSICHT IM OFFICE — DIE REINEN REGELN
//
// Justin, 09.12.2026: „Aktuell ist jedes Mitarbeiter-Dashboard super unübersichtlich und eigentlich noch komplett
// auf den Privatkunden gebaut – baue das um, sodass jeder arbeiten kann, 100 % das, was er braucht … die alte
// Ansicht sollen sie irgendwie wechseln können.“
//
// VORHER: /agent/start zeigte jedem dieselbe Tagesliste aus der Privatkunden-Zeit (Pipeline, Raten, Zusagen,
// Konto & Karte). Die Global-Arbeit lag verteilt in drei Räumen (Firmen, Global, Back Office) und in den Aufgaben.
// NACHHER: Wer eine Rolle in FIAON Global hat, sieht nach dem Login EINE Liste in der Reihenfolge seines Tages —
// jede Zeile mit dem nächsten Klick. Drei Ansichten:
//   vertrieb    Leads anrufen, Erstgespräche buchen            (wer neue Global-Aufträge führt)
//   gespraeche  Erstgespräche führen, Angebote schließen       (wer die Gespräche führt)
//   backoffice  Gründungen bestellen, Stationen pflegen        (wer im Back Office steht)
//
// WER WELCHE ANSICHT BEKOMMT, steht nie im Code (das Repo ist öffentlich) — es hängt an den Einstellungen im
// Chefbüro (Rückholung › FIAON Global): „Zuständige Person“, „Gespräche führt (Business-Leads)“, „Vertretung“,
// „Back Office“. Die Leitung darf alle drei ansehen.
//
// Die alte Ansicht bleibt, wie sie war: Ein Schalter („Neue Ansicht“ / „Alte Ansicht“) wechselt hin und zurück,
// die Wahl hängt am Konto (Merker START_ALT_FLAG in fiaon_agent_flags), nicht am Gerät.
//
// Diese Datei ist REIN: keine Datenbank, kein Netz, „jetzt“ kommt als Parameter. Geprüft von
// scripts/pruef-e561-startansicht.ts. Texte intern: du-Form, ganz einfache Sätze, jedes Fachwort erklärt.
// ═══════════════════════════════════════════════════════════════════════════

import type { AnrufKarte } from "./fiaon-anrufliste";
import { istRuhig, pruefungLaeuftSatz, type LaufendePruefung, type RufWunsch } from "./fiaon-lead-ohne-anruf";
export const START_ANSICHTEN = ["vertrieb", "gespraeche", "backoffice"] as const;
export type StartAnsicht = (typeof START_ANSICHTEN)[number];
export const START_ANSICHT_NAME: Readonly<Record<StartAnsicht, string>> = {
  vertrieb: "Vertrieb", gespraeche: "Gespräche", backoffice: "Back Office",
};
export function startAnsichtLesen(roh: unknown): StartAnsicht | null {
  const s = String(roh ?? "").trim();
  return (START_ANSICHTEN as readonly string[]).includes(s) ? (s as StartAnsicht) : null;
}

/**
 * Die Wahl „Alte Ansicht“ je Konto: ein Merker in fiaon_agent_flags (agent_id, flag, wert) — derselben allgemeinen Tabelle,
 * in der das Office schon die gesehenen Rundgänge je Konto hält. wert „ja“ = alte Ansicht; kein Eintrag = neue Ansicht.
 */
export const START_ALT_FLAG = "office_ansicht_alt";

// ── WER SIEHT WAS ────────────────────────────────────────────────────────────
/** Die Rollen einer Person in FIAON Global — alle aus den Einstellungen bzw. der Rolle des Kontos gelesen. */
export interface StartRollen {
  /** Vertriebsleitung, Chef, Verwaltung — sieht alle drei Ansichten. */
  leitung: boolean;
  /** „Gespräche führt (Business-Leads)“ */
  gespraeche: boolean;
  /** „Vertretung für die Gespräche“ */
  vertretung: boolean;
  /** „Zuständige Person“ — bekommt die neuen Leads und Aufträge. */
  zustaendig: boolean;
  /** steht in „Back Office“ */
  backoffice: boolean;
}

/**
 * Welche Ansichten darf diese Person sehen, und welche ist ihre? Ohne Rolle in FIAON Global: keine — dann bleibt
 * die bisherige Startseite, ohne Schalter.
 * Die eigene Ansicht folgt der Arbeit mit der festesten Uhrzeit: Gespräche (Termine) vor Back Office vor Vertrieb.
 */
export function startAnsichten(r: StartRollen): { ansichten: StartAnsicht[]; vorgabe: StartAnsicht | null } {
  const darf: Record<StartAnsicht, boolean> = {
    vertrieb: r.leitung || r.zustaendig,
    gespraeche: r.leitung || r.gespraeche || r.vertretung,
    backoffice: r.leitung || r.backoffice,
  };
  const ansichten = START_ANSICHTEN.filter((a) => darf[a]);
  const vorgabe: StartAnsicht | null = r.gespraeche ? "gespraeche"
    : r.backoffice ? "backoffice"
    : r.zustaendig ? "vertrieb"
    : r.vertretung ? "gespraeche"
    : r.leitung ? "vertrieb"
    : null;
  return { ansichten, vorgabe: vorgabe && darf[vorgabe] ? vorgabe : (ansichten[0] ?? null) };
}

/**
 * Die Räume der Office-Leiste in der NEUEN Ansicht (href wie in OfficeShell.RAEUME). Alles andere — Pipeline,
 * Onboarding, Bestand, Collections, Tagesbericht, Tickets, Tools, Copilot, Earnings — gehört zum Privatkunden-Geschäft
 * und steht nur in der alten Ansicht in der Leiste. Gelöscht ist nichts: Jede Adresse geht weiter auf.
 */
export const START_RAEUME_ALLE: readonly string[] = [
  "/agent/start", "/agent/aufgaben", "/agent/flur", "/agent/updates", "/agent/academy", "/agent/wallet", "/agent/more",
  // Diese zeigt die Leiste ohnehin nur mit Zugriff (Server-Probe) bzw. Rolle:
  "/agent/global", "/agent/backoffice", "/agent/vertrieb",
];
/** Dazu für alle, die Leads anrufen oder Gespräche führen. Das Back Office braucht sie nicht. */
export const START_RAEUME_VERTRIEB: readonly string[] = ["/agent/firmen", "/agent/kalender", "/agent/whatsapp", "/agent/arbeitszeiten"];

export function startRaumSichtbar(href: string, ansichten: ReadonlyArray<StartAnsicht>): boolean {
  if (START_RAEUME_ALLE.includes(href)) return true;
  return START_RAEUME_VERTRIEB.includes(href) && (ansichten.includes("vertrieb") || ansichten.includes("gespraeche"));
}

/**
 * Das Fenster „Deine Verfügbarkeit fehlt noch“ (alle 5 Minuten) stammt aus der Privatkunden-Verteilung („ohne Wochenplan
 * keine Kunden“). Gemessen am 09.12.2026: Mehrere Global-Konten haben keinen Wochenplan — sie bekamen das Fenster
 * den ganzen Tag. Wer eine Rolle bei FIAON Global hat, sieht es nur noch, wenn die Gespräche seine Hauptaufgabe sind: In
 * seinen Wochenplan bucht das Team die Erstgespräche. Das gilt in der neuen UND in der alten Ansicht — sonst läge das
 * Fenster nach dem Umschalten über dem Schalter zurück. Konten ohne Global-Rolle: unverändert.
 */
export function startArbeitszeitenPflicht(vorgabe: StartAnsicht | null): boolean {
  return vorgabe === "gespraeche";
}

// ── ZEIT (Berlin, ohne die Uhr des Geräts) ───────────────────────────────────
function teile(d: Date): Record<string, string> {
  const t: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(d)) t[p.type] = p.value;
  return t;
}
/** Der Berliner Kalendertag eines Zeitpunkts (JJJJ-MM-TT). */
export function startBerlinTag(d: Date | string): string {
  const x = d instanceof Date ? d : new Date(String(d));
  if (Number.isNaN(x.getTime())) return "";
  const t = teile(x);
  return `${t.year}-${t.month}-${t.day}`;
}
/** „14:05“ in Berliner Zeit. */
export function startUhr(d: Date | string): string {
  const x = d instanceof Date ? d : new Date(String(d));
  if (Number.isNaN(x.getTime())) return "";
  const t = teile(x);
  return `${t.hour}:${t.minute}`;
}
/** JJJJ-MM-TT plus n Tage (auf UTC-Mittag gerechnet — kein Sommerzeit-Sprung). */
export function startTagPlus(tag: string, n: number): string {
  const d = new Date(`${tag}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return tag;
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Ganze Tage zwischen zwei Kalendertagen (bis − von). */
export function startTageZwischen(von: string, bis: string): number {
  const a = Date.parse(`${von}T12:00:00Z`), b = Date.parse(`${bis}T12:00:00Z`);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 86_400_000) : 0;
}
const WOCHENTAG = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
/** „heute“, „morgen“, „gestern“, sonst „Mo., 14.12.“ — relativ zum Berliner Heute. */
export function startTagWort(tag: string, heute: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) return "";
  const n = startTageZwischen(heute, tag);
  if (n === 0) return "heute";
  if (n === 1) return "morgen";
  if (n === -1) return "gestern";
  const d = new Date(`${tag}T12:00:00Z`);
  return `${WOCHENTAG[d.getUTCDay()]}, ${tag.slice(8, 10)}.${tag.slice(5, 7)}.`;
}
/** „14.12.“ */
export function startTagKurz(tag: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(tag) ? `${tag.slice(8, 10)}.${tag.slice(5, 7)}.` : "";
}
/** „heute, 14:05“ / „Mo., 07.12., 14:05“ aus einem Zeitpunkt. */
export function startZeitWort(d: Date | string, heute: string): string {
  const tag = startBerlinTag(d);
  return tag ? `${startTagWort(tag, heute)}, ${startUhr(d)}` : "";
}

const kurz = (roh: unknown, max: number): string => {
  const s = String(roh ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};
const mehrzahl = (n: number, eins: string, viele: string): string => `${n} ${n === 1 ? eins : viele}`;

// ── DIE ZEILE UND DER BLOCK (was die Seite zeigt) ────────────────────────────
export type StartTon = "rot" | "warn" | "gut" | "blau" | "still";
export interface StartKnopf { text: string; ziel: string; neuesFenster?: boolean }
export type StartAktion =
  | { art: "termin_ergebnis"; terminId: number }
  | { art: "angebot_kontakt"; angebotId: number; mitKarte: boolean };

/** Die Lead-Mappe zu einem Gespräch — was die Gesprächsperson vorher lesen soll. */
export interface StartMappe {
  temperatur: string | null;
  antworten: { frage: string; antwort: string }[];
  erzaehlt: string | null;
  einschaetzung: string | null;
  eingetragenVon: string | null;
  nachricht: string | null;
  wunschzeit: string | null;
  check: string | null;
  firma: string | null;
  kurzbild: string | null;
  punkte: string[];
  auffaellig: string[];
  hinweis: string | null;
}

export interface StartZeile {
  id: string;
  /** Links: Uhrzeit, Tag oder ein kurzes Wort („neu“, „3×“). */
  marke: string | null;
  markeTon: StartTon;
  /** Wer. */
  titel: string;
  /** Warum diese Zeile heute hier steht — ein Satz. */
  text: string;
  /** Eine leise zweite Zeile (Rahmen aus dem Formular, Landes-Hinweis …). */
  zusatz: string | null;
  /** Ein Warnsatz in der Zeile (Österreich, Englisch, „noch nichts bestellen“). */
  achtung: string | null;
  telefon: string | null;
  /** Der EINE nächste Klick. */
  knopf: StartKnopf | null;
  zweit: StartKnopf | null;
  aktion: StartAktion | null;
  mappe: StartMappe | null;
  /** Unterpunkte (Back Office: die Stationen eines Auftrags, eigene Aufgaben). */
  punkte: { text: string; ton: StartTon }[];
  /** E-670: eine Zeile der Anrufliste — die Akte zeigt dann den Ablauf Lesen → Anrufen → Senden → Eintragen. */
  anruf?: AnrufKarte;
}

export interface StartBlock {
  key: string;
  titel: string;
  /** Ein Satz: was hier zu tun ist. */
  hinweis: string;
  /** „jetzt“ = zuerst erledigen (heller Rand), „info“ = nur lesen. */
  ton: "jetzt" | "normal" | "info";
  zeilen: StartZeile[];
  /** Mehr, als die Liste zeigt — mit dem Weg dorthin. */
  mehr: { text: string; ziel: string } | null;
  /** Der Satz, wenn der Block leer ist. */
  leer: string;
  /** Wie viele es insgesamt sind (auch die nicht gezeigten). */
  anzahl: number;
}

export const zeileLeer = (id: string): StartZeile => ({
  id, marke: null, markeTon: "still", titel: "", text: "", zusatz: null, achtung: null, telefon: null,
  knopf: null, zweit: null, aktion: null, mappe: null, punkte: [],
});

/** Nur Wege im Office (/agent/…) und die Team-PDFs — eine Aufgabe trägt sonst fremden Text als Link. */
export function startZielSicher(roh: unknown): string | null {
  const l = String(roh ?? "").trim();
  if (/^\/agent\/[A-Za-z0-9/_?=&%.#-]*$/.test(l)) return l;
  if (START_TEAM_PDF.test(l)) return l;
  return null;
}
/** Der Link eines Team-PDFs an einer Aufgabe (E-553) — nur der Empfänger öffnet es. */
export const START_TEAM_PDF = /^\/api\/fiaon\/agent\/team-datei\/[1-9][0-9]{0,9}$/;

/** Eine Nummer als tel:-Link (nur Ziffern und führendes +) — null, wenn sie nicht nach Nummer aussieht. */
export function startTelLink(roh: unknown): string | null {
  const s = String(roh ?? "").trim();
  const d = s.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  return d.replace(/\D/g, "").length >= 6 ? `tel:${d}` : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// VERTRIEB — WO STEHT EIN LEAD?
//
// Dieselbe Einteilung wie die Gesamtübersicht Vertrieb vom 08.12.2026 (von Hand gerechnet) — jetzt live, bei jedem
// Öffnen. Eine Karte (Raum Firmen) steht in GENAU EINEM Block; der Block sagt, was als Nächstes dran ist.
// ═══════════════════════════════════════════════════════════════════════════
/** Nach so vielen Versuchen ohne ein einziges Erreichen ruht der Lead (Vertriebsplan 08.12.: „höchstens 7 Versuche“). */
export const LEAD_VERSUCHE_HOECHSTENS = 7;
/** So lange nach dem Beginn gilt ein gebuchtes Gespräch noch als „läuft“ — danach fehlt das Ergebnis. */
export const GESPRAECH_LAEUFT_MIN = 45;

export type LeadBlock =
  | "wartet"          // hat geschrieben, niemand hat geantwortet
  | "rueckruf"        // vereinbarter Rückruf ist heute oder vorbei — oder er bittet um einen Anruf (E-692)
  | "pruefung"        // E-692: seine Prüfung läuft per E-Mail und WhatsApp → kein Anruf nötig
  | "neu"             // nie angerufen
  | "geplatzt"        // Termin fand nicht statt → neu vereinbaren
  | "nachfassen"      // angerufen, nicht erreicht (oder Interesse ohne Termin)
  | "spaeter"         // Wiedervorlage liegt in der Zukunft
  | "ruhen"           // 7 und mehr Versuche, nie erreicht
  | "nicht_anrufen"   // er möchte es schriftlich / Justin ruft selbst an / schriftlich abgesagt
  | "termin_steht"    // Gespräch gebucht, liegt vor uns
  | "ergebnis_fehlt"  // Gespräch war, Ergebnis fehlt
  | "ohne_angebot"    // Gespräch geführt, noch kein Angebot
  | "angebot"         // hat ein Angebot → liegt bei der Gesprächsperson
  | "kunde"           // hat einen Auftrag
  | "aus";            // kein Interesse, Nummer falsch

export interface LeadLage {
  firmaId: number;
  /** Stand der Karte im Raum Firmen (neu, in_arbeit, wiedervorlage, termin, …). */
  status: string;
  /** Eingetragene Anrufe an der Karte (der letzten 60 Tage). */
  anrufe: number;
  /** Mindestens einmal „erreicht“. */
  erreicht: boolean;
  letzterAnruf: { ergebnis: string; am: string } | null;
  /** JJJJ-MM-TT */
  wiedervorlage: string | null;
  /** ISO — ein eingetragener Rückruf mit Uhrzeit. */
  rueckrufUm: string | null;
  /** E-611: Der Rückruf gehört einer bestimmten Person (Justins Anrufseite) — ihr Vorname; leer = der zuständigen Person wie bisher. */
  rueckrufVon?: string | null;
  /** Die letzte Nachricht VOM Lead (WhatsApp oder Mail). */
  nachricht: { am: string; kanal: "whatsapp" | "mail"; text: string | null } | null;
  /** Unsere letzte Regung danach: Anruf, eigene Nachricht, Termin eingetragen (ISO). */
  reaktionAm: string | null;
  /** Der maßgebliche Termin: ein gebuchter zuerst, sonst der jüngste. */
  termin: { id: number; beginn: string; status: string; bei: string | null } | null;
  hatAngebot: boolean;
  /**
   * E-599 (18.12.2026): Der Lead hat seine automatisch angelegte Prüfungsseite (Selbst-Prüfung), aber noch nicht gestartet — er
   * bleibt in der Anrufliste (Hilfe-Anruf), die Zeile sagt es dazu. Gestartet zählt sie wie jedes Angebot (hatAngebot).
   */
  pruefungsseite?: boolean;
  /** E-692: Seine eigene Prüfungsseite ist abgelaufen, ohne dass er sie gestartet hat. Kein Angebot, das ablief: Er steht wieder in der Liste. */
  pruefungVorbei?: boolean;
  /**
   * E-692 (31.12.2026): Seine Prüfung läuft, E-Mail und WhatsApp erinnern ihn (pruefungenLesen, server/lib/fiaon-lead-ohne-anruf.ts). `hilfe` =
   * zu ihm wartet eine Aufgabe, dann bleibt er in der Arbeit. Leer = keine laufende Prüfung (oder der Schalter lead_anruf_neu_an ist an).
   */
  pruefung?: Pick<LaufendePruefung, "bis" | "vorbereitung" | "hilfe"> | null;
  /** E-692: Er hat ausdrücklich um einen Anruf gebeten, und seither hat sich niemand gemeldet. */
  rufWunsch?: RufWunsch | null;
  hatAuftrag: boolean;
  /** Der gewählte Gesprächsweg (Mara auf WhatsApp): mail = „bitte schriftlich“. */
  wunsch: "telefon" | "mail" | "whatsapp" | null;
  /** Schriftlich abgesagt (kein Interesse). */
  abgesagt: boolean;
  /** Justin hat „Ich rufe selbst an“ gedrückt. */
  selbst: boolean;
  /** ISO: wann er sich gemeldet hat. */
  eingangAm: string;
}

export interface LeadUrteil {
  block: LeadBlock;
  /** Der Satz in der Zeile. */
  grund: string;
  /** Links in der Zeile. */
  marke: string;
  markeTon: StartTon;
  /** Kleiner = weiter oben im Block. */
  rang: number;
}

const ANRUF_WORT: Readonly<Record<string, string>> = {
  erreicht_interesse: "erreicht, Interesse", erreicht_termin: "Termin vereinbart", erreicht_antrag: "macht den Antrag",
  erreicht_kein_interesse: "kein Interesse", nicht_erreicht: "nicht erreicht", mailbox: "Mailbox", nummer_falsch: "Nummer falsch",
  // E-611: gesprochen, aber noch ohne eingetragenes Ergebnis (nur das Protokoll der KI steht im Verlauf).
  protokoll: "Gespräch protokolliert",
};
const zeitZahl = (iso: string | null | undefined): number => {
  const t = iso ? new Date(iso).getTime() : NaN;
  return Number.isFinite(t) ? t : 0;
};

/**
 * Wo steht dieser Lead? `jetzt` = der Augenblick, `heute` = der Berliner Kalendertag dazu.
 * Die Reihenfolge der Prüfungen ist die Reihenfolge der Dringlichkeit — die erste, die passt, gewinnt.
 */
export function leadEinordnen(l: LeadLage, jetzt: Date, heute: string): LeadUrteil {
  const u = (block: LeadBlock, grund: string, marke: string, markeTon: StartTon, rang: number): LeadUrteil => ({ block, grund, marke, markeTon, rang });
  const n = Math.max(0, Math.floor(Number(l.anrufe) || 0));
  const versuche = n === 1 ? "1 Versuch" : `${n} Versuche`;
  const letzter = l.letzterAnruf ? `zuletzt ${ANRUF_WORT[l.letzterAnruf.ergebnis] ?? l.letzterAnruf.ergebnis} ${startTagWort(startBerlinTag(l.letzterAnruf.am), heute)}` : "";

  if (l.hatAuftrag) return u("kunde", "Hat einen Auftrag.", "Kunde", "gut", 0);
  if (["kein_interesse", "ungueltig", "antrag", "kunde"].includes(String(l.status))) return u("aus", "Abgeschlossen.", "–", "still", 0);
  if (l.abgesagt) return u("nicht_anrufen", "Hat schriftlich abgesagt – nicht anrufen.", "–", "still", 0);

  // Eine Nachricht ohne Antwort schlägt alles andere: Er wartet — egal, in welchem Schritt er steht.
  const nachrichtOffen = !!l.nachricht && zeitZahl(l.nachricht.am) > zeitZahl(l.reaktionAm);
  const t = l.termin;
  const terminZeit = t ? zeitZahl(t.beginn) : 0;
  const gebuchtVorUns = !!t && t.status === "gebucht" && terminZeit > jetzt.getTime() - GESPRAECH_LAEUFT_MIN * 60_000;

  // E-692: Läuft die Prüfung hinter diesem Angebot noch und wartet niemand auf uns, gehört er in die ruhige Gruppe (weiter unten).
  const ruhig = istRuhig(l.pruefung);
  if (l.hatAngebot && !l.rufWunsch && (!ruhig || nachrichtOffen)) {
    return u("angebot", nachrichtOffen ? `Hat ein Angebot – und hat geschrieben (${startZeitWort(l.nachricht!.am, heute)}).` : "Hat ein Angebot.", "Angebot", nachrichtOffen ? "rot" : "blau", nachrichtOffen ? 0 : 1);
  }
  if (nachrichtOffen && !gebuchtVorUns) {
    const wo = l.nachricht!.kanal === "whatsapp" ? "WhatsApp" : "E-Mail";
    const zitat = l.nachricht!.text ? `: „${kurz(l.nachricht!.text, 90)}“` : "";
    return u("wartet", `Hat geschrieben (${wo}, ${startZeitWort(l.nachricht!.am, heute)})${zitat}`, "wartet", "rot", -zeitZahl(l.nachricht!.am));
  }
  if (gebuchtVorUns) {
    const bei = t!.bei ? ` bei ${t!.bei}` : "";
    return u("termin_steht", `Gespräch ${startZeitWort(t!.beginn, heute)} Uhr${bei}.${nachrichtOffen ? " Er hat dazu geschrieben – bitte kurz antworten." : ""}`, startUhr(t!.beginn), nachrichtOffen ? "rot" : "gut", terminZeit);
  }
  if (t && t.status === "gebucht") {
    return u("ergebnis_fehlt", `Gespräch war ${startZeitWort(t.beginn, heute)} Uhr${t.bei ? ` bei ${t.bei}` : ""} – das Ergebnis fehlt.`, startTagKurz(startBerlinTag(t.beginn)), "rot", terminZeit);
  }
  // Ein eingetragener Rückruf, der heute oder schon vorbei ist.
  if (l.rueckrufUm && startBerlinTag(l.rueckrufUm) <= heute) {
    const tag = startBerlinTag(l.rueckrufUm);
    // E-611: Gehört der Rückruf jemand anderem (Justin von seiner Anrufseite), steht das dabei — sonst rufen zwei an.
    const wer = l.rueckrufVon ? ` ${l.rueckrufVon} ruft selbst an.` : "";
    return u("rueckruf", (tag === heute ? `Rückruf vereinbart: heute ${startUhr(l.rueckrufUm)} Uhr.` : `Rückruf war vereinbart: ${startZeitWort(l.rueckrufUm, heute)} Uhr.`) + wer,
      tag === heute ? startUhr(l.rueckrufUm) : "überfällig", tag === heute ? "warn" : "rot", zeitZahl(l.rueckrufUm));
  }
  // E-692: „Möchte telefonieren“ ist der Hilfe-Wunsch, für den es die Anrufe noch gibt — er steht oben, auch mit Wiedervorlage.
  if (l.rufWunsch) {
    return u("rueckruf", `Möchte angerufen werden (${startZeitWort(l.rufWunsch.am, heute)})${l.rufWunsch.zeit ? ` – am liebsten: ${kurz(l.rufWunsch.zeit, 60)}` : ""}.`, "anrufen", "rot", zeitZahl(l.rufWunsch.am));
  }
  // E-692 (31.12.2026), vorher → nachher: jeder neue Lead stand hier zum Anrufen → zuerst die Prüfung, ein Anruf nur bei Hilfe-Wunsch. Endet sie
  // ohne Abschluss, gelten wieder die Regeln darunter.
  if (ruhig) return u("pruefung", pruefungLaeuftSatz(l.pruefung!).replace(/\.?$/, "."), l.pruefung!.bis ? startTagKurz(l.pruefung!.bis) : "läuft", "gut", -zeitZahl(l.eingangAm));
  if (t && t.status === "erledigt") return u("ohne_angebot", `Gespräch geführt ${startTagWort(startBerlinTag(t.beginn), heute)} – noch kein Angebot.`, startTagKurz(startBerlinTag(t.beginn)), "blau", -terminZeit);

  const spaeter = !!l.wiedervorlage && l.wiedervorlage > heute;
  if (t && (t.status === "verpasst" || t.status === "abgesagt")) {
    if (spaeter) return u("spaeter", `Termin ${startTagKurz(startBerlinTag(t.beginn))} geplatzt – wieder dran ${startTagWort(l.wiedervorlage!, heute)}.`, startTagKurz(l.wiedervorlage!), "still", zeitZahl(`${l.wiedervorlage}T12:00:00Z`));
    const seither = l.letzterAnruf && zeitZahl(l.letzterAnruf.am) > terminZeit ? ` · seither ${letzter}` : "";
    return u("geplatzt", `${t.status === "abgesagt" ? "Gespräch abgesagt" : "Gespräch fand nicht statt"} (${startTagWort(startBerlinTag(t.beginn), heute)})${seither}`, startTagKurz(startBerlinTag(t.beginn)), "warn", -terminZeit);
  }
  if (l.wunsch === "mail" && !l.erreicht) return u("nicht_anrufen", "Möchte das Gespräch per E-Mail – Justin schreibt ihm.", "Mail", "still", 0);
  if (l.selbst && n === 0) return u("nicht_anrufen", "Justin ruft selbst an.", "Justin", "still", 0);
  if (n === 0) {
    const tag = startBerlinTag(l.eingangAm);
    const alter = tag ? startTageZwischen(tag, heute) : 0;
    return u("neu", `Gemeldet ${startZeitWort(l.eingangAm, heute)} Uhr – noch nie angerufen.${l.pruefungsseite ? " Seine Prüfungsseite liegt bereit (noch nicht gestartet)." : l.pruefungVorbei ? " Seine Prüfung ist abgelaufen (nicht gestartet)." : ""}`, alter <= 0 ? "neu" : alter === 1 ? "1 Tag" : `${alter} Tage`, alter >= 1 ? "rot" : "warn", -zeitZahl(l.eingangAm));
  }
  if (l.letzterAnruf?.ergebnis === "erreicht_interesse" && !spaeter) {
    return u("nachfassen", `Interesse am Telefon (${startTagWort(startBerlinTag(l.letzterAnruf.am), heute)}) – jetzt den Termin eintragen.`, "Termin?", "warn", -1e15);
  }
  if (spaeter) return u("spaeter", `Wieder dran ${startTagWort(l.wiedervorlage!, heute)} · ${versuche}${letzter ? ` · ${letzter}` : ""}`, startTagKurz(l.wiedervorlage!), "still", zeitZahl(`${l.wiedervorlage}T12:00:00Z`));
  if (!l.erreicht && n >= LEAD_VERSUCHE_HOECHSTENS) return u("ruhen", `${versuche}, nie erreicht – ruht.`, `${n}×`, "still", n);
  return u("nachfassen", `${versuche}${letzter ? ` · ${letzter}` : ""}${l.pruefungsseite ? " · Prüfungsseite liegt bereit" : l.pruefungVorbei ? " · Prüfung abgelaufen" : ""}`, `${n}×`, n >= LEAD_VERSUCHE_HOECHSTENS - 1 ? "warn" : "still", n * 1e13 + zeitZahl(l.letzterAnruf?.am));
}

/** Die Blöcke, die die Vertriebs-Ansicht als Arbeit zeigt — in der Reihenfolge des Tages. */
export const VERTRIEB_ARBEIT: readonly LeadBlock[] = ["wartet", "rueckruf", "neu", "geplatzt", "nachfassen"];

/**
 * Der Achtung-Hinweis einer Lead- oder Gesprächszeile: heute nur noch „Hat auf Englisch angefragt.“ (sonst null).
 * E-576 (17.12.2026, Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“), vorher → nachher: Vorher stand
 * bei Österreich (Land, Vorwahl +43/0043 oder Mail-Endung .at) „Österreich: nur den Termin vereinbaren – nichts zu Kapital, Konto
 * oder Karte sagen.“ (FMA, E-488) → nachher kein Länder-Hinweis mehr: Klienten aus Österreich wie aus Deutschland. Die Regel
 * „keine Kaltakquise nach Österreich“ braucht diese Zeile nicht — beide Aufrufer (server/lib/fiaon-global-start.ts: Lead-Zeile und
 * Gesprächszeile) zeigen nur Menschen, die sich selbst gemeldet haben oder einen Termin haben; die Karte im Raum Firmen trägt den
 * Kaltakquise-Hinweis selbst (KALTAKQUISE_AT_KARTE). Land, Telefon und Mail bleiben in der Schnittstelle, damit die Aufrufer
 * unverändert bleiben; gelesen werden sie nicht mehr.
 */
export function leadAchtung(ein: { land?: string | null; telefon?: string | null; email?: string | null; englisch?: boolean }): string | null {
  return ein.englisch ? "Hat auf Englisch angefragt." : null;
}

/** Die leise zweite Zeile eines Leads: was er im Formular gewählt hat. */
export function leadZusatz(antworten: ReadonlyArray<{ schluessel?: string | null; frage?: string | null; antwort?: string | null }>, wunschzeit?: string | null): string | null {
  const je = (k: string, f: RegExp) => antworten.find((a) => a.schluessel === k || f.test(String(a.frage ?? "")))?.antwort ?? null;
  const rahmen = je("kapitalrahmen_ziel", /Kapitalrahmen/i);
  const wann = je("wann_starten", /Wann m[öo]chten Sie starten/i);
  const t = [
    rahmen ? `Rahmen: ${kurz(rahmen, 40)}` : null,
    wann ? `Start: ${kurz(wann, 40)}` : null,
    wunschzeit ? `Erreichbar: ${kurz(wunschzeit, 40)}` : null,
  ].filter(Boolean);
  return t.length ? t.join(" · ") : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// GESPRÄCHE — ANGEBOTE IN DREI KÖRBEN
// ═══════════════════════════════════════════════════════════════════════════
export type AngebotKorb = "zahlung_offen" | "bei_justin" | "nachfassen" | "abgelaufen";
/**
 * In welchen Korb gehört ein Angebot (ohne Kooperationen)?
 *   zahlung_offen  angenommen, der Auftrag ist noch nicht bezahlt        → Anruf 2 („Bitte überweisen Sie die Gründungskosten“)
 *   bei_justin     unterschrieben bzw. zur Prüfung eingereicht           → Justin nimmt an; vorher NIE „Sie sind angenommen“ sagen
 *   nachfassen     offen und gültig                                       → anrufen, Ergebnis eintragen
 *   abgelaufen     offen, aber die Frist ist vorbei                       → verlängert Justin
 */
export function angebotKorb(a: { status: string; gueltigBis: string | null; auftragStatus?: string | null; zurPruefung?: boolean }, heute: string): AngebotKorb | null {
  const s = String(a.status);
  if (s === "angenommen") return a.auftragStatus === "offen" ? "zahlung_offen" : null;
  if (s === "eingereicht") return "bei_justin";
  if (s !== "offen") return null;
  if (a.zurPruefung) return "bei_justin";
  return a.gueltigBis && a.gueltigBis < heute ? "abgelaufen" : "nachfassen";
}

// ═══════════════════════════════════════════════════════════════════════════
// BACK OFFICE — DER NÄCHSTE SCHRITT IN GANZ EINFACHEN WORTEN
//
// Die Stationen heißen im Fahrplan wie im Kundenportal („Gesellschaft eingetragen“, „EIN der Gesellschaft“). Wer neu
// im Back Office ist, braucht den Satz dazu: Was tue ICH jetzt? Jedes Fachwort ist beim ersten Auftreten erklärt.
// ═══════════════════════════════════════════════════════════════════════════
export const BACKOFFICE_SCHRITT: Readonly<Record<string, { tun: string; nachhalten?: string; wartet: string }>> = {
  name: {
    tun: "Namen prüfen: Ist der Wunschname im Bundesstaat noch frei? Den Link findest du in der Akte.",
    wartet: "Name wird geprüft.",
  },
  articles: {
    tun: "Gründung beim US-Partner bestellen. Danach die Bestellnummer eintragen.",
    wartet: "Gründung ist bestellt – der US-Partner reicht sie ein.",
  },
  eingetragen: {
    tun: "Eintragung nachsehen: Hat der Bundesstaat die Firma eingetragen? Urkunde als PDF in die Akte legen.",
    nachhalten: "Eintragung dauert schon über 14 Tage – beim US-Partner nachsehen.",
    wartet: "Wartet auf den Bundesstaat (Eintragung, meist bis 14 Tage).",
  },
  agent: {
    tun: "Registered Agent eintragen (= die offizielle US-Zustelladresse der Firma).",
    wartet: "Registered Agent wird bestellt.",
  },
  adresse: {
    tun: "US-Adresse und US-Telefonnummer in die Akte eintragen. Ohne US-Nummer nichts bestellen.",
    wartet: "US-Adresse und Telefonnummer sind in Arbeit.",
  },
  ein: {
    tun: "EIN nachtragen (= US-Steuernummer der Firma): Brief als PDF in die Akte, Station auf erledigt.",
    nachhalten: "EIN dauert schon über 13 Wochen – beim US-Partner nachfragen lassen.",
    wartet: "Wartet auf die US-Steuerbehörde (EIN, 6 bis 13 Wochen).",
  },
  vorgesellschaft: {
    tun: "Frühere Firma löschen lassen (= Dissolution). Beim ersten Mal mit Justin.",
    wartet: "Löschung der früheren Firma läuft.",
  },
};

/** Der Satz zu einer Station, die beim Back Office liegt. */
export function backofficeTun(k: string, nachhalten: boolean): string {
  const s = BACKOFFICE_SCHRITT[k];
  if (!s) return "In der Akte nachsehen.";
  return nachhalten && s.nachhalten ? s.nachhalten : s.tun;
}

export interface BackofficeEin {
  ref: string; firma: string; kunde: string; bezahltAm: string | null;
  stationen: { k: string; s: string; titel: string; backoffice: boolean }[];
  offenBeiUns: { k: string; titel: string; nachhalten: boolean }[];
  naechsterSchritt: { text: string; bis?: string } | null;
  naechsteFrist: { titel: string; faelligAm: string } | null;
  meineAufgaben: { id: number; titel: string; faelligAm: string | null; link: string | null }[];
  gruendungOffen: boolean; uebernahme: boolean; startAb: string | null;
  aktenLink: string; gruendungLink: string;
  /** Unterlagen, die der Kunde noch schuldet (Titel wie im Kundenportal). */
  fehlendeUnterlagen: string[];
  /** Dokumente, die auf die Unterschrift des Kunden warten. */
  wartetAufUnterschrift: string[];
}
export type BackofficeKorb = "bestellen" | "bei_mir" | "kunde" | "laeuft";

/**
 * In welchen Korb gehört ein laufender Auftrag?
 *   bestellen  bezahlt, die Gründung ist noch nicht bestellt                 → der eine Knopf „Gründung bestellen“
 *   bei_mir    eine Back-Office-Station oder eine eigene Aufgabe wartet      → Akte öffnen
 *   kunde      es fehlt etwas vom Kunden (Unterlage, Unterschrift)           → Akte öffnen, nachhalten
 *   laeuft     nichts zu tun: Behörde arbeitet, Start wartet, alles erledigt → nur lesen
 */
export function backofficeKorb(z: BackofficeEin): BackofficeKorb {
  if (z.startAb) return "laeuft";
  if (z.gruendungOffen) return "bestellen";
  if (z.offenBeiUns.length > 0 || z.meineAufgaben.length > 0) return "bei_mir";
  if (z.fehlendeUnterlagen.length > 0 || z.wartetAufUnterschrift.length > 0) return "kunde";
  return "laeuft";
}

/** Was bei einem laufenden Auftrag gerade passiert — ein Satz für den Korb „läuft“. */
export function backofficeLaeuftSatz(z: BackofficeEin, heute: string): string {
  if (z.startAb) return `Start erst ${startTagWort(z.startAb, heute)} – bis dahin nichts bestellen.`;
  const beantragt = z.stationen.find((s) => s.s === "beantragt" && BACKOFFICE_SCHRITT[s.k]);
  if (beantragt) return BACKOFFICE_SCHRITT[beantragt.k].wartet;
  const wartet = z.stationen.find((s) => s.backoffice && s.s === "offen" && BACKOFFICE_SCHRITT[s.k]);
  if (wartet) return BACKOFFICE_SCHRITT[wartet.k].wartet;
  if (z.uebernahme) return "Übernahme einer bestehenden Firma – hier wird nichts gegründet.";
  return "Für das Back Office ist gerade nichts offen.";
}

// ═══════════════════════════════════════════════════════════════════════════
// AUFGABEN — WAS GEHÖRT IN DIE NEUE ANSICHT?
//
// Gemessen am 09.12.2026: weit über hundert offene Aufgaben je Person, viele aus dem Privatkunden-Geschäft (Raten,
// Erstzahlung, Postmeister). Die neue Ansicht zeigt die Aufgaben zu FIAON Global; die anderen bleiben unter Tasks —
// mit einer Zeile, wie viele es sind. Aufgaben, die nur dasselbe sagen wie eine Zeile der Ansicht („bitte anrufen“
// zu einem Lead, „Ergebnis fehlt“ zu einem Gespräch, „Gründung bestellen“), stehen nicht doppelt da.
// ═══════════════════════════════════════════════════════════════════════════
export interface AufgabeKurz { schluessel: string | null; quelle: string | null; bereich?: string | null; titel?: string | null }

/** Gehört die Aufgabe zu FIAON Global (oder zum Team selbst, z. B. ein Team-PDF)? */
export function aufgabeIstGlobal(a: AufgabeKurz): boolean {
  const s = String(a.schluessel ?? "");
  const q = String(a.quelle ?? "");
  if (/^(global[-:]|koop[-:]|gruendung)/.test(s)) return true;
  if (q === "global" || q === "meta") return true;
  // „website“ trägt auch Bewerbungen und Privat-Anfragen — nur die Global-Schlüssel zählen (oben schon erfasst).
  return false;
}
/** Sagt die Aufgabe nur, was eine Zeile der Ansicht schon sagt? Dann steht sie dort, nicht noch einmal unter Aufgaben. */
export function aufgabeIstDoppelt(a: AufgabeKurz, ansicht: StartAnsicht): boolean {
  const s = String(a.schluessel ?? "");
  // Lead anrufen, Rückruf der Vertretung, Antwort des Leads, „Ergebnis fehlt“, der Termin selbst: Das sind die Zeilen
  // der Vertriebs- und der Gesprächs-Ansicht.
  if (/^global-(anfrage|rueckruf|antwort|ergebnis|termin):\d+$/.test(s)) return ansicht !== "backoffice";
  // „Gründung bestellen“ ist der erste Block im Back Office.
  if (/^global:[^:]+:gruendung-bestellen$/.test(s)) return ansicht === "backoffice";
  return false;
}

/** Reihenfolge der Aufgaben: überfällig, heute, dann nach Datum; ohne Datum zuletzt. Rein. */
export function aufgabenOrdnen<T extends { faelligAm: string | null; prioritaet?: number; id: number }>(liste: ReadonlyArray<T>): T[] {
  return [...liste].sort((a, b) => (a.prioritaet ?? 2) - (b.prioritaet ?? 2)
    || String(a.faelligAm ?? "9999-12-31").localeCompare(String(b.faelligAm ?? "9999-12-31")) || a.id - b.id);
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SÄTZE DER SEITE — eine Stelle, vom Prüfstand gegen die Wortregeln gelesen
// ═══════════════════════════════════════════════════════════════════════════
export const START_TEXT = {
  pille: "FIAON Global · Dein Tag",
  schalterNeu: "Neue Ansicht",
  schalterAlt: "Alte Ansicht",
  schalterTitel: "Ansicht wechseln",
  altBalken: "Du siehst die alte Ansicht aus dem Privatkunden-Geschäft.",
  altBalkenKnopf: "Zur neuen Ansicht",
  wechselFehler: "Der Wechsel hat nicht geklappt. Bitte noch einmal.",
  ladeFehler: "Deine Liste lässt sich gerade nicht laden.",
  ladeFehlerUnter: "Es ist nichts verloren. Versuch es gleich noch einmal.",
  nochmal: "Noch einmal laden",
  aktualisieren: "Aktualisieren",
  ansichtFuer: "Ich sehe:",
  anrufen: "Anrufen",
  mappeAuf: "Mappe lesen",
  mappeZu: "Mappe schließen",
  ergebnis: "Ergebnis eintragen",
  schliessen: "Schließen",
  speichern: "Speichern",
  speichert: "Speichert …",
  abbrechen: "Abbrechen",
  stattgefunden: "Hat stattgefunden",
  nichtErreicht: "Nicht erreicht",
  ohneMail: "Kunde schon persönlich angeschrieben – keine Mail und keine WhatsApp",
  notiz: "Kurze Notiz – was war?",
  luecke: "Ein Teil der Liste ließ sich gerade nicht lesen:",
  ansichtNurLesen: "Du siehst das Office in der Ansicht – ändern geht hier nicht.",
  planFehltTitel: "Deine Zeiten für Gespräche fehlen noch.",
  planFehltText: "Erstgespräche werden nur in den Zeiten gebucht, die in deinem Wochenplan stehen. Solange er fehlt, kann niemand ein Gespräch bei dir eintragen.",
} as const;

export const VERTRIEB_BLOCK: Readonly<Record<string, { titel: string; hinweis: string; leer: string }>> = {
  wartet: { titel: "Warten auf dich", hinweis: "Diese Leads haben geschrieben oder möchten einen Rückruf. Zuerst anrufen.", leer: "Niemand wartet. Stark." },
  // E-692 (31.12.2026), vorher → nachher: „Ziel: ein Erstgespräch eintragen.“ / „Jeder neue Lead ist angerufen.“ → Wer hier noch steht, bekommt
  // keine eigene Prüfung per E-Mail oder braucht Hilfe dabei. Alle anderen führt die Prüfung (Zeile „Leads sind in der Prüfung“ unter „Gerade nicht dran“).
  neu: { titel: "Neue Leads – noch nie angerufen", hinweis: "Die neuesten zuerst. Ziel: ihn durch seine Prüfung führen. Hat er keine, schick sie aus der Karte.", leer: "Kein neuer Lead wartet auf einen Anruf." },
  geplatzt: { titel: "Termin geplatzt – neu vereinbaren", hinweis: "Das Gespräch fand nicht statt. Anrufen und einen neuen Termin eintragen.", leer: "Kein geplatzter Termin offen." },
  nachfassen: { titel: "Nachfassen – noch kein Termin", hinweis: `Nicht erreicht oder Interesse ohne Termin. Höchstens ${LEAD_VERSUCHE_HOECHSTENS} Versuche – jeden in der Karte eintragen.`, leer: "Niemand zum Nachfassen." },
  termine: { titel: "Diese Gespräche stehen", hinweis: "Gebucht – für dich nichts zu tun.", leer: "Gerade steht kein Gespräch im Kalender." },
  ohne_ergebnis: { titel: "Gespräch war – Ergebnis fehlt", hinweis: "Frag bei der Person nach, die das Gespräch geführt hat. Ohne Ergebnis bleibt der Lead hängen.", leer: "" },
  ruhe: { titel: "Gerade nicht dran", hinweis: "Diese Leads brauchen heute keinen Anruf.", leer: "" },
  angebote: { titel: "Was aus deinen Leads wurde", hinweis: "Angebote schließt, wer die Gespräche führt. Du siehst hier den Stand.", leer: "Gerade ist kein Angebot offen." },
};
export const GESPRAECHE_BLOCK: Readonly<Record<string, { titel: string; hinweis: string; leer: string }>> = {
  ergebnis: { titel: "Ergebnis fehlt", hinweis: "Das Gespräch ist vorbei. Bitte eintragen, wie es war – sonst stimmt keine Zahl.", leer: "Jedes Gespräch hat sein Ergebnis." },
  heute: { titel: "Deine Gespräche heute", hinweis: "Vorher die Mappe lesen. Danach das Ergebnis eintragen.", leer: "Heute steht kein Gespräch im Kalender." },
  morgen: { titel: "Deine Gespräche morgen", hinweis: "Heute kurz bestätigen: Ein Anruf von einer Minute, und der Termin findet statt.", leer: "Für morgen ist noch nichts gebucht." },
  danach: { titel: "Die nächsten Tage", hinweis: "Schon gebucht.", leer: "" },
  zahlung: { titel: "Angenommen – jetzt anrufen", hinweis: "Justin hat den Auftrag angenommen. Dein Anruf: gratulieren und um die Überweisung bitten.", leer: "Kein angenommener Auftrag wartet auf seine Zahlung." },
  justin: { titel: "Unterschrieben – liegt bei Justin", hinweis: "Justin nimmt an. Bis dahin sagst du nie „Sie sind angenommen“.", leer: "Nichts wartet auf Justins Annahme." },
  nachfassen: { titel: "Offene Angebote – nachfassen", hinweis: "Anrufen, dann das Ergebnis eintragen. Es bleibt intern.", leer: "Gerade ist kein Angebot offen." },
  ohne_angebot: { titel: "Gespräch geführt – noch kein Angebot", hinweis: "Sag Justin heute Bescheid, damit das Angebot am selben Tag hinausgeht.", leer: "Nach jedem Gespräch gibt es ein Angebot." },
  leads: { titel: "Leads im Vertrieb", hinweis: "Zur Übersicht – die Liste steht in der Ansicht Vertrieb.", leer: "" },
};
export const BACKOFFICE_BLOCK: Readonly<Record<string, { titel: string; hinweis: string; leer: string }>> = {
  bestellen: { titel: "Gründung bestellen", hinweis: "Der Kunde hat bezahlt. Ein Klick öffnet die Anleitung mit allen Werten zum Kopieren.", leer: "Keine Gründung wartet auf ihre Bestellung." },
  bei_mir: { titel: "Das wartet auf dich", hinweis: "Öffne die Akte und erledige den Schritt. Das Kundenportal zeigt ihn danach von selbst.", leer: "Nichts wartet auf dich. Stark." },
  kunde: { titel: "Hier fehlt etwas vom Kunden", hinweis: "Unterlage oder Unterschrift fehlt. Sag Justin Bescheid, wenn es länger dauert.", leer: "Von den Kunden fehlt nichts." },
  laeuft: { titel: "Läuft von allein", hinweis: "Hier arbeitet gerade eine Behörde oder der US-Partner. Für dich nichts zu tun.", leer: "" },
};
export const AUFGABEN_BLOCK = {
  titel: "Deine Aufgaben",
  hinweis: "Aufgaben zu FIAON Global. Ein PDF öffnest du direkt aus der Zeile.",
  leer: "Keine Aufgabe offen.",
} as const;

/** Der eine Satz ganz oben: was heute dran ist. `teile` = [Anzahl, Einzahl, Mehrzahl] in der Reihenfolge des Tages. */
export function startSatz(teile3: ReadonlyArray<readonly [number, string, string]>, nichts: string): string {
  const da = teile3.filter(([n]) => n > 0).map(([n, eins, viele]) => mehrzahl(n, eins, viele));
  if (!da.length) return nichts;
  if (da.length === 1) return `Heute: ${da[0]}.`;
  return `Heute: ${da.slice(0, -1).join(", ")} und ${da[da.length - 1]}.`;
}

/** So viele Zeilen zeigt ein Block, bevor „… weitere“ kommt. */
export const START_ZEILEN_HOECHSTENS = 8;
