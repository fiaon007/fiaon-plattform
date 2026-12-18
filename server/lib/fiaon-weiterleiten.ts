// ═══════════════════════════════════════════════════════════════════════════
// WEITERLEITEN AN EINEN KOLLEGEN (E-585 Nachtrag 9, Teil 2 — 18.12.2026)
//
// Justin: „… das Softphone VIEL besser … damit an ALLES gedacht ist.“
//
// So läuft es (gleich für eingehende Hotline-Anrufe und ausgehende Gespräche):
//   1. Der Kunde kommt in eine eigene kleine Warteschleife `weiter-<Anruf>` (Musik + „Einen Moment bitte …“).
//      Das Bein des Mitarbeiters endet dabei von selbst (sein <Dial> ist vorbei).
//   2. Eine laufende Aufnahme am Kunden-Bein wird beendet — Teil 1 gehört zum bisherigen Gespräch.
//   3. Der Kollege bekommt einen Ruf in sein Office-Telefon („Weitergeleitet von …“) — mit eigener Anruf-Zeile.
//      Nimmt er an, holt er den Kunden aus der Schlange; die Aufnahme startet neu am Kunden-Bein und gehört
//      zu SEINER Zeile (eigene Abschrift, eigenes Protokoll in der Akte).
//   4. Nimmt er nicht an (25 s, besetzt, abgelehnt): Der Ruf geht EINMAL zurück an den, der weitergeleitet hat.
//   5. Nimmt auch der nicht an: Mailbox → Rückruf-Aufgabe (wie bei der Hotline).
// Der Zustand steht in fiaon_calls.weiterleitung (JSONB, Migration 144) an der Zeile, von der weitergeleitet wurde.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { praesenteAgenten } from "./fiaon-softphone-praesenz";

type Lauf = typeof sqlPool;

export const WEITER_KLINGEL_SEK = 25;
/** Höchstzeit in der Weiterleitungs-Schlange, danach Mailbox. */
export const WEITER_WARTE_MAX_SEK = 75;
export const weiterSchlange = (anrufId: number) => `weiter-${anrufId}`;

export interface WeiterStand {
  von: number;               // wer weitergeleitet hat (Mitarbeiter)
  an: number;                // wer gerade klingelt
  neu: number | null;        // Anruf-Zeile des Klingelnden
  kunde_sid: string;         // das Bein des Kunden (bleibt über alle Weiterleitungen gleich)
  sprache: "de" | "en";
  zurueck: boolean;          // klingelt schon der Rückweg zum Weiterleitenden?
  angenommen: number | null; // wer angenommen hat
  ende: boolean;             // niemand mehr da → Schlange verlassen, Mailbox
  bein_sid: string | null;   // der laufende Ruf ans Telefon
  gestartet: string;
}

const esc = (t: unknown) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const xml = (innen: string) => `<?xml version="1.0" encoding="UTF-8"?>\n<Response>\n  ${innen}\n</Response>`;

/** Wer kann den Anruf übernehmen? Aktive echte Mitarbeiter außer mir; „frei“ = Office-Telefon gerade offen. */
export async function kollegenFuerWeiterleitung(ich: number, lauf: Lauf = sqlPool): Promise<{ agentId: number; name: string; frei: boolean }[]> {
  const praesent = new Set(await praesenteAgenten(120, lauf).catch(() => [] as number[]));
  const zeilen = (await lauf`
    SELECT a.id, COALESCE(NULLIF(TRIM(COALESCE(a.first_name, '') || ' ' || COALESCE(a.last_name, '')), ''), a.name) AS name
      FROM fiaon_agents a
     WHERE a.active AND a.id <> ${ich}
       AND NOT (COALESCE(a.is_test_account, FALSE) AND NOT COALESCE(a.pruefkonto, FALSE))
       AND EXISTS (SELECT 1 FROM fiaon_praesenz p WHERE p.agent_id = a.id AND p.zuletzt > NOW() - INTERVAL '21 days')
     ORDER BY a.name
  `.catch(() => [])) as any[];
  return zeilen
    .map((z) => ({ agentId: Number(z.id), name: String(z.name ?? "").trim() || `Konto ${z.id}`, frei: praesent.has(Number(z.id)) }))
    .sort((a, b) => Number(b.frei) - Number(a.frei) || a.name.localeCompare(b.name, "de"));
}

