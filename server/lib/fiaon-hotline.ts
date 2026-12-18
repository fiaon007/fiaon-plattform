// ═══════════════════════════════════════════════════════════════════════════
// DIE FIAON-HOTLINE (E-585, 17.12.2026)
//
// ── DER AUFTRAG ────────────────────────────────────────────────────────────
// Justin (17.12.): „Ruft man uns an, kommt ein super perfektes FIAON-Tonband
// und dann wird an einen verfügbaren Mitarbeiter weitergeleitet, noch besser
// aufs Handy." Und: „Wenn man anruft, muss es richtig cool sein — Herzlich
// willkommen bei FIAON Global, mit Musik im Hintergrund, 100 % Profi."
//
// ── DER WEG EINES ANRUFS (Justin 17.12., 14:10: „es soll bei JEDEM klingeln, wer zuerst rangeht, passt") ──
//   0. Studio-Ansage (Markenstimme Caspian + Musikbett, client/public/ton) mit
//      Aufnahme-Hinweis, dann die Sprachwahl: 1 Deutsch, 2 English.
//   1. ALLE GLEICHZEITIG: jeder, dessen Telefon im Office offen ist (Browser),
//      und wer laut Arbeitszeit Dienst hat, aber nicht am Rechner sitzt (Handy,
//      „Taste 1" zum Annehmen). Wer zuerst annimmt, hat das Gespräch.
//   2. Hat in Runde 1 eine private Handy-Mailbox „abgenommen" (das beendet
//      alle anderen Klingelnden), klingelt es noch einmal bei allen anderen.
//   3. Niemand frei → Mailbox in der gewählten Sprache → Aufnahme → Abschrift →
//      Aufgabe im Office für den Zuständigen.
//
// ── SEIT NACHTRAG 3 (17.12., 18 Uhr): DIE WARTESCHLEIFE ──────────────────────
// Justin: „schau, dass die Schleife länger dauert, Musik und Sprache, seriöser,
// mehr WOW — mehr nach Bank, Kanzlei." Statt „Tuut" hört der Anrufer jetzt nach
// Ansage und Sprachwahl Musik mit Sätzen („Einen Moment bitte …", „Vielen Dank
// für Ihre Geduld …"), während das Team klingelt. Technik: der Anrufer wartet in
// einer eigenen Twilio-Warteschlange (<Enqueue>, Name hotline-<Anruf>); jedes
// Telefon im Team bekommt einen EIGENEN Ruf (REST). Wer annimmt (Browser: Klick,
// Handy: Taste 1), holt den Anrufer aus der Schlange (<Dial><Queue>), alle anderen
// Rufe werden beendet. Vorteil gegenüber dem alten <Dial>: Eine private Handy-
// Mailbox, die „abnimmt", beendet die anderen Rufe NICHT mehr — sie drückt nie die 1.
// Schalter: ENV HOTLINE_WARTESCHLEIFE=aus → zurück auf den alten <Dial>-Weg.

// ── WARUM DIE STUFEN ÜBER `action` LAUFEN ──────────────────────────────────
// Bis heute standen zwei <Dial> hintereinander in EINER Antwort, das erste mit
// `action`. Twilio führt aber nach einem <Dial> mit `action` NUR die Antwort
// dieser Adresse aus — alles dahinter ist unerreichbar. Die Rückfall-Antwort
// war leer, also legte Twilio nach 20 Sekunden einfach auf: Die Gruppe hat nie
// geklingelt, die Abschlussansage kam nie. Jetzt liefert die `action`-Adresse
// die nächste Stufe selbst aus (`?stufe=`).
//
// ── WARUM DAS HANDY „TASTE 1" BRAUCHT ──────────────────────────────────────
// Klingeln mehrere Telefone gleichzeitig, gewinnt das erste, das „abnimmt" —
// und eine private Mailbox nimmt auch ab. Ohne Rückfrage spräche der Kunde
// auf die Mailbox des Mitarbeiters. Mit „Taste 1" zählt nur ein Mensch.
// Ein Handy klingelt nur, wenn derselbe Mensch NICHT schon am Rechner ist:
// Wer am Rechner sitzt, nimmt im Browser ab.
// ═══════════════════════════════════════════════════════════════════════════

import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { nummerNormalisieren } from "./fiaon-softphone";
import { nummerKern, zustaendigFuer, type Zustaendigkeit } from "./fiaon-anruf-eingehend";
import { praesenteAgenten } from "./fiaon-softphone-praesenz";
import { nennform } from "@shared/fiaon-mitarbeiter-name";

type Lauf = typeof sqlPool;

