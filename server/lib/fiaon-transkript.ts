// ═══════════════════════════════════════════════════════════════════════════
// TRANSKRIPT UND ANRUF-ZUSAMMENFASSUNG
//
// Diese Datei ist die EINZIGE Stelle, die weiß, wer Audio in Text verwandelt.
// Ein Anbieterwechsel — von OpenAI zu Deepgram, Whisper lokal, was auch immer
// — betrifft `transkribiere()` und sonst nichts. Der Rest des Hauses kennt nur
// „gib mir Text zu dieser Aufnahme".
//
// ── ASYNCHRON UND FEHLERTOLERANT ───────────────────────────────────────────
// Eine Transkription dauert Minuten und kann scheitern (Aufnahme noch nicht
// fertig, Datei zu groß, Anbieter unerreichbar). Der ANRUF-DATENSATZ bleibt
// davon unberührt: Er trägt dann `transkript_status = 'fehlgeschlagen'` mit
// Grund und lässt sich per Knopf nachholen. Ein verlorenes Transkript ist
// ärgerlich; ein verlorener Anruf wäre ein Dokumentationsloch.
//
// ── DIE ZUSAMMENFASSUNG BESCHREIBT, SIE RÄT NICHT ──────────────────────────
// „Der Kunde wirkte zahlungsunwillig, empfehle härteres Nachfassen" ist keine
// Zusammenfassung, sondern eine Unterstellung mit Handlungsanweisung. Der
// Systemprompt verbietet Bewertungen und Empfehlungen ausdrücklich; der
// Ausgabefilter aus fiaon-mail-ki.ts fängt zusätzlich die Compliance-Begriffe.
// ═══════════════════════════════════════════════════════════════════════════

import { sqlPool } from "./db-pool";
import { entschaerfen } from "./fiaon-mail-ki";
import { openaiFetch, kiPausiert, kiPauseLesen, kiPauseMeldung, istKiPause } from "./fiaon-ki-pause";

type Lauf = typeof sqlPool;

/** Der Grund, wenn der Kunde der Aufzeichnung widersprochen hat — dann gibt es kein Transkript. */
export const WIDERSPRUCH_GRUND = "Der Kunde hat der Aufzeichnung widersprochen — kein Transkript, keine Zusammenfassung.";