/** Das TwiML, mit dem der Kunde in die Weiterleitungs-Schlange kommt. */
export function twimlWeiterSchlange(anrufId: number, sprache: "de" | "en"): string {
  const q = `anruf=${anrufId}&sprache=${sprache}`;
  return xml(`<Enqueue waitUrl="${esc(`${absoluteUrl("/api/fiaon/telefon/weiter/warten")}?${q}`)}" waitUrlMethod="POST"
           action="${esc(`${absoluteUrl("/api/fiaon/telefon/weiter/nach")}?${q}`)}" method="POST">${weiterSchlange(anrufId)}</Enqueue>`);
}

/** Der Kollege holt den Kunden ab. */
export function twimlWeiterAbholen(anrufId: number, neuId: number, versuch = 1): string {
  const aktion = `${absoluteUrl("/api/fiaon/telefon/weiter/bein-dial")}?anruf=${anrufId}&neu=${neuId}&versuch=${versuch}`;
  return xml(`<Dial action="${esc(aktion)}" method="POST"><Queue>${weiterSchlange(anrufId)}</Queue></Dial>`);
}

/** Was spielt die Schlange jetzt? Musik-Teil (15 s) — oder <Leave/>, wenn niemand mehr klingelt / Höchstzeit um. */
export function twimlWeiterWarten(opts: { wartezeit: number; sprache: "de" | "en"; stand: WeiterStand | null }): string {
  const t = Number(opts.wartezeit) || 0;
  if (!opts.stand || (opts.stand.angenommen == null && (opts.stand.ende || t >= WEITER_WARTE_MAX_SEK))) return xml("<Leave/>");
  const teil = Math.min(6, Math.floor(t / 15) + 1);
  return xml(`<Play>${esc(absoluteUrl(`/ton/warten_${opts.sprache}_${teil}.wav`))}</Play>`);
}

/** Das Kunden-Bein eines laufenden Gesprächs finden. */
async function kundenBein(c: any, client: any): Promise<string | null> {
  const gemerkt = String(c?.weiterleitung?.kunde_sid || "");
  if (gemerkt) return gemerkt;
  const sid = String(c?.twilio_sid || "");
  if (!sid) return null;
  if (c.richtung === "eingehend") return sid;
  // Ausgehend: Die Zeile kennt das Bein des Browsers; der Kunde ist dessen Kind-Ruf.
  const kinder = await client.calls.list({ parentCallSid: sid, limit: 5 }).catch(() => [] as any[]);
  const laufend = kinder.find((k: any) => k.status === "in-progress") ?? null;
  return laufend ? String(laufend.sid) : null;
}

/** Laufende Aufnahmen eines Beins beenden (Teil 1 gehört zum bisherigen Gespräch). */
async function aufnahmenBeenden(client: any, sid: string): Promise<void> {
  const laufende = await client.calls(sid).recordings.list({ status: "in-progress", limit: 5 }).catch(() => [] as any[]);
  await Promise.allSettled(laufende.map((r: any) => client.calls(sid).recordings(r.sid).update({ status: "stopped" })));
}