/** Runde 1: so lange klingeln ALLE gleichzeitig (Office im Browser + Handys im Dienst). */
export const HOTLINE_RUNDE1_SEK = 25;
/** Runde 2: nur, wenn in Runde 1 eine private Handy-Mailbox „abgenommen" hat — alle anderen noch einmal. */
export const HOTLINE_RUNDE2_SEK = 15;
export const HOTLINE_SEK: Record<1 | 2, number> = { 1: HOTLINE_RUNDE1_SEK, 2: HOTLINE_RUNDE2_SEK };
/** Der Absender des stündlichen Hotline-Wächters — keine wählbare Nummer (+49 0… gibt es nicht). */
export const HOTLINE_PRUEFANRUFER = "+4900000000000";
/** Höchstens so viele Ziele in einem <Dial> — Twilio erlaubt zehn. */
const MAX_ZIELE = 10;

export type Sprache = "de" | "en";

/** Englisch für die London- und US-Nummern, sonst Deutsch. */
export function spracheFuer(angerufen: string): Sprache {
  const n = String(angerufen || "").trim();
  return n.startsWith("+44") || n.startsWith("+1") ? "en" : "de";
}

/** Die Ansagen liegen als Telefon-Fassung (8 kHz, mu-law) im Client-Ordner public/ton. */
export function tonUrl(datei: "begruessung" | "mailbox", sprache: Sprache): string {
  return absoluteUrl(`/ton/${datei}_${sprache}.wav`);
}