export function transkriptKonfiguriert(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

/**
 * E-611 (21.12.2026): Liegt diese Aufnahme wirklich bei Twilio? Beim Abholen gehen die Zugangsdaten des Twilio-Kontos mit —
 * VORHER an jede Adresse, die in recording_url stand, und dorthin schrieb der öffentliche Rückruf /telefon/aufnahme alles, was
 * ankam. NACHHER nur https://api.twilio.com (ohne eigenen Port, ohne Zugangsdaten in der Adresse); gemessen am 21.12.2026: alle
 * gespeicherten Aufnahmen liegen dort. Rein.
 */
export function istTwilioAufnahme(adresse: unknown): boolean {
  try {
    const u = new URL(String(adresse ?? "").trim());
    return u.protocol === "https:" && u.hostname === "api.twilio.com" && !u.port && !u.username && !u.password;
  } catch { return false; }
}

/**
 * Audio → Text.
 *
 * @param quelle URL der Aufnahme (Twilio liefert sie als MP3/WAV).
 * @param opts.sprache „de“ (Vorgabe) oder „erkennen“ — dann hört Whisper die Sprache selbst heraus (E-611: englische Leads).
 */
export async function transkribiere(
  quelle: string, opts: { sprache?: "de" | "erkennen" } = {},
): Promise<{ ok: boolean; text?: string; grund?: string; pause?: boolean }> {
  if (!transkriptKonfiguriert()) {
    return { ok: false, grund: "Für die Transkription fehlt der Schlüssel OPENAI_API_KEY." };
  }
  if (!istTwilioAufnahme(quelle)) {
    return { ok: false, grund: "Die Aufnahme liegt nicht bei Twilio — sie wird nicht abgeholt." };
  }
  try {
    // Twilio-Aufnahmen liegen hinter Basic-Auth des Kontos.
    const kopf: Record<string, string> = {};
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      const b64 = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
      kopf.Authorization = `Basic ${b64}`;
    }
    const audio = await fetch(quelle, { headers: kopf, signal: AbortSignal.timeout(60_000) });
    if (!audio.ok) return { ok: false, grund: `Aufnahme nicht abrufbar (HTTP ${audio.status}).` };
    const bytes = Buffer.from(await audio.arrayBuffer());
    // 25 MB ist die Grenze der API. Bei 60 Minuten Höchstdauer und MP3 wird
    // sie nicht erreicht — die Prüfung steht trotzdem hier, weil eine
    // überschrittene Grenze sonst als unverständlicher Fehler ankäme.
    if (bytes.length > 25 * 1024 * 1024) {
      return { ok: false, grund: "Die Aufnahme ist größer als 25 MB und lässt sich nicht am Stück transkribieren." };
    }

    const form = new FormData();
    form.append("file", new Blob([bytes], { type: "audio/mpeg" }), "anruf.mp3");
    form.append("model", "whisper-1");
    if (opts.sprache !== "erkennen") form.append("language", "de");
    const res = await openaiFetch("transkript", "/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(180_000),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, grund: `Transkription abgelehnt (HTTP ${res.status})${text ? `: ${text.slice(0, 160)}` : ""}` };
    }
    const json = (await res.json()) as any;
    const text = String(json?.text ?? "").trim();
    if (!text) return { ok: false, grund: "Die Transkription war leer — vermutlich eine stumme Aufnahme." };
    return { ok: true, text };
  } catch (err) {
    if (istKiPause(err)) return { ok: false, grund: String((err as Error).message), pause: true }; // E-246
    return { ok: false, grund: `Transkription fehlgeschlagen: ${err instanceof Error ? err.message : String(err)}` };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS GESPRÄCHSPROTOKOLL (E-595, 18.12.2026)
// Justin: „Nach dem Call soll das gesamte Gespräch in die Akte (KI soll es aufarbeiten), damit man immer 100 % genau
// weiß, was zuletzt mit ihm gesprochen wurde — daraus könnten sich auch Aufgaben ergeben.“
// Vorher: 3–5 Sätze. Jetzt ein Protokoll (Worum, wichtige Punkte, Zusagen, nächster Schritt) und bis zu drei Aufgaben
// für FIAON — nur, was im Gespräch ausdrücklich vereinbart wurde. Die Abschrift selbst steht weiter vollständig am Anruf.
// ═══════════════════════════════════════════════════════════════════════════
const SYSTEM_ZUSAMMENFASSUNG = `Du schreibst das Protokoll eines Telefongesprächs zwischen einem FIAON-Mitarbeiter und einem Kunden oder Klienten.

DU BESCHREIBST NUR, WAS GESAGT WURDE. Keine Bewertung, keine Empfehlung, keine Vermutung über Absichten oder Zahlungsfähigkeit.

Antworte NUR mit JSON in genau dieser Form:
{
  "worum": "1 bis 3 Sätze: Worum ging es?",
  "punkte": ["die wichtigen Inhalte und Fakten aus dem Gespräch, je ein kurzer Satz, höchstens 8"],
  "zusagen": ["wer hat was bis wann zugesagt — je ein Satz, nur wenn es Zusagen gab"],
  "naechster_schritt": "der ausdrücklich vereinbarte nächste Schritt, sonst leer",
  "aufgaben": [{"titel": "eine Aufgabe für FIAON (nicht für den Kunden), als kurzer Auftrag", "faellig": "YYYY-MM-DD oder leer"}]
}

AUFGABEN: höchstens 3, nur was FIAON laut Gespräch tun soll (z. B. „Unterlagen an Herrn X schicken“, „Rückruf am Freitag“). Keine erfundenen Aufgaben; gibt es keine, ist die Liste leer. Ein Datum nur, wenn es im Gespräch genannt wurde.

VERBOTEN:
- Bewertungen ("wirkte unsicher", "scheint zahlungsunwillig")
- Empfehlungen ("sollte härter nachgefasst werden")
- Erfundene Details, die nicht im Transkript stehen
- Die Wörter Beratung, Berater, beraten
- Aussagen über Limits, Bewilligungen oder Kreditzusagen

Ist das Transkript unverständlich oder zu kurz: {"worum": "Das Gespräch war zu kurz oder zu undeutlich für eine Zusammenfassung.", "punkte": [], "zusagen": [], "naechster_schritt": "", "aufgaben": []}`;

export interface GespraechsAufgabe { titel: string; faellig: string | null }

/** Das Protokoll als Text für Akte und Anruf (die Spalte `zusammenfassung`). */
export function protokollText(j: { worum?: unknown; punkte?: unknown; zusagen?: unknown; naechster_schritt?: unknown }): string {
  const liste = (x: unknown) => (Array.isArray(x) ? x : []).map((v) => String(v ?? "").trim()).filter(Boolean).slice(0, 8);
  const teile: string[] = [String(j.worum ?? "").trim()];
  const punkte = liste(j.punkte);
  if (punkte.length) teile.push(`Wichtige Punkte:\n${punkte.map((p) => `• ${p}`).join("\n")}`);
  const zusagen = liste(j.zusagen);
  if (zusagen.length) teile.push(`Zusagen:\n${zusagen.map((p) => `• ${p}`).join("\n")}`);
  const schritt = String(j.naechster_schritt ?? "").trim();
  if (schritt) teile.push(`Nächster Schritt: ${schritt}`);
  return teile.filter(Boolean).join("\n\n");
}

export async function zusammenfassen(
  transkript: string,
): Promise<{ ok: boolean; text?: string; aufgaben?: GespraechsAufgabe[]; grund?: string; pause?: boolean }> {
  if (!transkriptKonfiguriert()) return { ok: false, grund: "OPENAI_API_KEY fehlt." };
  if (transkript.trim().length < 40) {
    return { ok: true, text: "Das Gespräch war zu kurz oder zu undeutlich für eine Zusammenfassung.", aufgaben: [] };
  }
  try {
    const res = await openaiFetch("transkript", "/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        max_tokens: 900,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_ZUSAMMENFASSUNG },
          { role: "user", content: transkript.slice(0, 24_000) },
        ],
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) return { ok: false, grund: `Zusammenfassung abgelehnt (HTTP ${res.status}).` };
    const json = (await res.json()) as any;
    const roh = String(json?.choices?.[0]?.message?.content ?? "").trim();
    if (!roh) return { ok: false, grund: "Die Zusammenfassung war leer." };
    let j: any = null;
    try { j = JSON.parse(roh); } catch { j = null; }
    // Dieselbe Wand wie in der Mail-Zentrale — ein Prompt ist eine Bitte.
    if (!j || typeof j !== "object") return { ok: true, text: entschaerfen(roh).text, aufgaben: [] };
    const aufgaben: GespraechsAufgabe[] = (Array.isArray(j.aufgaben) ? j.aufgaben : [])
      .map((a: any) => ({
        titel: entschaerfen(String(a?.titel ?? "").trim()).text.slice(0, 160),
        faellig: /^\d{4}-\d{2}-\d{2}$/.test(String(a?.faellig ?? "")) ? String(a.faellig) : null,
      }))
      .filter((a: GespraechsAufgabe) => a.titel.length >= 4)
      .slice(0, 3);
    return { ok: true, text: entschaerfen(protokollText(j)).text, aufgaben };
  } catch (err) {
    if (istKiPause(err)) return { ok: false, grund: String((err as Error).message), pause: true }; // E-246
    return { ok: false, grund: `Zusammenfassung fehlgeschlagen: ${err instanceof Error ? err.message : String(err)}` };
  }
}

// „Da“ wird gemerkt, „nicht da“ nicht (die Tabelle kommt mit Migration 145). Gefragt wird im Katalog statt mit einer Abfrage, die
// scheitert: In einer Transaktion risse die sonst alles mit, was der Aufrufer schon getan hat.
let dialerTabelleDa = false;
/**
 * E-611: Kam dieser Anruf von Justins Anrufseite (/chef/s/global-anrufen)? Dann steht zu ihm eine Zeile in fiaon_dialer_anruf, und
 * Folgen (Aufgaben, Ergebnis, Rückruf, WhatsApp) bestimmt DIESE Seite — nicht zusätzlich die allgemeine Kette. Wirft nie.
 */
export async function istDialerAnruf(callId: number, lauf: Lauf = sqlPool): Promise<boolean> {
  if (!dialerTabelleDa) {
    const [t] = (await lauf`SELECT to_regclass('public.fiaon_dialer_anruf') IS NOT NULL AS da`.catch(() => [])) as any[];
    if (!t?.da) return false;
    dialerTabelleDa = true;
  }
  const [z] = (await lauf`SELECT 1 AS ja FROM fiaon_dialer_anruf WHERE call_id = ${callId} LIMIT 1`.catch(() => [])) as any[];
  return !!z;
}

/** E-611: Hat der Lead zu diesem Anruf auf Englisch angefragt? Nur bei einem Firmen-Lead — alle anderen Gespräche bleiben „de“. */
async function abschriftSprache(callId: number, lauf: Lauf): Promise<"de" | "erkennen"> {
  const [c] = (await lauf`SELECT to_jsonb(k)->>'firma_id' AS firma_id FROM fiaon_calls k WHERE k.id = ${callId}`.catch(() => [])) as any[];
  if (!c?.firma_id) return "de";
  const [z] = (await lauf`
    SELECT (a.text ~ '(^|\\n)Sprache:\\s*Englisch') AS englisch
      FROM (SELECT firma_id, anfrage_id FROM fiaon_lead_weg
            UNION SELECT firma_id, anfrage_id FROM fiaon_lead_takt
            UNION SELECT firma_id, anfrage_id FROM fiaon_lead_gespraech WHERE anfrage_id IS NOT NULL) x
      JOIN fiaon_anfragen a ON a.id = x.anfrage_id AND a.art = 'global'
     WHERE x.firma_id = ${Number(c.firma_id)}
     ORDER BY a.created_at DESC LIMIT 1`.catch(() => [])) as any[];
  return z?.englisch ? "erkennen" : "de";
}

/**
 * Der ganze Weg für einen Anruf: Aufnahme holen, transkribieren,
 * zusammenfassen, in die Akte schreiben.
 *
 * Wirft nie. Jeder Fehlerpfad hinterlässt einen nachvollziehbaren Zustand am
 * Anruf-Datensatz, aus dem sich der Vorgang wiederholen lässt.
 *
 * E-611: Ist der Anruf danach ENTSCHIEDEN (Protokoll da, gescheitert oder widersprochen), erfährt es Justins Anrufseite — sie liest
 * die Abschrift aus und schlägt Ergebnis, Rückruf und Aufgaben vor. Nicht bei „liegt noch“ (KI-Pause, läuft gerade): Dann kommt
 * derselbe Anruf über den Takt noch einmal hier vorbei. Das Anstoßen wird nicht abgewartet und kann die Kette nie stören.
 */
export async function anrufNachbereiten(
  callId: number, lauf: Lauf = sqlPool,
  /** nurOffen: nur greifen, wenn der Anruf noch 'offen' ist (oder 'laeuft' seit 15 Min.) — der Takt nimmt nie einen, der inzwischen fertig ist. */
  opts: { nurOffen?: boolean } = {},
): Promise<{ ok: boolean; grund?: string }> {
  const { liegt, ...erg } = await nachbereiten(callId, lauf, opts);
  if (!liegt) dialerAnstossen(callId);
  return erg;
}

/** Läuft nebenher und deshalb immer über den Pool — die Verbindung des Aufrufers kann längst zurückgegeben sein. */
function dialerAnstossen(callId: number): void {
  void (async () => {
    if (!(await istDialerAnruf(callId))) return;
    await (await import("./fiaon-global-dialer-ki")).firmenAnrufAuswerten(callId);
  })().catch((e) => console.error(`[TRANSKRIPT] Anrufseite, Anruf ${callId}:`, String((e as Error)?.message ?? e).slice(0, 200)));
}

/** `liegt` = der Anruf ist noch nicht entschieden (unbekannt, KI-Pause, wird gerade bearbeitet). */
async function nachbereiten(
  callId: number, lauf: Lauf, opts: { nurOffen?: boolean },
): Promise<{ ok: boolean; grund?: string; liegt?: boolean }> {
  const [c] = (await lauf`
    SELECT id, person_id, ref, recording_url, transkript, agent_id, transkript_status, ohne_aufzeichnung_am
      FROM fiaon_calls WHERE id = ${callId}
  `) as any[];
  if (!c) return { ok: false, grund: "Anruf nicht gefunden.", liegt: true };
  // ── DATENSCHUTZ (Nachprüfung 27.09.2026, E-246) ──────────────────────────
  // Hat der Kunde der Aufzeichnung widersprochen (ohne_aufzeichnung_am bzw.
  // transkript_status 'entfaellt'), wird NICHTS abgeschrieben, zusammengefasst
  // oder in die Akte geschrieben — egal, wer anstößt (Aufnahme-Rückruf von
  // Twilio, Takt, Knopf). Der Zustand bleibt, wie er ist. Vorher prüfte diese
  // Funktion das nicht; gemessen: 42 Anrufe mit Widerspruch stehen auf 'fertig'.
  if (c.ohne_aufzeichnung_am || c.transkript_status === "entfaellt") {
    return { ok: false, grund: WIDERSPRUCH_GRUND };
  }
  if (!c.recording_url && !c.transkript) {
    await lauf`
      UPDATE fiaon_calls SET transkript_status = 'fehlgeschlagen',
        transkript_grund = 'Zu diesem Anruf liegt keine Aufnahme vor.', updated_at = NOW()
      WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL AND transkript_status IS DISTINCT FROM 'entfaellt'
    `;
    return { ok: false, grund: "Keine Aufnahme vorhanden." };
  }

  // ── KI-PAUSE (27.09.2026, E-246): Der Anruf bleibt „offen" — transkriptLauf
  // (Takt transkript_nachholen, 10 Minuten) nimmt ihn nach dem Aktivieren.
  // Vorher wurde er „fehlgeschlagen" und nie wieder angefasst.
  const liegenLassen = async (grund: string) => {
    // Nie über einen Widerspruch schreiben ('entfaellt' bleibt 'entfaellt').
    await lauf`
      UPDATE fiaon_calls SET transkript_status = 'offen', transkript_grund = ${grund.slice(0, 300)}, updated_at = NOW()
       WHERE id = ${callId} AND transkript_status IS DISTINCT FROM 'entfaellt' AND ohne_aufzeichnung_am IS NULL`;
    return { ok: false, grund, liegt: true };
  };
  if (await kiPausiert()) return liegenLassen(kiPauseMeldung((await kiPauseLesen()).art));

  // Nachprüfung 27.09. (E-246): Anspruch atomar. Aufnahme-Rückruf, Takt und
  // Knopf können denselben Anruf gleichzeitig greifen — nur einer arbeitet
  // (sonst zweimal Whisper, zwei Aktenvermerke). Ein „laeuft", das seit 15 Min.
  // steht (Neustart mitten im Lauf), gilt als liegen geblieben.
  const [anspruch] = (await lauf`
    UPDATE fiaon_calls SET transkript_status = 'laeuft', updated_at = NOW()
     WHERE id = ${callId}
       AND (transkript_status IS DISTINCT FROM 'laeuft' OR updated_at < NOW() - INTERVAL '15 minutes')
       AND transkript_status IS DISTINCT FROM 'entfaellt' AND ohne_aufzeichnung_am IS NULL
       AND (${!opts.nurOffen}::boolean OR transkript_status = 'offen' OR transkript_status = 'laeuft')
    RETURNING id`) as any[];
  if (!anspruch) return { ok: false, grund: "Dieser Anruf wird gerade schon nachbereitet.", liegt: true };

  let text = c.transkript as string | null;
  if (!text) {
    const t = await transkribiere(String(c.recording_url), { sprache: await abschriftSprache(callId, lauf) });
    if (!t.ok && t.pause) return liegenLassen(t.grund ?? "KI pausiert");
    if (!t.ok) {
      await lauf`
        UPDATE fiaon_calls SET transkript_status = 'fehlgeschlagen', transkript_grund = ${t.grund ?? null},
          updated_at = NOW()
         WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL AND transkript_status IS DISTINCT FROM 'entfaellt'
      `;
      return { ok: false, grund: t.grund };
    }
    text = t.text!;
    // Nachbesserung 27.09. (E-246): Der Widerspruch kann WÄHREND Whisper
    // kommen (Twilio schickt den Aufnahme-Rückruf, sobald die Aufnahme
    // gestoppt ist). Dann wird der Text NICHT gespeichert und NICHT an die
    // Zusammenfassung geschickt.
    const [gespeichert] = (await lauf`
      UPDATE fiaon_calls SET transkript = ${text}, updated_at = NOW()
       WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL AND transkript_status IS DISTINCT FROM 'entfaellt'
      RETURNING id`) as any[];
    if (!gespeichert) return { ok: false, grund: WIDERSPRUCH_GRUND };
  }

  // Unmittelbar vor der Zusammenfassung noch einmal: kein Text eines
  // Anrufs mit Widerspruch geht an OpenAI.
  const [frisch] = (await lauf`
    SELECT id FROM fiaon_calls
     WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL AND transkript_status IS DISTINCT FROM 'entfaellt'`) as any[];
  if (!frisch) return { ok: false, grund: WIDERSPRUCH_GRUND };

  const z = await zusammenfassen(text);
  if (!z.ok && z.pause) return liegenLassen(z.grund ?? "KI pausiert"); // das Transkript ist gespeichert, nur die Zusammenfassung wartet
  if (!z.ok) {
    // Das Transkript ist da — nur die Zusammenfassung fehlt. Der Zustand sagt
    // das genau, statt beides als gescheitert zu markieren.
    await lauf`
      UPDATE fiaon_calls SET transkript_status = 'fehlgeschlagen',
        transkript_grund = ${`Transkript liegt vor, Zusammenfassung fehlgeschlagen: ${z.grund}`},
        updated_at = NOW()
       WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL AND transkript_status IS DISTINCT FROM 'entfaellt'
    `;
    return { ok: false, grund: z.grund };
  }

  const fassung = z.text ?? "";
  const [gesetzt] = (await lauf`
    UPDATE fiaon_calls SET zusammenfassung = ${fassung}, transkript_status = 'fertig',
      transkript_grund = NULL, updated_at = NOW()
     WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL AND transkript_status IS DISTINCT FROM 'entfaellt'
    RETURNING id
  `) as any[];
  // Widerspruch kam während der Nachbereitung: nichts in die Akte.
  if (!gesetzt) return { ok: false, grund: WIDERSPRUCH_GRUND };

  // In die Akte — dort, wo der nächste Kollege ohnehin nachliest (E-595: auch ins Global-Mandat, dazu Aufgaben).
  await anrufInDieAkte(callId, lauf).catch((e) => console.error("[TRANSKRIPT] Akte:", e));
  await anrufAufgabenAnlegen(callId, z.aufgaben ?? [], lauf).catch((e) => console.error("[TRANSKRIPT] Aufgaben:", e));
  return { ok: true };
}

const dauerText = (sek: unknown) => { const n = Number(sek) || 0; return n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")} Min.` : `${n} Sek.`; };
const berlinDatum = (v: unknown) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(v as any || Date.now()));

/**
 * Das fertige Protokoll eines Anrufs in die Akte schreiben — einmal je Anruf (Marke „(Anruf #id“).
 * Akte = fiaon_contact_log der Bestellung/des Mandats; bei FIAON Global zusätzlich der interne Verlauf des Mandats.
 * Ohne Akte (unbekannte Nummer) passiert nichts — nach dem Zuordnen ruft /telefon/:id/zuordnen diese Funktion.
 */
export async function anrufInDieAkte(callId: number, lauf: Lauf = sqlPool): Promise<boolean> {
  const [c] = (await lauf`
    SELECT c.id, c.ref, c.agent_id, c.zusammenfassung, c.beginn, c.dauer_sek, c.richtung, c.transkript_status, c.ohne_aufzeichnung_am, c.firma_id,
           COALESCE(NULLIF(a.first_name, ''), a.name) AS agent_name
      FROM fiaon_calls c LEFT JOIN fiaon_agents a ON a.id = c.agent_id WHERE c.id = ${callId}`) as any[];
  if (!c || (!c.ref && !c.firma_id) || !c.zusammenfassung || c.ohne_aufzeichnung_am || c.transkript_status !== "fertig") return false;
  const marke = `(Anruf #${c.id} · ${berlinDatum(c.beginn)} · ${c.richtung === "eingehend" ? "eingehend" : "ausgehend"} · ${dauerText(c.dauer_sek)})`;
  // E-595: Firmen-Lead (FIAON Global) — das Protokoll in den Firmenverlauf, genau einmal.
  // E-611, vorher → nachher: art 'anruf' mit ergebnis 'protokoll' → eigene art 'protokoll' ohne Ergebnis. Die Zeile kommt Sekunden bis
  // Tage nach dem Ergebnis-Klick und war dann „der jüngste Anruf“: Der Nachfass lief trotz „Interesse“ weiter, die Stand-Leiste
  // zeigte „protokoll“, jeder Anruf zählte doppelt. Ihre Zeit ist jetzt der BEGINN des Gesprächs statt „jetzt“ — sie steht im Verlauf
  // da, wo gesprochen wurde, und ein spätes Protokoll (KI-Pause) sieht nicht aus wie eine Reaktion auf eine neuere Nachricht.
  if (c.firma_id) {
    const [fda] = (await lauf`SELECT 1 FROM fiaon_firmen_log WHERE firma_id = ${c.firma_id} AND notiz LIKE ${`%(Anruf #${c.id} ·%`} LIMIT 1`.catch(() => [])) as any[];
    if (!fda) {
      await lauf`
        INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz, created_at)
        VALUES (${c.firma_id}, ${c.agent_id}, ${c.agent_name ?? "System"}, 'protokoll', NULL,
                ${`Telefonat — automatisch protokolliert:\n${c.zusammenfassung}\n\n${marke}`}, COALESCE(${c.beginn}::timestamptz, NOW()))`.catch((e) => console.error("[TRANSKRIPT] Firmenverlauf:", String(e).slice(0, 160)));
      await lauf`UPDATE fiaon_firmen_leads SET letzter_kontakt = GREATEST(COALESCE(letzter_kontakt, '-infinity'::timestamptz), ${c.beginn}::timestamptz), updated_at = NOW() WHERE id = ${c.firma_id}`.catch(() => {});
    }
    if (!c.ref) return true;
  }
  const [schon] = (await lauf`SELECT 1 FROM fiaon_contact_log WHERE ref = ${c.ref} AND note LIKE ${`%(Anruf #${c.id} ·%`} LIMIT 1`.catch(() => [])) as any[];
  if (!schon) {
    await lauf`
      INSERT INTO fiaon_contact_log (ref, agent_id, agent_name, type, note, created_at)
      VALUES (${c.ref}, ${c.agent_id}, 'System', 'system',
              ${`Anruf-Zusammenfassung, automatisch erstellt:\n${c.zusammenfassung}\n\n${marke}`}, NOW())
    `.catch(() => {});
  }
  const [mandat] = (await lauf`SELECT ref FROM fiaon_global_auftraege WHERE ref = ${c.ref} LIMIT 1`.catch(() => [])) as any[];
  if (mandat) {
    const [da] = (await lauf`SELECT 1 FROM fiaon_global_verlauf WHERE ref = ${c.ref} AND text LIKE ${`%(Anruf #${c.id} ·%`} LIMIT 1`.catch(() => [])) as any[];
    if (!da) {
      const { verlaufSchreiben } = await import("./fiaon-global-bereich");
      await verlaufSchreiben(String(c.ref), { art: "notiz", sichtbar: false, agentId: c.agent_id != null ? Number(c.agent_id) : null,
        text: `Telefonat — automatisch protokolliert:\n${c.zusammenfassung}\n\n${marke}` });
    }
  }
  return true;
}

/** Nächster Werktag in Berlin (YYYY-MM-DD) — für Aufgaben ohne genanntes Datum. */
function naechsterWerktag(): string {
  const teile = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const w = (t: string) => Number(teile.find((p) => p.type === t)?.value);
  const d = new Date(Date.UTC(w("year"), w("month") - 1, w("day") + 1));
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Die Aufgaben aus dem Gespräch als Office-Aufgaben für den, der telefoniert hat (je Aufgabe einmal: Schlüssel anruf:<id>:<n>).
 * E-611: Hat der Inhaber telefoniert, kommen sie auf SEIN Brett — vorher bekam sie der erste Vertriebsleiter, weil Justins Konto als
 * Testkonto in keiner Zuteilung vorkommt. Bei einem Anruf von Justins Anrufseite legt diese Funktion NICHTS an: Dort liest die Seite
 * selbst die Aufgaben aus dem Gespräch (sonst stünde jede doppelt da).
 */
export async function anrufAufgabenAnlegen(callId: number, aufgaben: GespraechsAufgabe[], lauf: Lauf = sqlPool): Promise<number> {
  if (!aufgaben.length) return 0;
  const [c] = (await lauf`
    SELECT id, person_id, ref, agent_id, status, beginn, LENGTH(COALESCE(transkript, '')) AS laenge, zusammenfassung, firma_id
      FROM fiaon_calls WHERE id = ${callId}`) as any[];
  // Nur echte Gespräche: keine Mailbox-Nachricht (die hat ihren eigenen Rückruf-Auftrag), keine Zwei-Satz-Anrufe.
  if (!c?.agent_id || c.status === "verpasst" || Number(c.laenge) < 300) return 0;
  if (await istDialerAnruf(callId, lauf)) return 0;
  const { istInhaberKonto } = await import("./fiaon-inhaber-konto");
  const inhaber = await istInhaberKonto(Number(c.agent_id), lauf);
  const link = await aufgabenLink(c, inhaber, lauf);
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  let n = 0;
  for (let i = 0; i < aufgaben.length; i++) {
    const a = aufgaben[i];
    await auftragFuerKunden({
      personId: c.person_id != null ? Number(c.person_id) : null, ref: c.ref ?? null,
      titel: `Aus dem Telefonat: ${a.titel}`.slice(0, 200),
      text: [`Aus dem Gespräch vom ${berlinDatum(c.beginn)} (Anruf #${c.id}), automatisch erkannt.`, "", String(c.zusammenfassung ?? "").slice(0, 1500)].join("\n"),
      faelligAm: a.faellig ?? naechsterWerktag(), dringend: false, schluessel: `anruf:${c.id}:${i + 1}`,
      bereich: "sonstiges", quelle: "telefon", autorName: "Gesprächsprotokoll (KI)",
      link,
      ...(inhaber ? { anBetreiber: true } : { agentId: Number(c.agent_id) }),
      anlageText: "Aus dem Gesprächsprotokoll: Die KI hat diese Aufgabe im Telefonat erkannt.",
    } as any).then(() => { n++; }).catch((e: unknown) => console.error("[TRANSKRIPT] Aufgabe:", e));
  }
  return n;
}

/**
 * Wohin die Aufgabe führt: zur Akte; ohne Akte zur Lead-Karte — für den Inhaber auf seiner Anrufseite (nur Leads von FIAON Global
 * stehen dort), sonst im Raum Firmen. Vorher führte eine Aufgabe zu einem Lead nur auf die Startseite.
 */
async function aufgabenLink(c: { ref?: unknown; firma_id?: unknown }, inhaber: boolean, lauf: Lauf): Promise<string> {
  if (c.ref) return `/akte/${encodeURIComponent(String(c.ref))}`;
  const firmaId = Number(c.firma_id) || 0;
  if (!firmaId) return "/agent";
  if (inhaber) {
    const [f] = (await lauf`
      SELECT (global_am IS NOT NULL OR COALESCE(quelle, '') = 'global') AS global FROM fiaon_firmen_leads WHERE id = ${firmaId}`.catch(() => [])) as any[];
    if (f?.global) return `/chef/s/global-anrufen?lead=k${firmaId}`;
  }
  return `/agent/firmen?firma=${firmaId}`;
}

/** Der Nachlauf: Anrufe, deren Transkript offen ist oder deren Nachbereitung liegen blieb. */
let laufAktiv = false;
export async function transkriptLauf(grenze = 5, lauf: Lauf = sqlPool): Promise<number> {
  if (!transkriptKonfiguriert()) return 0;
  if (await kiPausiert()) return 0; // E-246
  // Prozessweit nur ein Lauf (Takt und nachDerPause; DB-seitig sperrt die Laufsperre des Takts).
  if (laufAktiv) return 0;
  laufAktiv = true;
  try {
    const offen = (await lauf`
      SELECT id FROM fiaon_calls
      WHERE recording_url IS NOT NULL
        -- Datenschutz: nie ein Anruf, dessen Aufzeichnung der Kunde widersprochen hat.
        AND ohne_aufzeichnung_am IS NULL
        AND (
          (transkript_status = 'offen'
            -- Pause-Anrufe auch nach mehr als 7 Tagen; sonst nur die letzten 7 Tage.
            AND (beginn > NOW() - INTERVAL '7 days' OR transkript_grund LIKE 'KI pausiert%')
            -- Frisch aufgezeichnete Anrufe gehören dem Aufnahme-Rückruf (telefonie.ts),
            -- nicht dem Takt — außer sie liegen aus der KI-Pause.
            AND (transkript_grund LIKE 'KI pausiert%' OR updated_at < NOW() - INTERVAL '10 minutes'))
          -- Liegen geblieben (Neustart oder Deploy mitten in der Nachbereitung): 'laeuft' seit 15 Min.
          OR (transkript_status = 'laeuft' AND updated_at < NOW() - INTERVAL '15 minutes'
              AND beginn > NOW() - INTERVAL '7 days'))
      ORDER BY beginn ASC LIMIT ${grenze}
    `) as any[];
    let fertig = 0;
    for (const c of offen) {
      if (await kiPausiert()) break;
      const r = await anrufNachbereiten(Number(c.id), lauf, { nurOffen: true });
      if (r.ok) fertig++;
    }
    if (fertig) console.log(`[TRANSKRIPT] ${fertig} von ${offen.length} nachbereitet`);
    return fertig;
  } finally {
    laufAktiv = false;
  }
}