/** Einen Mitarbeiter für den weitergeleiteten Anruf klingeln lassen. Gibt die Kennung des Rufs zurück. */
async function kollegeKlingeln(opts: {
  client: any; anrufId: number; neuId: number; agentId: number; kunde: string; vonName: string; sprache: "de" | "en";
  absender: string; zurueck: boolean;
}): Promise<string | null> {
  const q = (pfad: string, extra: Record<string, string>) =>
    `${absoluteUrl(pfad)}?${new URLSearchParams({ anruf: String(opts.anrufId), ...extra }).toString()}`;
  const an = `client:agent-${opts.agentId}?${new URLSearchParams({
    anrufer: opts.kunde, weiter: opts.zurueck ? "zurueck" : "1", von_name: opts.vonName, anruf: String(opts.neuId), sprache: opts.sprache,
  }).toString()}`;
  try {
    const ruf = await opts.client.calls.create({
      to: an, from: opts.absender,
      url: q("/api/fiaon/telefon/weiter/bein", { neu: String(opts.neuId), agent: String(opts.agentId) }), method: "POST",
      timeout: WEITER_KLINGEL_SEK,
      statusCallback: q("/api/fiaon/telefon/weiter/bein-ende", { neu: String(opts.neuId), agent: String(opts.agentId) }),
      statusCallbackEvent: ["completed"], statusCallbackMethod: "POST",
    } as any);
    return String(ruf.sid);
  } catch (e: any) {
    console.error("[WEITER] Ruf an Mitarbeiter nicht gestartet:", String(e?.message ?? e).slice(0, 200));
    return null;
  }
}

/** Neue Anruf-Zeile für den, der jetzt übernehmen soll. */
async function zeileFuer(c: any, agentId: number, lauf: Lauf): Promise<number | null> {
  const [z] = (await lauf`
    INSERT INTO fiaon_calls (person_id, ref, agent_id, nummer, richtung, beginn, status, von_nummer, firma_id,
                             zuordnung_herkunft, weiterleitung)
    VALUES (${c.person_id ?? null}, ${c.ref ?? null}, ${agentId}, ${String(c.nummer || "")}, 'eingehend', NOW(), 'laeuft',
            ${c.von_nummer ?? null}, ${c.firma_id ?? null}, 'weitergeleitet',
            ${lauf.json({ aus: Number(c.id) } as any)})
    RETURNING id
  `.catch((e) => { console.error("[WEITER] Zeile:", e); return []; })) as any[];
  return z?.id != null ? Number(z.id) : null;
}

/**
 * Weiterleiten. Nur der Mitarbeiter, dem das laufende Gespräch gehört. Antwort sofort; das Bein des Mitarbeiters
 * endet von selbst, sobald der Kunde in der Schlange ist.
 */
