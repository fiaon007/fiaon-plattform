// ═══════════════════════════════════════════════════════════════════════════
// DIE FIAON-HOTLINE (E-585, 17.12.2026)
//
// ── DER AUFTRAG ────────────────────────────────────────────────────────────
// Justin (17.12.): „Ruft man uns an, kommt ein super perfektes FIAON-Tonband
// und dann wird an einen verfügbaren Mitarbeiter weitergeleitet, noch besser
// aufs Handy." Und: „Wenn man anruft, muss es richtig cool sein — Herzlich
// willkommen bei FIAON Global, mit Musik im Hintergrund, 100 % Profi."
//
// ── DER WEG EINES ANRUFS ───────────────────────────────────────────────────
//   0. Studio-Ansage (Markenstimme Caspian + Musikbett, Datei in client/public/ton).
//      Sie enthält den Aufnahme-Hinweis — die Hotline zeichnet auf (wie bisher).
//   1. Der ZUSTÄNDIGE (fiaon-anruf-eingehend.ts, dazu FIAON Global über die
//      Firmen-/Mandatsnummer): im Browser, wenn sein Telefon offen ist — sonst
//      auf dem Handy, wenn er laut Arbeitszeit Dienst hat.
//   2. Das TEAM: jeder, dessen Telefon im Office offen ist, und wer laut
//      Arbeitszeit Dienst hat, auf dem Handy.
//   3. Niemand frei → Mailbox (Studio-Ansage) → Aufnahme → Abschrift →
//      Aufgabe im Office für den Zuständigen.
//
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

/** So lange klingelt es beim Zuständigen (Browser oder Handy). */
export const HOTLINE_STUFE1_SEK = 18;
/** So lange beim Team. Kürzer als die übliche Mailbox-Schwelle der Netze (~20–25 s). */
export const HOTLINE_STUFE2_SEK = 20;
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