export const esc = (t: unknown) => String(t ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Die eigene Handynummer eines Mitarbeiters (Hotline aufs Handy, „Über mein Handy anrufen“).
 * DACH, dazu USA/Kanada (+1) und Großbritannien (+44) — E-585 Nachtrag 4 (18.12.): Justins iPhone hat eine
 * US-Nummer. Gilt NUR für die eigenen Handys des Teams; welche Kunden gewählt werden dürfen, entscheidet weiter `wahlPruefen`.
 */
export function handyNummer(roh: unknown): string | null {
  const n = nummerNormalisieren(String(roh ?? ""));
  if (!n) return null;
  if (/^\+(49|43|41)\d{6,14}$/.test(n)) return n;
  if (/^\+1[2-9]\d{9}$/.test(n)) return n;
  if (/^\+447\d{9}$/.test(n)) return n;
  return null;
}

/** Wochentag (1 = Montag) und Uhrzeit in Berlin — über formatToParts, nie über die Server-Zeitzone. */
export function berlinJetzt(at: Date = new Date()): { wochentag: number; hhmm: string } {
  const teile = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(at);
  const wert = (t: string) => teile.find((p) => p.type === t)?.value ?? "";
  const tage: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return { wochentag: tage[wert("weekday")] ?? 1, hhmm: `${wert("hour").padStart(2, "0")}:${wert("minute").padStart(2, "0")}` };
}

export interface DienstMensch { agentId: number; name: string; handy: string | null }

/**
 * Nur wer in den letzten so vielen Tagen im Office war, bekommt Hotline-Anrufe aufs Handy.
 * Gemessen am 17.12.2026: Ein Konto, das seit dem 04.09. nicht mehr im Office war, hatte noch
 * Arbeitszeiten und eine Handynummer — ohne diese Grenze hätte die Hotline einen Ehemaligen angerufen.
 */
export const HANDY_NUR_WENN_IM_OFFICE_TAGE = 21;

/** Wer hat JETZT laut eingetragener Arbeitszeit Dienst? (fiaon_arbeitszeiten, Office › Arbeitszeiten) */
export async function dienstJetzt(lauf: Lauf = sqlPool, at: Date = new Date()): Promise<DienstMensch[]> {
  const { wochentag, hhmm } = berlinJetzt(at);
  const zeilen = (await lauf`
    SELECT DISTINCT a.id, a.name, a.phone
      FROM fiaon_arbeitszeiten z
      JOIN fiaon_agents a ON a.id = z.agent_id
     WHERE z.wochentag = ${wochentag}
       AND z.von <= ${hhmm}::time AND z.bis > ${hhmm}::time
       AND a.active AND NOT (COALESCE(a.is_test_account, FALSE) AND NOT COALESCE(a.pruefkonto, FALSE))
       AND EXISTS (SELECT 1 FROM fiaon_praesenz p
                    WHERE p.agent_id = a.id AND p.zuletzt > NOW() - make_interval(days => ${HANDY_NUR_WENN_IM_OFFICE_TAGE}))
  `.catch(() => [])) as any[];
  return zeilen.map((z) => ({ agentId: Number(z.id), name: String(z.name ?? ""), handy: handyNummer(z.phone) }));
}

/** Echte, aktive Mitarbeiter, deren Telefon im Office gerade offen ist (Herzschlag ≤ 2 Min.). */
async function amRechner(lauf: Lauf): Promise<Set<number>> {
  const ids = await praesenteAgenten(120, lauf).catch(() => [] as number[]);
  if (!ids.length) return new Set();
  // „Sitzt jemand da?" statt „ist es als Test markiert?" — dieselbe Regel wie beim Wählen (istTestkonto,
  // fiaon-telefonie.ts): Das Prüfkonto des Chefs hat einen Menschen dahinter und klingelt mit (Justin
  // 17.12.: „wenn ich anrufe, läutet es nirgendwo" — sein offenes Office wurde übersprungen).
  const echte = (await lauf`
    SELECT id FROM fiaon_agents
     WHERE id = ANY(${ids}::int[]) AND active
       AND NOT (COALESCE(is_test_account, FALSE) AND NOT COALESCE(pruefkonto, FALSE))
  `.catch(() => [])) as any[];
  return new Set(echte.map((e) => Number(e.id)));
}

// ── FIAON GLOBAL: WER BETREUT DIESE FIRMA? ─────────────────────────────────
// `zustaendigFuer` kennt nur Privatkunden (Personen, Bestellungen). Ein
// Unternehmer, der zurückruft, steht in den Mandaten (fiaon_global_auftraege)
// oder als Firmen-Lead (fiaon_firmen_leads) — beide mit festem Betreuer.
async function globalBetreuer(von: string, lauf: Lauf): Promise<{ agentId: number; firma: string; personId: number | null } | null> {
  const kern = nummerKern(von);
  if (!kern) return null;
  const [t] = (await lauf`
    SELECT x.agent_id, x.firma, x.person_id FROM (
      SELECT g.zustaendig_agent_id AS agent_id, g.firma->>'name' AS firma, g.person_id, 1 AS rang, g.created_at AS t
        FROM fiaon_global_auftraege g
       WHERE g.zustaendig_agent_id IS NOT NULL
         AND RIGHT(REGEXP_REPLACE(COALESCE(g.ansprechpartner->>'telefon', ''), '[^0-9]', '', 'g'), 9) = ${kern}
      UNION ALL
      SELECT f.zustaendig_agent_id, f.firma, f.person_id, 2, f.updated_at
        FROM fiaon_firmen_leads f
       WHERE f.zustaendig_agent_id IS NOT NULL
         AND RIGHT(REGEXP_REPLACE(COALESCE(f.telefon, ''), '[^0-9]', '', 'g'), 9) = ${kern}
    ) x
    JOIN fiaon_agents a ON a.id = x.agent_id AND a.active AND NOT COALESCE(a.is_test_account, FALSE)
    ORDER BY x.rang, x.t DESC NULLS LAST LIMIT 1
  `.catch(() => [])) as any[];
  return t ? { agentId: Number(t.agent_id), firma: String(t.firma ?? "").trim(), personId: t.person_id != null ? Number(t.person_id) : null } : null;
}

/** Zuständigkeit für die Hotline: Privat wie bisher, dazu FIAON Global. */
export async function hotlineZustaendig(von: string, lauf: Lauf = sqlPool): Promise<Zustaendigkeit & { firma?: string | null }> {
  const z = await zustaendigFuer(von, lauf);
  if (z.agentId != null) return z;
  const g = await globalBetreuer(von, lauf);
  if (!g) return z;
  const [a] = (await lauf`
    SELECT id, name, COALESCE(NULLIF(first_name, ''), name) AS vorname, rolle, first_name, last_name, anrede
      FROM fiaon_agents WHERE id = ${g.agentId}
  `) as any[];
  if (!a) return z;
  return {
    ...z,
    agentId: Number(a.id), agentName: String(a.name), agentVorname: String(a.vorname),
    agentAnsage: nennform(a).dat, rolle: String(a.rolle ?? ""),
    grund: g.firma ? `Betreut ${g.firma} (FIAON Global)` : "Betreuer (FIAON Global)",
    grundKennung: "betreuer",
    firma: g.firma || null,
  };
}

/** Wer bekommt den Rückruf-Auftrag, wenn niemand zuständig ist? Global-Zuständiger, sonst die Vertriebsleitung. */
export async function hotlineBesitzer(z: { agentId: number | null }, lauf: Lauf = sqlPool): Promise<number | null> {
  if (z.agentId != null) return z.agentId;
  const [s] = (await lauf`SELECT value FROM fiaon_settings WHERE key = 'global_zustaendig_agent_id'`.catch(() => [])) as any[];
  const ids = [Number(s?.value) || 0].filter(Boolean);
  const [a] = (await lauf`
    SELECT id FROM fiaon_agents
     WHERE active AND NOT COALESCE(is_test_account, FALSE)
       AND (id = ANY(${ids}::int[]) OR rolle = 'vertriebsleiter')
     ORDER BY (id = ANY(${ids}::int[])) DESC, id
     LIMIT 1
  `.catch(() => [])) as any[];
  return a ? Number(a.id) : null;
}

export interface Ziel { art: "browser" | "handy"; agentId: number; nummer?: string }

/**
 * Wen lässt die Hotline klingeln? ALLE, die erreichbar sind:
 * Browser, wenn das Telefon im Office offen ist; das Handy, wenn derselbe
 * Mensch NICHT am Rechner ist und laut Arbeitszeit Dienst hat.
 * `ohne` nimmt einzelne Ziele heraus (Runde 2: die Handy-Mailbox aus Runde 1).
 */
export async function hotlineZiele(
  lauf: Lauf = sqlPool,
  vorab?: { rechner?: Set<number>; dienst?: DienstMensch[] },
  ohne: string[] = [],
): Promise<Ziel[]> {
  const rechner = vorab?.rechner ?? await amRechner(lauf);
  const dienst = vorab?.dienst ?? await dienstJetzt(lauf);
  const weg = new Set(ohne.map((x) => String(x).trim()).filter(Boolean));
  const ziele: Ziel[] = [];
  for (const id of Array.from(rechner)) {
    if (ziele.length >= MAX_ZIELE) break;
    if (!weg.has(`client:agent-${id}`)) ziele.push({ art: "browser", agentId: id });
  }
  for (const d of dienst) {
    if (ziele.length >= MAX_ZIELE) break;
    if (rechner.has(d.agentId) || !d.handy || weg.has(d.handy)) continue;
    if (ziele.some((z) => z.art === "handy" && z.nummer === d.handy)) continue;
    ziele.push({ art: "handy", agentId: d.agentId, nummer: d.handy });
  }
  return ziele;
}

/** Ein <Dial> über die gegebenen Ziele. */
export function twimlDial(opts: {
  ziele: Ziel[]; sek: number; stufe: 1 | 2; anrufId: number | null;
  anrufer: string; hotlineNummer: string; aufnahmeCallback: string; sprache?: Sprache;
}): string {
  const sprache = opts.sprache ?? "de";
  const q = (pfad: string, extra: Record<string, string> = {}) => {
    const p = new URLSearchParams({ ...(opts.anrufId ? { anruf: String(opts.anrufId) } : {}), ...extra });
    const s = p.toString();
    return absoluteUrl(pfad) + (s ? `?${s}` : "");
  };
  const nomen = opts.ziele.map((z) => z.art === "browser"
    ? `<Client><Identity>agent-${z.agentId}</Identity><Parameter name="anrufer" value="${esc(opts.anrufer)}"/><Parameter name="hotline" value="1"/><Parameter name="sprache" value="${sprache}"/></Client>`
    : `<Number url="${esc(q("/api/fiaon/telefon/hotline/frage", { agent: String(z.agentId), sprache }))}" method="POST">${esc(z.nummer)}</Number>`);
  // callerId = unsere Hotline-Nummer: Das Handy des Mitarbeiters zeigt „FIAON" statt einer
  // fremden Kundennummer (Twilio gibt fremde Absender nicht mehr verlässlich durch). Wer
  // anruft, sagt die Rückfrage — und im Browser steht es über den Parameter „anrufer".
  const callerId = /^\+[1-9]\d{6,15}$/.test(opts.hotlineNummer) ? ` callerId="${esc(opts.hotlineNummer)}"` : "";
  return `<Dial timeout="${opts.sek}" answerOnBridge="true"${callerId}
        record="record-from-answer-dual"
        recordingStatusCallback="${esc(opts.aufnahmeCallback)}"
        action="${esc(q("/api/fiaon/telefon/eingehend/nach-dial", { stufe: String(opts.stufe), sprache }))}"
        method="POST">
    ${nomen.join("\n    ")}
  </Dial>`;
}

/** Die Mailbox: Studio-Ansage, Signalton, bis 3 Minuten Nachricht. */
export function twimlMailbox(opts: { anrufId: number | null; sprache: Sprache }): string {
  const q = (pfad: string) => absoluteUrl(pfad) + (opts.anrufId ? `?anruf=${opts.anrufId}` : "");
  return `<Play>${esc(tonUrl("mailbox", opts.sprache))}</Play>
  <Record maxLength="180" timeout="6" playBeep="true" trim="trim-silence"
          action="${esc(q("/api/fiaon/telefon/hotline/mailbox-ende"))}" method="POST"
          recordingStatusCallback="${esc(q("/api/fiaon/telefon/hotline/mailbox"))}"
          recordingStatusCallbackEvent="completed"/>
  <Hangup/>`;
}

export const twiml = (innen: string) => `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${innen}
</Response>`;

/** Klingeln (Runde 1 oder 2) — oder, wenn niemand erreichbar ist, gleich die Mailbox. */
export async function twimlKlingeln(opts: {
  anrufId: number | null; anrufer: string; hotlineNummer: string; sprache: Sprache;
  aufnahmeCallback: string; runde?: 1 | 2; ohne?: string[]; vorspann?: string; lauf?: Lauf;
}): Promise<{ xml: string; ziele: Ziel[] }> {
  const runde = opts.runde ?? 1;
  const ziele = await hotlineZiele(opts.lauf ?? sqlPool, undefined, opts.ohne ?? []);
  const vorspann = opts.vorspann ? `${opts.vorspann}\n  ` : "";
  if (!ziele.length) return { ziele, xml: twiml(`${vorspann}${twimlMailbox({ anrufId: opts.anrufId, sprache: opts.sprache })}`) };
  return {
    ziele,
    xml: twiml(`${vorspann}${twimlDial({
      ziele, stufe: runde, sek: HOTLINE_SEK[runde], anrufId: opts.anrufId, sprache: opts.sprache,
      anrufer: opts.anrufer, hotlineNummer: opts.hotlineNummer, aufnahmeCallback: opts.aufnahmeCallback,
    })}`),
  };
}

/**
 * Die Antwort auf den eingehenden Anruf.
 * Deutsche Nummer: Studio-Ansage, dann die Sprachwahl (1 Deutsch / 2 English) — Twilio fragt danach
 * /telefon/hotline/sprache, und die klingelt bei allen. London/USA: englische Ansage, dann gleich klingeln.
 */
export async function twimlHotlineStart(opts: {
  anrufId: number | null; anrufer: string; hotlineNummer: string;
  sprache: Sprache; aufnahmeCallback: string; lauf?: Lauf; ziele?: Ziel[];
}): Promise<{ xml: string; mitAuswahl: boolean; ziele: Ziel[]; beineStarten?: () => Promise<void> }> {
  // E-585 Nachtrag 5 (18.12.): JEDE Hotline-Nummer fragt nach der Sprache (1 Deutsch, 2 English). Die Ansage kommt in
  // der Sprache der Nummer (089 deutsch, USA/London englisch); ohne Taste bleibt es bei dieser Sprache (`std`).
  const q = new URLSearchParams({ ...(opts.anrufId ? { anruf: String(opts.anrufId) } : {}), ...(opts.sprache === "en" ? { std: "en" } : {}) }).toString();
  const ziel = `${absoluteUrl("/api/fiaon/telefon/hotline/sprache")}${q ? `?${q}` : ""}`;
  return {
    mitAuswahl: true, ziele: [],
    xml: twiml(`<Play>${esc(tonUrl("begruessung", opts.sprache))}</Play>
  <Gather numDigits="1" timeout="4" action="${esc(ziel)}" method="POST">
    <Play>${esc(absoluteUrl("/ton/sprachwahl.wav"))}</Play>
  </Gather>
  <Redirect method="POST">${esc(ziel)}</Redirect>`),
  };
}

/** Wurde der Anrufer wirklich mit jemandem verbunden? `DialBridged` ist die genaue Antwort (seit 2023). */
export function wurdeVerbunden(b: Record<string, unknown>): boolean {
  const brueck = String(b?.DialBridged ?? "").toLowerCase();
  if (brueck === "true") return true;
  if (brueck === "false") return false;
  const st = String(b?.DialCallStatus ?? "");
  return st === "completed" || st === "answered";
}

/** Die Rückfrage am Handy des Mitarbeiters: wer anruft, „Taste 1" zum Annehmen. */
export function twimlFrage(opts: { wer: string; anrufId: number | null; agentId: number; sprache?: Sprache; aktion?: string }): string {
  const q = new URLSearchParams({ ...(opts.anrufId ? { anruf: String(opts.anrufId) } : {}), agent: String(opts.agentId) });
  const ziel = `${absoluteUrl(opts.aktion ?? "/api/fiaon/telefon/hotline/annehmen")}?${q.toString()}`;
  return twiml(`<Gather numDigits="1" timeout="7" action="${esc(ziel)}" method="POST">
    <Say language="de-DE" voice="Polly.Vicki-Neural">FIAON-Hotline. Anruf von ${esc(opts.wer)}.${opts.sprache === "en" ? " Der Anrufer spricht Englisch." : ""} Zum Annehmen drücken Sie die 1.</Say>
  </Gather>
  <Hangup/>`);
}

// ═══════════════════════════════════════════════════════════════════════════
// „ÜBER MEIN HANDY ANRUFEN" (Handy-Brücke)
//
// Die Plattform ruft zuerst das Handy des Mitarbeiters an. Er nimmt ab, drückt
// die 1 — dann wählt Twilio den Kunden mit der FIAON-Nummer seines Landes.
// Ton wie ein normales Handygespräch, auch bei schlechtem WLAN. Aufnahme,
// Mailbox-Erkennung, Status und Akte laufen über dieselben Rückrufe wie beim
// Browser-Telefon (`twimlAusgehend`, `?anruf=`).
// Die „1" ist Pflicht: Sonst würde bei verpasstem Anruf die private Mailbox
// des Mitarbeiters abnehmen — und der Kunde spräche mit ihr.
// ═══════════════════════════════════════════════════════════════════════════
export function twimlBrueckeFrage(opts: { wen: string; anrufId: number }): string {
  const ziel = `${absoluteUrl("/api/fiaon/telefon/bruecke/los")}?anruf=${opts.anrufId}`;
  return twiml(`<Gather numDigits="1" timeout="8" action="${esc(ziel)}" method="POST">
    <Say language="de-DE" voice="Polly.Vicki-Neural">FIAON. Ich verbinde dich mit ${esc(opts.wen)}. Drück die 1 zum Wählen.</Say>
  </Gather>
  <Say language="de-DE" voice="Polly.Vicki-Neural">Keine Taste gedrückt. Der Anruf wird beendet.</Say>
  <Hangup/>`);
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE WARTESCHLEIFE (E-585 Nachtrag 3)
//
// Ablauf: Ansage → Sprachwahl → <Enqueue> (Musik + Sätze aus /ton/warten_<sprache>_<n>.wav)
// → gleichzeitig ein eigener Ruf an jedes Ziel (REST) → wer zuerst annimmt, holt
// den Anrufer ab → niemand nimmt an (alle Rufe vorbei) oder 80 Sekunden um → <Leave/>
// → Mailbox. Der Zustand steht in fiaon_calls.hotline_beine (JSONB):
//   { gestartet, bereit, fehl, beine:[{sid,art,agentId}], ende:[sid…], angenommen, angenommen_sid, angenommen_um, sprache }
// ═══════════════════════════════════════════════════════════════════════════

/** So lange klingelt jedes Telefon im Team (Sekunden). */
export const HOTLINE_KLINGEL_SEK = 30;
/** Länger wartet niemand in der Schleife — danach die Mailbox. */
export const HOTLINE_WARTE_MAX_SEK = 80;
/** Die Warteschleife besteht aus Teilen dieser Länge (Musik läuft über die Teile weiter). */
export const WARTE_TEIL_SEK = 15;
/** So viele Teile gibt es je Sprache (warten_de_1 … warten_de_6). Danach wiederholen sich 3–6. */
export const WARTE_TEILE = 6;

/** Ist die Warteschleife an? Notschalter: ENV HOTLINE_WARTESCHLEIFE=aus. */
export function warteschleifeAn(): boolean {
  return String(process.env.HOTLINE_WARTESCHLEIFE || "").trim().toLowerCase() !== "aus";
}

export const schlangeName = (anrufId: number) => `hotline-${anrufId}`;

/** Welcher Teil der Warteschleife läuft nach `wartezeit` Sekunden? (1 … WARTE_TEILE) */
export function warteTeil(wartezeit: number): number {
  const k = Math.max(0, Math.round((Number(wartezeit) || 0) / WARTE_TEIL_SEK));
  return k < WARTE_TEILE ? k + 1 : 3 + ((k - WARTE_TEILE) % (WARTE_TEILE - 2));
}

/** Der Anrufer stellt sich in seine eigene Schlange; Twilio fragt /hotline/warten nach der Musik. */
export function twimlEnqueue(opts: { anrufId: number; sprache: Sprache }): string {
  const q = `anruf=${opts.anrufId}&sprache=${opts.sprache}`;
  return `<Enqueue waitUrl="${esc(`${absoluteUrl("/api/fiaon/telefon/hotline/warten")}?${q}`)}" waitUrlMethod="POST"
           action="${esc(`${absoluteUrl("/api/fiaon/telefon/hotline/nach-warten")}?${q}`)}" method="POST">${schlangeName(opts.anrufId)}</Enqueue>`;
}

export interface BeineStand {
  gestartet?: number; bereit?: boolean; fehl?: number;
  beine?: { sid: string; art: string; agentId: number }[]; ende?: string[];
  angenommen?: number | null; angenommen_sid?: string | null; angenommen_um?: string | null; sprache?: Sprache;
}

/** Sind alle Rufe an das Team vorbei, ohne dass jemand angenommen hat? */
export function alleRufeVorbei(hb: BeineStand | null | undefined): boolean {
  if (!hb || hb.angenommen != null || !hb.bereit) return false;
  const vorbei = new Set((hb.ende ?? []).map(String)).size + (Number(hb.fehl) || 0);
  return vorbei >= (Number(hb.gestartet) || 0);
}

/**
 * Was spielt die Warteschleife jetzt? Musik-Teil — oder <Leave/>, wenn niemand mehr klingelt,
 * die Höchstzeit um ist oder die Rufe nie gestartet sind (dann übernimmt die Mailbox).
 */
export function twimlWarten(opts: { wartezeit: number; sprache: Sprache; hb: BeineStand | null | undefined }): string {
  const t = Number(opts.wartezeit) || 0;
  const hb = opts.hb;
  const angenommen = hb?.angenommen != null;
  const haengt = !angenommen && (!hb || !hb.bereit) && t >= 20;
  if (!angenommen && (t >= HOTLINE_WARTE_MAX_SEK || alleRufeVorbei(hb) || haengt)) return twiml("<Leave/>");
  return twiml(`<Play>${esc(absoluteUrl(`/ton/warten_${opts.sprache}_${warteTeil(t)}.wav`))}</Play>`);
}

/** Der Mitarbeiter holt den Anrufer aus der Schlange. Klappt es nicht sofort (Schlange noch leer), bis zu 3 Versuche. */
export function dialZurSchlange(opts: { anrufId: number; versuch?: number }): string {
  const versuch = opts.versuch ?? 1;
  const aktion = `${absoluteUrl("/api/fiaon/telefon/hotline/bein-dial")}?anruf=${opts.anrufId}&versuch=${versuch}`;
  return `<Dial action="${esc(aktion)}" method="POST"><Queue>${schlangeName(opts.anrufId)}</Queue></Dial>`;
}
export const twimlZurSchlange = (opts: { anrufId: number; versuch?: number }) => twiml(dialZurSchlange(opts));

/**
 * Die Hotline verbindet: Warteschleife (Standard) oder — Notschalter / ohne Anruf-Zeile — der alte <Dial>.
 * Gibt `beineStarten` zurück: NACH dem Senden der Antwort aufrufen (erst steht der Anrufer in der
 * Schlange, dann klingeln die Telefone — so kann niemand eine leere Schlange abholen).
 */
export async function hotlineVerbinden(opts: {
  anrufId: number | null; anrufer: string; hotlineNummer: string; sprache: Sprache;
  aufnahmeCallback: string; vorspann?: string; lauf?: Lauf; ziele?: Ziel[];
  /** Nur auf dem Weg OHNE Warteschleife (Mailbox, alter <Dial>) — z. B. der englische Aufnahme-Hinweis. */
  vorspannOhneSchleife?: string;
}): Promise<{ xml: string; ziele: Ziel[]; weg: "warteschleife" | "dial" | "mailbox"; beineStarten?: () => Promise<void> }> {
  const lauf = opts.lauf ?? sqlPool;
  const ziele = opts.ziele ?? await hotlineZiele(lauf);
  const vorspann = opts.vorspann ? `${opts.vorspann}\n  ` : "";
  const ohneSchleife = `${vorspann}${opts.vorspannOhneSchleife ? `${opts.vorspannOhneSchleife}\n  ` : ""}`;
  if (!ziele.length) {
    return { ziele, weg: "mailbox", xml: twiml(`${ohneSchleife}${twimlMailbox({ anrufId: opts.anrufId, sprache: opts.sprache })}`) };
  }
  if (warteschleifeAn() && opts.anrufId) {
    const stand: BeineStand = { gestartet: ziele.length, bereit: false, fehl: 0, beine: [], ende: [], angenommen: null, sprache: opts.sprache };
    const [ok] = (await lauf`
      UPDATE fiaon_calls SET hotline_beine = ${lauf.json(stand as any)}, updated_at = NOW()
       WHERE id = ${opts.anrufId} AND richtung = 'eingehend'
       RETURNING id
    `.catch((e) => { console.error("[HOTLINE] Warteschleife nicht vorbereitet:", e); return []; })) as any[];
    if (ok) {
      const anrufId = opts.anrufId;
      return {
        ziele, weg: "warteschleife",
        xml: twiml(`${vorspann}${twimlEnqueue({ anrufId, sprache: opts.sprache })}`),
        beineStarten: () => hotlineBeineStarten({ ...opts, anrufId, ziele, lauf }),
      };
    }
  }
  const k = await twimlKlingeln({ ...opts, vorspann: ohneSchleife.trim() || undefined, runde: 1, lauf });
  return { xml: k.xml, ziele: k.ziele, weg: k.ziele.length ? "dial" : "mailbox" };
}

/** Jedes Telefon im Team bekommt seinen eigenen Ruf. Die Kennungen landen in hotline_beine. */
export async function hotlineBeineStarten(opts: {
  anrufId: number; anrufer: string; hotlineNummer: string; sprache: Sprache; ziele: Ziel[]; lauf?: Lauf;
}): Promise<void> {
  const lauf = opts.lauf ?? sqlPool;
  const { twilioClient } = await import("./fiaon-aras-twilio-client");
  const client = await twilioClient();
  const von = /^\+[1-9]\d{6,15}$/.test(opts.hotlineNummer) ? opts.hotlineNummer : String(process.env.TWILIO_CALLER_ID || "");
  const q = (pfad: string, extra: Record<string, string>) =>
    `${absoluteUrl(pfad)}?${new URLSearchParams({ anruf: String(opts.anrufId), sprache: opts.sprache, ...extra }).toString()}`;
  const ergebnisse = await Promise.allSettled(opts.ziele.map(async (z) => {
    const an = z.art === "browser"
      // Die Parameter reisen im „To" mit und stehen im Browser in customParameters (wie bei <Parameter>).
      ? `client:agent-${z.agentId}?${new URLSearchParams({ anrufer: opts.anrufer, hotline: "1", sprache: opts.sprache, anruf: String(opts.anrufId) }).toString()}`
      : String(z.nummer);
    const ruf = await client.calls.create({
      to: an, from: von,
      url: q("/api/fiaon/telefon/hotline/bein", { agent: String(z.agentId), art: z.art }), method: "POST",
      timeout: HOTLINE_KLINGEL_SEK,
      statusCallback: q("/api/fiaon/telefon/hotline/bein-ende", { agent: String(z.agentId) }),
      statusCallbackEvent: ["completed"], statusCallbackMethod: "POST",
    } as any);
    return { sid: String(ruf.sid), art: z.art, agentId: z.agentId };
  }));
  const beine = ergebnisse.filter((e) => e.status === "fulfilled").map((e) => (e as PromiseFulfilledResult<any>).value);
  const fehl = ergebnisse.length - beine.length;
  for (const e of ergebnisse) if (e.status === "rejected") console.error("[HOTLINE] Ruf nicht gestartet:", String((e as any).reason?.message ?? e.reason).slice(0, 200));
  await lauf`
    UPDATE fiaon_calls
       SET hotline_beine = COALESCE(hotline_beine, '{}'::jsonb) || ${lauf.json({ beine, fehl, bereit: true } as any)},
           updated_at = NOW()
     WHERE id = ${opts.anrufId}
  `;
  // Hat in der Zwischenzeit schon jemand angenommen, klingeln die übrigen nicht weiter.
  const [c] = (await lauf`SELECT hotline_beine FROM fiaon_calls WHERE id = ${opts.anrufId}`.catch(() => [])) as any[];
  const hb = c?.hotline_beine as BeineStand | undefined;
  if (hb?.angenommen != null) await hotlineBeineBeenden(opts.anrufId, hb.angenommen_sid ?? null, lauf);
  console.log(`[HOTLINE] Anruf #${opts.anrufId}: ${beine.length} Rufe gestartet${fehl ? `, ${fehl} gescheitert` : ""} (${opts.ziele.map((z) => `${z.art}:${z.agentId}`).join(",")})`);
}

/** Alle noch klingelnden Rufe beenden — außer dem, der angenommen hat. */
export async function hotlineBeineBeenden(anrufId: number, ausser: string | null, lauf: Lauf = sqlPool): Promise<void> {
  const [c] = (await lauf`SELECT hotline_beine FROM fiaon_calls WHERE id = ${anrufId}`.catch(() => [])) as any[];
  const hb = (c?.hotline_beine ?? null) as BeineStand | null;
  if (!hb?.beine?.length) return;
  const vorbei = new Set((hb.ende ?? []).map(String));
  const offen = hb.beine.map((b) => String(b.sid)).filter((sid) => sid && sid !== ausser && !vorbei.has(sid));
  if (!offen.length) return;
  const { twilioClient } = await import("./fiaon-aras-twilio-client");
  const client = await twilioClient();
  await Promise.allSettled(offen.map(async (sid) => {
    // „canceled" für klingelnde Rufe, „completed" für schon abgenommene (Rückfrage am Handy läuft).
    try { await client.calls(sid).update({ status: "canceled" } as any); }
    catch { await client.calls(sid).update({ status: "completed" } as any).catch(() => {}); }
  }));
}

/**
 * Wer zuerst annimmt, bekommt den Anrufer — genau einer (die Zeile wird nur geändert, solange
 * `angenommen` leer ist). Danach: Aufnahme am Anruf des Kunden starten, die anderen Rufe beenden.
 */
export async function hotlineAnnehmen(opts: { anrufId: number; agentId: number; beinSid: string; lauf?: Lauf }): Promise<boolean> {
  const lauf = opts.lauf ?? sqlPool;
  const marke = lauf.json({ angenommen: opts.agentId, angenommen_sid: opts.beinSid, angenommen_um: new Date().toISOString() } as any);
  const [c] = (await lauf`
    UPDATE fiaon_calls
       SET hotline_beine = hotline_beine || ${marke},
           agent_id = CASE WHEN ${opts.agentId} > 0 THEN ${opts.agentId} ELSE agent_id END,
           zuordnung_herkunft = 'angenommen', updated_at = NOW()
     WHERE id = ${opts.anrufId} AND richtung = 'eingehend' AND status = 'laeuft'
       AND hotline_beine IS NOT NULL AND (hotline_beine->>'angenommen') IS NULL
     RETURNING twilio_sid
  `.catch((e) => { console.error("[HOTLINE] annehmen:", e); return []; })) as any[];
  if (!c) return false;
  const anruferSid = String(c.twilio_sid || "");
  setImmediate(() => void (async () => {
    const { twilioClient } = await import("./fiaon-aras-twilio-client");
    const client = await twilioClient();
    // Die Aufnahme läuft am Anruf des KUNDEN (dieselbe Kennung wie die Zeile) — so findet
    // /telefon/aufnahme die Zeile wie bisher. Zwei Spuren: Kunde und Mitarbeiter.
    if (anruferSid) {
      await client.calls(anruferSid).recordings.create({
        recordingChannels: "dual",
        recordingStatusCallback: `${absoluteUrl("/api/fiaon/telefon/aufnahme")}?anruf=${opts.anrufId}`,
        recordingStatusCallbackEvent: ["completed"], recordingStatusCallbackMethod: "POST",
      } as any).catch((e: any) => console.error("[HOTLINE] Aufnahme nicht gestartet:", String(e?.message ?? e).slice(0, 200)));
    }
    await hotlineBeineBeenden(opts.anrufId, opts.beinSid, lauf);
  })().catch((e) => console.error("[HOTLINE] nach dem Annehmen:", e)));
  return true;
}