export async function weiterleiten(opts: { anrufId: number; vonAgent: number; vonName: string; anAgent: number; lauf?: Lauf }): Promise<
  { ok: true; name: string } | { ok: false; fehler: string }> {
  const lauf = opts.lauf ?? sqlPool;
  if (opts.anAgent === opts.vonAgent) return { ok: false, fehler: "An dich selbst geht nicht." };
  const [c] = (await lauf`
    SELECT c.*, h.weiterleitung AS herkunft
      FROM fiaon_calls c
      LEFT JOIN fiaon_calls h ON h.id = NULLIF(c.weiterleitung->>'aus', '')::int
     WHERE c.id = ${opts.anrufId} AND c.agent_id = ${opts.vonAgent}
       AND c.beginn > NOW() - INTERVAL '3 hours'
  `.catch(() => [])) as any[];
  if (!c) return { ok: false, fehler: "Dieses Gespräch gehört nicht dir oder ist zu alt." };
  if (c.weiterleitung?.ende === false && c.weiterleitung?.angenommen == null && c.weiterleitung?.an) {
    return { ok: false, fehler: "Wird schon weitergeleitet." };
  }
  const [ziel] = (await lauf`
    SELECT id, COALESCE(NULLIF(TRIM(COALESCE(first_name, '') || ' ' || COALESCE(last_name, '')), ''), name) AS name
      FROM fiaon_agents WHERE id = ${opts.anAgent} AND active
  `.catch(() => [])) as any[];
  if (!ziel) return { ok: false, fehler: "Diesen Kollegen gibt es nicht (mehr)." };

  const { twilioClient } = await import("./fiaon-aras-twilio-client");
  const client = await twilioClient();
  // Weitergeleitete Zeilen kennen das Kunden-Bein aus der Herkunft.
  const kundeSid = c.herkunft?.kunde_sid ? String(c.herkunft.kunde_sid) : await kundenBein(c, client);
  if (!kundeSid) return { ok: false, fehler: "Das Gespräch läuft nicht mehr (kein Kunden-Bein gefunden)." };
  const sprache: "de" | "en" = c.hotline_beine?.sprache === "en" || c.herkunft?.sprache === "en" ? "en"
    : (/^\+(49|43|41)/.test(String(c.nummer || "")) ? "de" : "en");
  const absender = String(c.von_nummer || process.env.TWILIO_CALLER_ID || "");
  const neuId = await zeileFuer(c, opts.anAgent, lauf);
  if (!neuId) return { ok: false, fehler: "Konnte die Anruf-Zeile nicht anlegen." };

  const stand: WeiterStand = {
    von: opts.vonAgent, an: opts.anAgent, neu: neuId, kunde_sid: kundeSid, sprache, zurueck: false,
    angenommen: null, ende: false, bein_sid: null, gestartet: new Date().toISOString(),
  };
  await lauf`UPDATE fiaon_calls SET weiterleitung = ${lauf.json(stand as any)}, updated_at = NOW() WHERE id = ${opts.anrufId}`;
  // Erst die Aufnahme (Teil 1) abschließen, dann den Kunden in die Schlange.
  await aufnahmenBeenden(client, kundeSid);
  try {
    await client.calls(kundeSid).update({ twiml: twimlWeiterSchlange(opts.anrufId, sprache) } as any);
  } catch (e: any) {
    await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ ende: true } as any)} WHERE id = ${opts.anrufId}`.catch(() => {});
    await lauf`UPDATE fiaon_calls SET status = 'abgebrochen', updated_at = NOW() WHERE id = ${neuId}`.catch(() => {});
    return { ok: false, fehler: `Twilio: ${String(e?.message ?? e).slice(0, 160)}` };
  }
  const beinSid = await kollegeKlingeln({
    client, anrufId: opts.anrufId, neuId, agentId: opts.anAgent, kunde: String(c.nummer || ""), vonName: opts.vonName,
    sprache, absender, zurueck: false,
  });
  await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ bein_sid: beinSid } as any)} WHERE id = ${opts.anrufId}`.catch(() => {});
  if (beinSid) await lauf`UPDATE fiaon_calls SET twilio_sid = ${beinSid} WHERE id = ${neuId}`.catch(() => {});
  else await weiterNiemand(opts.anrufId, neuId, lauf);
  console.log(`[WEITER] Anruf #${opts.anrufId}: von #${opts.vonAgent} an #${opts.anAgent} (Zeile #${neuId})`);
  return { ok: true, name: String(ziel.name) };
}

