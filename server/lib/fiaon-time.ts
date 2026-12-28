// ─────────────────────────────────────────────────────────────────────────────
// FIAON-Zeit — EINE Geschäftszeitzone für alles: Europe/Berlin.
//
// Warum: `datetime-local`-Eingaben („2026-07-15T12:30") tragen KEINE Zeitzone.
// `new Date("2026-07-15T12:30")` deutet sie als *lokale* Zeit des Servers —
// und der Server (Render) läuft auf UTC. Dadurch wurde 12:30 als 12:30 UTC
// gespeichert und in Deutschland als 14:30 angezeigt (Ticket #13).
//
// Regel: Eingaben werden explizit als Berlin-Wandzeit interpretiert, als
// echter UTC-Zeitpunkt (timestamptz) gespeichert und überall als Berlin-Zeit
// angezeigt — unabhängig von Server-Zeitzone oder Standort des Betrachters.
// ─────────────────────────────────────────────────────────────────────────────

// ── DIE FORMATIERER: EINMAL ANGELEGT, IMMER WIEDER BENUTZT (28.12.2026, E-655 zweiter Nachtrag) ──
// Bis heute legte jeder Aufruf einen neuen Intl.DateTimeFormat an. Der liegt außerhalb des JavaScript-Speichers, die
// Müllabfuhr sieht ihn kaum: Eine einzige Suche nach freien Terminen brauchte über 800 davon, ein Versandlauf fragt sie
// hunderte Male. Der Dienst lief dabei bis an die Speichergrenze und wurde neu gestartet. Wer hier eine Zeitfunktion
// ergänzt: den Formatierer oben anlegen, nie in der Funktion. Er hat keinen Zustand und darf geteilt werden.
const BERLIN = "Europe/Berlin";
const FMT_OFFSET = new Intl.DateTimeFormat("en-US", {
  timeZone: BERLIN, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
});
/** en-CA liefert das ISO-Format YYYY-MM-DD. */
const FMT_ISO_TAG = new Intl.DateTimeFormat("en-CA", { timeZone: BERLIN, year: "numeric", month: "2-digit", day: "2-digit" });
const FMT_DATUM = new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN, weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
const FMT_UHRZEIT = new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN, hour: "2-digit", minute: "2-digit" });

/** Offset (in Minuten) von Europe/Berlin gegenüber UTC zum gegebenen Zeitpunkt (DST-sicher). */
export function berlinOffsetMinutes(at: Date): number {
  const p: Record<string, string> = {};
  for (const part of FMT_OFFSET.formatToParts(at)) p[part.type] = part.value;
  const hour = p.hour === "24" ? "0" : p.hour;
  const asBerlin = Date.UTC(+p.year, +p.month - 1, +p.day, +hour, +p.minute, +p.second);
  return Math.round((asBerlin - at.getTime()) / 60000);
}

/**
 * Interpretiert eine Eingabe als Europe/Berlin-Wandzeit und liefert den
 * korrekten UTC-Zeitpunkt als `Date`.
 *  - Naives `datetime-local` („2026-07-15T12:30" / mit :ss)  → als Berlin-Zeit gedeutet.
 *  - Reines Datum („2026-07-15")                              → 00:00 Uhr Berlin.
 *  - Enthält bereits eine Zeitzone (endet auf Z oder ±hh:mm)  → unverändert als
 *    absoluter Zeitpunkt übernommen (bereits eindeutig).
 *  - Unlesbar/leer                                            → null.
 */