/** Nur DACH-Handys klingeln lassen — dieselbe Grenze wie beim Wählen. */
export function handyNummer(roh: unknown): string | null {
  const n = nummerNormalisieren(String(roh ?? ""));
  return n && /^\+(49|43|41)\d{6,14}$/.test(n) ? n : null;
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
       AND a.active AND NOT COALESCE(a.is_test_account, FALSE)
       AND EXISTS (SELECT 1 FROM fiaon_praesenz p
                    WHERE p.agent_id = a.id AND p.zuletzt > NOW() - make_interval(days => ${HANDY_NUR_WENN_IM_OFFICE_TAGE}))
  `.catch(() => [])) as any[];
  return zeilen.map((z) => ({ agentId: Number(z.id), name: String(z.name ?? ""), handy: handyNummer(z.phone) }));
}

/** Echte, aktive Mitarbeiter, deren Telefon im Office gerade offen ist (Herzschlag ≤ 2 Min.). */
async function amRechner(lauf: Lauf): Promise<Set<number>> {
  const ids = await praesenteAgenten(120, lauf).catch(() => [] as number[]);
  if (!ids.length) return new Set();
  const echte = (await lauf`
    SELECT id FROM fiaon_agents
     WHERE id = ANY(${ids}::int[]) AND active AND NOT COALESCE(is_test_account, FALSE)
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
 * Wen lässt Stufe 1 bzw. 2 klingeln?
 * Browser, wenn das Telefon im Office offen ist. Handy nur, wenn derselbe
 * Mensch NICHT am Rechner ist und laut Arbeitszeit Dienst hat.
 */
export async function hotlineZiele(
  z: { agentId: number | null; weiterAn: { agentId: number }[] }, stufe: 1 | 2, lauf: Lauf = sqlPool,
  vorab?: { rechner?: Set<number>; dienst?: DienstMensch[] },
): Promise<Ziel[]> {
  const rechner = vorab?.rechner ?? await amRechner(lauf);
  const dienst = vorab?.dienst ?? await dienstJetzt(lauf);
  const ziele: Ziel[] = [];
  const schon = new Set<string>();
  const dazu = (z2: Ziel) => {
    const k = `${z2.art}:${z2.agentId}`;
    if (schon.has(k) || ziele.length >= MAX_ZIELE) return;
    schon.add(k); ziele.push(z2);
  };
  const mensch = (id: number) => {
    if (rechner.has(id)) { dazu({ art: "browser", agentId: id }); return; }
    const d = dienst.find((x) => x.agentId === id);
    if (d?.handy) dazu({ art: "handy", agentId: id, nummer: d.handy });
  };
  if (stufe === 1) {
    if (z.agentId != null) mensch(z.agentId);
    return ziele;
  }
  // Stufe 2: der Zuständige noch einmal, seine Vertretung, alle am Rechner, alle im Dienst.
  if (z.agentId != null) mensch(z.agentId);
  for (const w of z.weiterAn) mensch(Number(w.agentId));
  for (const id of Array.from(rechner)) mensch(id);
  for (const d of dienst) mensch(d.agentId);
  return ziele;
}

/** Ein <Dial> über die gegebenen Ziele. */
export function twimlDial(opts: {
  ziele: Ziel[]; sek: number; stufe: 1 | 2; anrufId: number | null;
  anrufer: string; hotlineNummer: string; aufnahmeCallback: string;
}): string {
  const q = (pfad: string, extra: Record<string, string> = {}) => {
    const p = new URLSearchParams({ ...(opts.anrufId ? { anruf: String(opts.anrufId) } : {}), ...extra });
    const s = p.toString();
    return absoluteUrl(pfad) + (s ? `?${s}` : "");
  };
  const nomen = opts.ziele.map((z) => z.art === "browser"
    ? `<Client><Identity>agent-${z.agentId}</Identity><Parameter name="anrufer" value="${esc(opts.anrufer)}"/><Parameter name="hotline" value="1"/></Client>`
    : `<Number url="${esc(q("/api/fiaon/telefon/hotline/frage", { agent: String(z.agentId) }))}" method="POST">${esc(z.nummer)}</Number>`);
  // callerId = unsere Hotline-Nummer: Das Handy des Mitarbeiters zeigt „FIAON" statt einer
  // fremden Kundennummer (Twilio gibt fremde Absender nicht mehr verlässlich durch). Wer
  // anruft, sagt die Rückfrage — und im Browser steht es über den Parameter „anrufer".
  const callerId = /^\+[1-9]\d{6,15}$/.test(opts.hotlineNummer) ? ` callerId="${esc(opts.hotlineNummer)}"` : "";
  return `<Dial timeout="${opts.sek}" answerOnBridge="true"${callerId}
        record="record-from-answer-dual"
        recordingStatusCallback="${esc(opts.aufnahmeCallback)}"
        action="${esc(q("/api/fiaon/telefon/eingehend/nach-dial", { stufe: String(opts.stufe) }))}"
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

/** Die Antwort auf den eingehenden Anruf: Ansage, dann die erste Stufe mit Zielen — oder gleich die Mailbox. */
export async function twimlHotlineStart(opts: {
  z: Zustaendigkeit; anrufId: number | null; anrufer: string; hotlineNummer: string;
  sprache: Sprache; aufnahmeCallback: string; lauf?: Lauf;
}): Promise<{ xml: string; stufe: 1 | 2 | 3; ziele: Ziel[] }> {
  const lauf = opts.lauf ?? sqlPool;
  const rechner = await amRechner(lauf);
  const dienst = await dienstJetzt(lauf);
  const begruessung = `<Play>${esc(tonUrl("begruessung", opts.sprache))}</Play>`;
  for (const stufe of [1, 2] as const) {
    const ziele = await hotlineZiele(opts.z, stufe, lauf, { rechner, dienst });
    if (ziele.length) {
      return {
        stufe, ziele,
        xml: twiml(`${begruessung}
  ${twimlDial({
    ziele, stufe, sek: stufe === 1 ? HOTLINE_STUFE1_SEK : HOTLINE_STUFE2_SEK, anrufId: opts.anrufId,
    anrufer: opts.anrufer, hotlineNummer: opts.hotlineNummer, aufnahmeCallback: opts.aufnahmeCallback,
  })}`),
      };
    }
  }
  return { stufe: 3, ziele: [], xml: twiml(`${begruessung}\n  ${twimlMailbox({ anrufId: opts.anrufId, sprache: opts.sprache })}`) };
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
export function twimlFrage(opts: { wer: string; anrufId: number | null; agentId: number }): string {
  const q = new URLSearchParams({ ...(opts.anrufId ? { anruf: String(opts.anrufId) } : {}), agent: String(opts.agentId) });
  const ziel = `${absoluteUrl("/api/fiaon/telefon/hotline/annehmen")}?${q.toString()}`;
  return twiml(`<Gather numDigits="1" timeout="7" action="${esc(ziel)}" method="POST">
    <Say language="de-DE" voice="Polly.Vicki-Neural">FIAON-Hotline. Anruf von ${esc(opts.wer)}. Zum Annehmen drücken Sie die 1.</Say>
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