/** Der Ruf ans Telefon ist vorbei, ohne dass jemand angenommen hat: einmal zurück, sonst Mailbox. */
export async function weiterNiemand(anrufId: number, neuId: number, lauf: Lauf = sqlPool): Promise<void> {
  const [c] = (await lauf`SELECT * FROM fiaon_calls WHERE id = ${anrufId}`.catch(() => [])) as any[];
  const st = c?.weiterleitung as WeiterStand | null;
  if (!c || !st || st.angenommen != null || st.ende) return;
  await lauf`UPDATE fiaon_calls SET status = 'verpasst', ende = COALESCE(ende, NOW()), updated_at = NOW()
              WHERE id = ${neuId} AND status = 'laeuft' AND (SELECT (weiterleitung->>'angenommen') FROM fiaon_calls WHERE id = ${anrufId}) IS NULL`.catch(() => {});
  if (st.zurueck || st.an === st.von) {
    await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ ende: true } as any)} WHERE id = ${anrufId}`.catch(() => {});
    return;
  }
  // Einmal zurück an den, der weitergeleitet hat.
  const zurueckId = await zeileFuer(c, st.von, lauf);
  if (!zurueckId) {
    await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ ende: true } as any)} WHERE id = ${anrufId}`.catch(() => {});
    return;
  }
  const { twilioClient } = await import("./fiaon-aras-twilio-client");
  const client = await twilioClient();
  const [kollege] = (await lauf`SELECT COALESCE(NULLIF(first_name, ''), name) AS name FROM fiaon_agents WHERE id = ${st.an}`.catch(() => [])) as any[];
  await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ zurueck: true, an: st.von, neu: zurueckId } as any)} WHERE id = ${anrufId}`.catch(() => {});
  const beinSid = await kollegeKlingeln({
    client, anrufId, neuId: zurueckId, agentId: st.von, kunde: String(c.nummer || ""),
    vonName: `${String(kollege?.name ?? "Kollege")} (nicht angenommen)`, sprache: st.sprache,
    absender: String(c.von_nummer || process.env.TWILIO_CALLER_ID || ""), zurueck: true,
  });
  if (beinSid) {
    await lauf`UPDATE fiaon_calls SET twilio_sid = ${beinSid} WHERE id = ${zurueckId}`.catch(() => {});
    await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ bein_sid: beinSid } as any)} WHERE id = ${anrufId}`.catch(() => {});
  } else {
    await lauf`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${lauf.json({ ende: true } as any)} WHERE id = ${anrufId}`.catch(() => {});
  }
}

/**
 * Ein Telefon hat den weitergeleiteten Ruf angenommen. Genau einer gewinnt (bedingtes UPDATE). Dann: Aufnahme
 * am Kunden-Bein für die NEUE Zeile starten.
 */
export async function weiterAnnehmen(opts: { anrufId: number; neuId: number; agentId: number; lauf?: Lauf }): Promise<boolean> {
  const lauf = opts.lauf ?? sqlPool;
  const [c] = (await lauf`
    UPDATE fiaon_calls
       SET weiterleitung = weiterleitung || ${lauf.json({ angenommen: opts.agentId } as any)}, updated_at = NOW()
     WHERE id = ${opts.anrufId} AND weiterleitung IS NOT NULL
       AND (weiterleitung->>'angenommen') IS NULL AND COALESCE((weiterleitung->>'ende')::boolean, FALSE) = FALSE
       AND (weiterleitung->>'neu')::int = ${opts.neuId}
     RETURNING weiterleitung
  `.catch((e) => { console.error("[WEITER] annehmen:", e); return []; })) as any[];
  if (!c) return false;
  await lauf`UPDATE fiaon_calls SET status = 'laeuft', beginn = NOW(), updated_at = NOW() WHERE id = ${opts.neuId}`.catch(() => {});
  const kundeSid = String(c.weiterleitung?.kunde_sid || "");
  // Die neue Zeile kennt das Kunden-Bein — falls von hier noch einmal weitergeleitet wird.
  await lauf`UPDATE fiaon_calls SET weiterleitung = COALESCE(weiterleitung, '{}'::jsonb) || ${lauf.json({ kunde_sid: kundeSid, sprache: c.weiterleitung?.sprache ?? "de" } as any)}
              WHERE id = ${opts.neuId}`.catch(() => {});
  if (kundeSid) {
    setImmediate(() => void (async () => {
      const { twilioClient } = await import("./fiaon-aras-twilio-client");
      const client = await twilioClient();
      await client.calls(kundeSid).recordings.create({
        recordingChannels: "dual",
        recordingStatusCallback: `${absoluteUrl("/api/fiaon/telefon/aufnahme")}?anruf=${opts.neuId}`,
        recordingStatusCallbackEvent: ["completed"], recordingStatusCallbackMethod: "POST",
      } as any).catch((e: any) => console.error("[WEITER] Aufnahme nicht gestartet:", String(e?.message ?? e).slice(0, 200)));
    })().catch(() => {}));
  }
  return true;
}