export function parseBerlinInput(value: string | null | undefined): Date | null {
  if (value == null) return null;
  const s = String(value).trim();
  if (!s) return null;

  // Bereits mit Zeitzone → eindeutiger absoluter Zeitpunkt.
  if (/[zZ]$/.test(s) || /[+-]\d{2}:?\d{2}$/.test(s)) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!m) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  const [, Y, Mo, D, H = "0", Mi = "0", S = "0"] = m;
  // Wandzeit zunächst als UTC annehmen …
  const wall = Date.UTC(+Y, +Mo - 1, +D, +H, +Mi, +S);
  // … und um den Berlin-Offset zum gemeinten Zeitpunkt korrigieren (Zwei-Pass für DST-Ränder).
  const off1 = berlinOffsetMinutes(new Date(wall));
  let utc = wall - off1 * 60000;
  const off2 = berlinOffsetMinutes(new Date(utc));
  if (off2 !== off1) utc = wall - off2 * 60000;
  const d = new Date(utc);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Ein Rueckruf-Termin ist eine WIEDERVORLAGE. Liegt er in der Vergangenheit,
 * kann er nie faellig werden — der Rueckruf verschwindet lautlos, und niemand
 * merkt es. Genau das ist passiert: Am 27.07. um 21:34 gespeichert, Termin
 * stand auf dem 12.07. um 21:34 — exakt 15 Tage zurueck. Weder Oberflaeche
 * noch Server haben widersprochen.
 *
 * Fuenf Minuten Nachlauf, damit ein Termin „in zwei Minuten" oder eine
 * langsame Eingabe nicht unnoetig abgelehnt wird.
 *
 * @returns Fehlertext (Klartext, mit der erkannten Zeit) oder null, wenn i. O.
 */
export function pruefeTerminZukunft(outcome: string, scheduledAt: string | null | undefined): string | null {
  if (outcome !== "rueckruf_termin" || !scheduledAt) return null;
  const termin = parseBerlinInput(scheduledAt);
  if (!termin) return "Der Rückruf-Termin ist unlesbar. Bitte Datum und Uhrzeit erneut wählen.";
  if (termin.getTime() >= Date.now() - 5 * 60_000) return null;
  const wann = termin.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
  const tage = Math.round((Date.now() - termin.getTime()) / 86_400_000);
  return `Der Rückruf-Termin liegt in der Vergangenheit (${wann} Uhr${tage >= 1 ? `, ${tage} Tag${tage === 1 ? "" : "e"} zurück` : ""}). Ein vergangener Termin wird nie fällig — bitte einen Zeitpunkt in der Zukunft wählen.`;
}


/**
 * Der heutige Geschäftstag als „YYYY-MM-DD" in Berliner Zeit.
 *
 * Gebraucht für Tageskennzahlen: Der Server läuft auf UTC, `CURRENT_DATE` in SQL
 * ist also im Sommer bis 02:00 Uhr noch der Vortag. Eine Zahlung um 01:30 fiel
 * damit in die Statistik von gestern. Diese Funktion ist die eine Tagesgrenze,
 * gegen die alle Kennzahlen rechnen.
 */
export function berlinToday(at: Date = new Date()): string {
  return FMT_ISO_TAG.format(at);
}

/** Klartext-Anzeige eines Zeitpunkts in Berlin-Zeit, z. B. „Mi, 15.07.2026 um 12:30 Uhr". */
/**
 * Ein Datum N Tage in der Zukunft, als JJJJ-MM-TT in Berlin-Zeit.
 *
 * Stand bis zum 10.08.2026 als private `tagPlus` in fiaon-kontakt-ergebnis.ts.
 * Mit dem Forderungsmanagement brauchte eine zweite Datei dieselbe Rechnung —
 * und zwei Fassungen einer Datumsrechnung sind zwei Gelegenheiten, an der
 * Sommerzeit einen Tag zu verlieren.
 *
 * `setHours(12)` ist Absicht: Mittags liegt man in jeder Zeitzone und über
 * jeden Zeitumstellungssprung hinweg auf demselben Kalendertag.
 */
export function berlinPlusTage(n: number, ab: Date = new Date()): string {
  const d = new Date(ab);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return berlinToday(d);
}

export function formatBerlin(at: Date | string | null | undefined, withTime = true): string {
  if (!at) return "—";
  const d = typeof at === "string" ? new Date(at) : at;
  if (isNaN(d.getTime())) return "—";
  const date = FMT_DATUM.format(d);
  if (!withTime) return date;
  const time = FMT_UHRZEIT.format(d);
  return `${date} um ${time} Uhr`;
}

// ─────────────────────────────────────────────────────────────────────────────
// WANDZEIT ↔ ZEITPUNKT — DIE REINEN RECHNER (hierher gezogen 17.09.2026, E-188)
//
// Diese fünf Funktionen standen bis heute in server/lib/fiaon-termine.ts. Dort
// hängt am Dateikopf der Datenbank-Pool; wer sie in einem reinen Prüfskript
// (ohne DB, ohne Netz) brauchte, konnte sie nicht laden. Der Gesprächskalender
// für FIAON Global (server/lib/fiaon-global-zeiten.ts) rechnet seine Zeitfenster
// aber genau damit — und eine zweite Fassung von `berlinZeitpunkt` wäre der
// Sommerzeit-Fehler, vor dem der Kopf von fiaon-termine.ts warnt.
//
// Deshalb: EINE Fassung, hier, ohne jeden Import. fiaon-termine.ts reicht sie
// unverändert weiter (export … from), kein Aufrufer merkt den Umzug.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Ein Datum („2026-08-12") plus eine Wandzeit in Minuten ab Mitternacht,
 * beides in Europe/Berlin, ergibt einen echten Zeitpunkt.
 *
 * Zwei-Pass wie in `parseBerlinInput`: Der Offset hängt vom Zeitpunkt ab, den
 * wir gerade erst ausrechnen. An den Sommerzeit-Rändern ist der erste Versuch
 * eine Stunde daneben.
 */
export function berlinZeitpunkt(datumISO: string, minutenAbMitternacht: number): Date {
  const [y, m, d] = datumISO.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, 0, minutenAbMitternacht, 0);
  const off1 = berlinOffsetMinutes(new Date(wall));
  let utc = wall - off1 * 60000;
  const off2 = berlinOffsetMinutes(new Date(utc));
  if (off2 !== off1) utc = wall - off2 * 60000;
  return new Date(utc);
}

/**
 * Das Ende einer Zahlungsfrist von `tage` Kalendertagen ab heute (Berlin): 23:59:59 des letzten Tages (§ 188 Abs. 1 BGB —
 * die Frist endet mit dem Ablauf des letzten Tages). 0 Tage = heute 23:59:59 („sofort“). E-432 (28.10.2026): Vorher stand bei
 * einem Angebotsteil „jetzt + N × 24 Stunden“ — bei null Tagen war die Frist schon in der Minute der Annahme „abgelaufen“.
 */
export function berlinFristEnde(tage: number, ab: Date = new Date()): Date {
  const [y, m, d] = berlinToday(ab).split("-").map(Number);
  const letzterTag = new Date(Date.UTC(y, m - 1, d + Math.max(0, Math.trunc(Number(tage) || 0)))).toISOString().slice(0, 10);
  return new Date(berlinZeitpunkt(letzterTag, 24 * 60).getTime() - 1000);
}

/** Datum in Berlin als „YYYY-MM-DD". */
export function berlinDatum(at: Date): string {
  return FMT_ISO_TAG.format(at);
}

/** Wochentag nach ISO in Berlin: 1 = Montag … 7 = Sonntag. */
export function berlinWochentag(datumISO: string): number {
  const [y, m, d] = datumISO.split("-").map(Number);
  const wt = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return wt === 0 ? 7 : wt;
}

/** „HH:MM" → Minuten ab Mitternacht. Unlesbares ergibt null. */
export function zeitZuMinuten(hhmm: unknown): number | null {
  const m = String(hhmm ?? "").match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

/** Minuten ab Mitternacht → „HH:MM". */
export function minutenZuZeit(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}
