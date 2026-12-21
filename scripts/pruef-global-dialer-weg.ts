// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 (21.12.2026) — DER GANZE WEG von „Leads anrufen“, durch die echten Routen
//
// Liste laden → Ausweis holen → Twilio wählt → aufgelegt → Aufnahme kommt → Abschrift → Protokoll in den Verlauf → KI liest → Vorschläge auf der
// Seite → „Übernehmen“ → Rückruf an der Karte → Liste neu. Jeder Schritt läuft über dieselbe Adresse wie später im Browser, mit echter Anmeldung;
// Twilio und die KI sind Attrappen, jede andere Adresse im Netz bricht den Lauf ab.
//
//   W1  Lead ohne Person — dieselbe Nummer gehört einer FREMDEN Person        W8  früh aufgelegt
//   W2  Lead mit Person, aber ohne Akte                                       W9  Klick und KI gleichzeitig, Doppelklick
//   W3  Karte auf Termin: kommend (nur Notiz) und vergangen (Ergebnis)        W10 Widerspruch gegen die Aufzeichnung
//   W4  Angebot ohne Karte                                                    W11 Rückruf des Teams: bleibt oder wird ersetzt
//   W5  abgelaufenes Angebot: verlängern, danach anrufen                      W12 KI trägt allein nach (nur Eindeutiges)
//   W6  gesperrt                                                              W13 Website, Mail-Entwurf, Takt
//   W7  nicht abgenommen: Technik trägt ein, Justin berichtigt                W14 Zugang, falsche Eingaben, nichts ging hinaus
//   Nach der Gegenprüfung (21.12.2026):
//   W15 Wer hat angerufen? Der Satz in der Nachfass-Mail                      W20 KI kommt zu spät: Ein neueres Ergebnis gewinnt
//   W16 Ein Nein wird berichtigt oder überholt                                W21 Das Formular ist offen, „Später entscheiden“, der Schalter
//   W17 Gespräch ohne Ergebnis: Reihe, Leiste, Nachfass, KI-Pause             W22 Justins Text ersetzt den der KI, sein Nein auch die Folgen
//   W18 Angebot ohne Karte: Notiz, Protokoll — und die Karte kommt später     W23 Der Rückruf eines Kollegen auf allen drei Wegen
//   W19 Der Anruf-Auftrag geht nach einer Berichtigung wieder auf
//
//   createdb -T fiaon_pruefstand fiaon_pruefstand_e611w      (Prüfstand-Server: ~/Developer/.pruefstand-pg18/starten.sh)
//   bash …/pruef-mit-sperre.sh <arbeitskopie> DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e611w?sslmode=require' \
//     scripts/pruef-global-dialer-weg.ts;  danach dropdb.
//
// NUR gegen eine Wegwerf-Kopie: Der Lauf leert die Lead-Tabellen. Repo öffentlich: nur erfundene Menschen, Nummern und Firmen.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";

if (!/@(127\.0\.0\.1|localhost):54329\/fiaon_pruefstand_e611w(\?|$)/.test(String(process.env.DATABASE_URL))) {
  console.error("ABBRUCH: Dieser Prüfstand leert Tabellen und läuft nur gegen die lokale Wegwerf-Kopie fiaon_pruefstand_e611w (siehe Kopf der Datei).");
  process.exit(3);
}
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "WHATSAPP_TOKEN", "DATABASE_URL_EXTERN", "GMAIL_SERVICE_ACCOUNT_JSON"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

let gruen = 0, rot = 0;
const ok = (b: unknown, t: string, hinweis: unknown = ""): void => {
  if (b) { gruen++; console.log(`  ok    ${t}`); }
  else { rot++; console.log(`  ROT   ${t}${hinweis !== "" ? `  → ${(typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis) ?? "").slice(0, 900)}` : ""}`); }
};
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 90 - t.length))}`);
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ── Das Netz: Twilio und die KI sind Attrappen ───────────────────────────────
const NETZ: { url: string; name: string | null }[] = [];
const FREMD: string[] = [];
let abschrift = "";
/** Was die KI aus dem Gespräch liest — je Fall gesetzt. Eine Zahl = so antwortet die Schnittstelle mit diesem Fehler. */
let kiAntwort: Record<string, unknown> | number = {};
let kiDauerMs = 0;
const echtFetch = globalThis.fetch;
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const url = String(typeof eingabe === "string" ? eingabe : eingabe instanceof URL ? eingabe.href : eingabe?.url ?? eingabe);
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url)) return echtFetch(eingabe, init);
  const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "Content-Type": "application/json" } });
  let name: string | null = null;
  if (typeof init?.body === "string") { try { name = JSON.parse(init.body)?.response_format?.json_schema?.name ?? null; } catch { name = null; } }
  NETZ.push({ url, name });
  if (url.startsWith("https://api.twilio.com/")) return url.endsWith(".mp3") ? new Response(new Uint8Array([1, 2, 3, 4]), { status: 200, headers: { "Content-Type": "audio/mpeg" } }) : json({ recordings: [] });
  if (url.endsWith("/audio/transcriptions")) return json({ text: abschrift });
  if (url.endsWith("/chat/completions")) {
    const nutzung = { prompt_tokens: 900, completion_tokens: 150 };
    if (name === "gespraech_auswertung") {
      if (kiDauerMs) await warte(kiDauerMs);
      if (typeof kiAntwort === "number") return json({ error: { message: "Prüfstand: gestört" } }, kiAntwort);
      return json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(kiAntwort) } }], usage: nutzung });
    }
    return json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ worum: "Es ging um die US-Gesellschaft.", punkte: ["Er startet im Januar"], zusagen: [], naechster_schritt: "Rückruf", aufgaben: [{ titel: "Doppelte Aufgabe der allgemeinen Kette", faellig: "" }] }) } }], usage: nutzung });
  }
  FREMD.push(url);
  throw new Error(`Prüfstand: ${url.slice(0, 80)} ist nicht erlaubt`);
}) as typeof fetch;
// Erfundene Zugangsdaten: Das Telefon hält sich für eingerichtet, erreicht aber nur die Attrappen oben.
Object.assign(process.env, {
  TWILIO_ACCOUNT_SID: "AC" + "0".repeat(32), TWILIO_AUTH_TOKEN: "pruefstand-geheim", TWILIO_API_KEY_SID: "SK" + "0".repeat(32), TWILIO_API_KEY_SECRET: "pruefstand-schluessel",
  TWILIO_TWIML_APP_SID: "AP" + "0".repeat(32), TWILIO_CALLER_ID: "+4989000000", OPENAI_API_KEY: "pruefstand-ki", KI_ANBIETER: "openai", NODE_ENV: "test",
});

const { sqlPool: sql } = await import("../server/lib/db-pool");
const einspielen = async (datei: string) => { await sql.unsafe(readFileSync(new URL(`../db/migrations/${datei}`, import.meta.url), "utf8")); };
await (await import("../server/lib/fiaon-global-angebot")).ensureAngebotTabellen();
for (const f of ["088_global_angebot_aufrufe.sql", "116_global_angebot_lesen.sql", "134_global_notizen.sql", "139_kontakt_sperre.sql", "141_telefon_hotline_qualitaet.sql", "142_telefon_hotline_warteschleife.sql", "143_anruf_firma.sql", "144_anruf_weiterleitung.sql"]) await einspielen(f);
const F = await import("../server/routes/fiaon-firmen");
await F.firmaAnrufSpeichern(0, { ergebnis: "mailbox" }, { id: 0, name: "Prüfstand" }).catch(() => null); // legt die Firmen-Tabellen an
await einspielen("145_global_dialer.sql");
await einspielen("146_global_dialer_nachbesserung.sql");
const TK = await import("../server/lib/fiaon-lead-takt");
await TK.leadTaktBereit();
await (await import("../server/lib/fiaon-meta-leads")).metaTabellen();
await (await import("../server/lib/fiaon-kontakt-sperre")).kontaktSperreBereit();
const D = await import("../server/lib/fiaon-global-dialer");
const K = await import("../server/lib/fiaon-global-dialer-ki");
const { berlinPlusTage, berlinToday } = await import("../server/lib/fiaon-time");
await D.dialerBereit();
for (const t of ["fiaon_firmen_leads", "fiaon_firmen_log", "fiaon_dialer_anruf", "fiaon_global_notizen", "fiaon_betreiber_todos", "fiaon_lead_weg", "fiaon_lead_gespraech", "fiaon_lead_dossier", "fiaon_kontakt_sperren", "fiaon_anfragen", "fiaon_termine", "fiaon_calls", "fiaon_global_angebote"]) await sql.unsafe(`TRUNCATE ${t} CASCADE`);

// ── Menschen ─────────────────────────────────────────────────────────────────
const L = randomBytes(3).toString("hex");
const N = parseInt(L, 16) % 100000;
const nummer = (n: number) => `+49152${String(N).padStart(5, "0")}${String(n).padStart(3, "0")}`;
const mail = (n: number) => `weg-${L}-${n}@example.invalid`;
const agent = async (name: string, x: { test?: boolean; stufe: string }) => Number(((await sql`
  INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, pruefkonto, rolle, admin_stufe, session_epoch)
  VALUES (${name}, ${name.split(" ")[0]}, ${`${name.replace(/\W/g, "").toLowerCase()}-${L}@example.com`}, TRUE, ${!!x.test}, ${!!x.test}, 'vertriebsleiter', ${x.stufe}, 1) RETURNING id`) as any[])[0].id);
const CHEF = await agent("Prüfchef Eins", { test: true, stufe: "inhaber" }); // wie in echt: Testkonto UND Inhaber
const TEAM = await agent("Vera Vertrieb", { stufe: "geschaeftsfuehrung" });
const setze = (k: string, v: string) => sql`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${k}, ${v}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
await setze("gruender_termin_agent_id", String(CHEF));
await setze("global_zustaendig_agent_id", String(TEAM));
await setze("global_lead_meldung_an", `team-${L}@example.com`);
await sql`DELETE FROM fiaon_settings WHERE key IN ('ki_pause', 'telefon_freiliste')`;
const ZU = await import("../server/lib/fiaon-vertrieb-zusage");
const { TELEFON_ZUSAGE_VERSION } = await import("../server/lib/fiaon-telefon-zusage");
await ZU.zusageStand(CHEF, "telefon", TELEFON_ZUSAGE_VERSION);
for (const id of [CHEF, TEAM]) await sql`INSERT INTO fiaon_vertrieb_zusagen (agent_id, bereich, version, text_hash, name_getippt) VALUES (${id}, 'telefon', ${TELEFON_ZUSAGE_VERSION}, 'pruefstand', 'Prüfstand')`;
const mailsVorher = Number(((await sql`SELECT COALESCE(MAX(id), 0)::int AS n FROM fiaon_mail_log`) as any[])[0].n);
const teamMails: any[] = [];
TK.leadTaktVersandSetzen(async (m: any) => { teamMails.push(m); return { ok: true, messageId: "pruefstand" }; });

// ── Die echten Routen, mit der echten Anmeldung ──────────────────────────────
const express = (await import("express")).default;
const cookieParser = (await import("cookie-parser")).default;
const { signAgentToken, AGENT_COOKIE_NAME } = await import("../server/routes/fiaon-agent");
const app = express();
app.use(express.urlencoded({ extended: false })); app.use(express.json()); app.use(cookieParser());
app.use("/api/fiaon", (await import("../server/routes/fiaon-telefonie")).default);
app.use("/api/fiaon", F.default);
app.use("/api/fiaon", (await import("../server/routes/fiaon-chef-global-lage")).default);
app.use("/api/fiaon", (await import("../server/routes/fiaon-global-dialer")).default);
const server = app.listen(0, "127.0.0.1");
await new Promise<void>((r) => server.once("listening", () => r()));
const basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/fiaon`;
process.env.APP_BASE_URL = basis.replace("/api/fiaon", "");
const chefKeks = (id: number, stufe: string) => { const exp = Date.now() + 3_600_000; return `fiaon_chef=${id}.${stufe}.${exp}.${createHmac("sha256", process.env.SESSION_SECRET!).update(`chefzugang:${id}:${stufe}:${exp}`).digest("hex").slice(0, 40)}`; };
const KEKS = { chef: `${AGENT_COOKIE_NAME}=${signAgentToken(CHEF, 1)}; ${chefKeks(CHEF, "inhaber")}`, team: `${AGENT_COOKIE_NAME}=${signAgentToken(TEAM, 1)}; ${chefKeks(TEAM, "geschaeftsfuehrung")}`, niemand: "" };
const ruf = async (pfad: string, body?: unknown, wer: keyof typeof KEKS = "chef"): Promise<{ status: number; j: any }> => {
  const r = await fetch(`${basis}${pfad}`, { method: body === undefined ? "GET" : "POST", headers: { "Content-Type": "application/json", Cookie: KEKS[wer] }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: r.status, j: await r.json().catch(() => null) };
};
const twilio = async (pfad: string, body: Record<string, string>): Promise<string> =>
  (await fetch(`${basis}${pfad}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body).toString() })).text();
const SEITE = "/chef/global-anrufen";
const liste = async () => (await ruf(SEITE)).j as any;
const inListe = async (key: string) => ((await liste()).zeilen as any[]).find((z) => z.key === key);

// ── Leads ────────────────────────────────────────────────────────────────────
const person = async (n: number, name: string, tel: string | null = null) => Number(((await sql`
  INSERT INTO fiaon_persons (person_ref, first_name, last_name, primary_email, primary_phone, phone_key9, country)
  VALUES (${`WEG-${L}-${n}`}, ${name}, ${`Prüf${L}`}, ${mail(n)}, ${tel}, ${tel ? tel.replace(/\D/g, "").slice(-9) : null}, 'DE') RETURNING id`) as any[])[0].id);
const karte = async (n: number, x: { person?: number | null; status?: string } = {}) => {
  const [f] = (await sql`
    INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, telefon, email, ort, quelle, status, zustaendig_agent_id, wiedervorlage, person_id, global_am)
    VALUES (${`Beispiel ${n} GmbH`}, ${`Lead Nummer${n}`}, ${nummer(n)}, ${mail(n)}, 'DE', 'global', ${x.status ?? "neu"}, ${TEAM}, ${berlinToday()}::date, ${x.person ?? null}, NOW() - INTERVAL '2 days') RETURNING id`) as any[];
  const [a] = (await sql`INSERT INTO fiaon_anfragen (art, name, email, firma, telefon, land, text, status, created_at)
    VALUES ('global', ${`Lead Nummer${n}`}, ${mail(n)}, 'Beispiel', ${nummer(n)}, 'DE', 'Sprache: Deutsch', 'neu', NOW() - INTERVAL '2 days') RETURNING id`) as any[];
  await sql`INSERT INTO fiaon_lead_weg (anfrage_id, code, code_bis, firma_id, willkommen_am, nachfass_faellig) VALUES (${a.id}, ${`w${L}${n}`}, NOW() + INTERVAL '30 days', ${f.id}, NOW() - INTERVAL '2 days', NOW() + INTERVAL '1 day')`;
  return { id: Number(f.id), key: `k${f.id}`, n, anfrage: Number(a.id) };
};
const angebot = async (n: number, x: { status?: string; tage?: number; person?: number | null } = {}) => {
  const [a] = (await sql`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, erstellt_von, person_id, created_at)
    VALUES (${`WEG-${L}-${n}`}, 'IA-KAPITAL-PRUEF', ${sql.json({ vorname: "Lead", nachname: `Nummer${n}`, email: mail(n), telefon: nummer(n) } as any)}, '{}'::jsonb, '{}'::jsonb, ${x.status ?? "offen"}, ${berlinPlusTage(x.tage ?? 5)}::date, 'Prüfstand', ${x.person ?? null}, NOW() - INTERVAL '6 days')
    RETURNING id, updated_at::text AS u`) as any[];
  return { id: Number(a.id), key: `a${a.id}`, n, u: String(a.u) };
};
const terminZu = async (k: { id: number; anfrage: number }, personId: number, wann: string) => {
  const [t] = (await sql`INSERT INTO fiaon_termine (person_id, agent_id, beginn, dauer_min, status, quelle, herkunft) VALUES (${personId}, ${CHEF}, NOW() + ${wann}::interval, 30, 'gebucht', 'global', 'global_link') RETURNING id`) as any[];
  await sql`INSERT INTO fiaon_lead_gespraech (termin_id, anfrage_id, firma_id, person_id, weg) VALUES (${t.id}, ${k.anfrage}, ${k.id}, ${personId}, 'link')`;
  return Number(t.id);
};
const verlauf = async (id: number, art?: string) => ((await sql`SELECT * FROM fiaon_firmen_log WHERE firma_id = ${id} ORDER BY id`) as any[]).filter((z) => !art || z.art === art);
const karteLesen = async (id: number) => ((await sql`SELECT *, wiedervorlage::text AS wv, to_char(rueckruf_um AT TIME ZONE 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') AS rum FROM fiaon_firmen_leads WHERE id = ${id}`) as any[])[0];
const anrufLesen = async (id: number) => ((await sql`SELECT * FROM fiaon_calls WHERE id = ${id}`) as any[])[0];
const aufgaben = async (muster: string) => (await sql`SELECT * FROM fiaon_betreiber_todos WHERE schluessel LIKE ${muster} ORDER BY id`) as any[];

// ── Der Weg in Schritten ─────────────────────────────────────────────────────
/** Klick auf „Anrufen“: Die Seite schickt, was in der Liste steht — hier genauso. */
const waehlen = async (z: any) => {
  const a = await ruf("/telefon/ausweis", { nummer: z.waehlbar, personId: z.personId, firmaId: z.firmaId, angebotId: z.angebotId, quelle: "global-dialer" });
  return { status: a.status, j: a.j, callId: Number(a.j?.callId) || 0, sid: `CA${L}${Number(a.j?.callId) || 0}` };
};
const verbinden = (r: { callId: number; sid: string }, z: any) => twilio("/telefon/twiml", { An: z.waehlbar, Anruf: String(r.callId), CallSid: r.sid, From: `client:agent-${CHEF}` });
/** Die Leitung ist zu. `klingeln` = so lange ist der Klick her. */
const ende = async (r: { callId: number; sid: string }, status: "completed" | "no-answer" | "busy", x: { klingeln?: number; dauer?: number } = {}) => {
  await sql`UPDATE fiaon_calls SET beginn = NOW() - ${x.klingeln ?? 90} * INTERVAL '1 second' WHERE id = ${r.callId}`;
  await twilio(`/telefon/status?anruf=${r.callId}`, { CallSid: r.sid, DialCallStatus: status, DialCallDuration: String(x.dauer ?? (status === "completed" ? 75 : 0)) });
};
const aufnahme = (r: { callId: number; sid: string }) => twilio(`/telefon/aufnahme?anruf=${r.callId}`, { CallSid: r.sid, RecordingSid: `RE${r.callId}`, RecordingUrl: `https://api.twilio.com/2010-04-01/Accounts/AC0/Recordings/RE${r.callId}`, RecordingDuration: "75" });
const anruf = async (callId: number) => (await ruf(`${SEITE}/anruf/${callId}`)).j as any;
/** So fragt die Seite nach — nur schneller. */
const bisFertig = async (callId: number, fertig: (a: any) => boolean = (a) => ["fertig", "entfaellt", "fehler"].includes(a?.kiStatus)) => {
  let a: any = null;
  for (let i = 0; i < 80; i++) { a = await anruf(callId); if (fertig(a)) break; await warte(100); }
  return a;
};
const gespraech = async (key: string) => { const z = await inListe(key); const r = await waehlen(z); await verbinden(r, z); await ende(r, "completed"); await aufnahme(r); return r; };

/** Als hätte er vor drei Minuten aufgelegt und die KI vor zwei Minuten fertig gelesen. */
const spaeter = (id: number) => sql.unsafe(`UPDATE fiaon_calls SET ende = NOW() - INTERVAL '3 minutes' WHERE id = ${id}; UPDATE fiaon_dialer_anruf SET ki_am = NOW() - INTERVAL '2 minutes', created_at = NOW() - INTERVAL '5 minutes', offen_bis = NULL WHERE call_id = ${id}`);
const kiAllein = async (an: boolean) => (await ruf(`${SEITE}/einstellung`, { kiAllein: an })).j;
const wartet = async (callId: number) => ((await liste()).offen as any[]).find((o) => o.callId === callId);

const morgen = berlinPlusTage(1), in4 = berlinPlusTage(4);
const SATZ = { rueckruf: "Rufen Sie mich morgen um zehn an", aufgabe: "Prüfen Sie bitte, ob meine alte LLC geht", mail: "Schicken Sie mir den Ablauf per Mail", schluss: "Rufen Sie hier nie wieder an", nein: "Ich habe kein Interesse mehr" };
abschrift = `Guten Tag, hier spricht die Prüfperson. Wir haben über die Gesellschaft in den Vereinigten Staaten gesprochen. ${Object.values(SATZ).join(". ")}. ${"Und dann ging es noch um den Zeitplan. ".repeat(6)}`;
const ki = (x: Record<string, unknown> = {}) => ({
  gespraechspartner: "lead", ergebnis: "erreicht_interesse", sicher: true, beleg: SATZ.rueckruf, notiz: "Baut Fertighäuser und will im Januar eine US-Gesellschaft gründen. Sein Partner redet mit.",
  temperatur: "warm", rueckruf: { tag: morgen, zeit: "10:00", beleg: SATZ.rueckruf }, aufgaben: [{ titel: "Prüfen, ob die alte LLC geht", faellig: null, beleg: SATZ.aufgabe }], mail: null, whatsapp: null, website: null, keinKontakt: null, ...x,
});
kiAntwort = ki();

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("W1 Lead ohne Person, dieselbe Nummer gehört einer fremden Person");
{
  const fremde = await person(101, "Paula", nummer(1));
  await sql`INSERT INTO fiaon_applications (ref, person_id, phone, payment_reference) VALUES (${`FIAON-W${L}A`}, ${fremde}, ${nummer(1)}, ${`FIAON-W${L}A`})`;
  const k = await karte(1);
  const z = await inListe(k.key);
  ok(z?.gruppe === "neu" && z.dran && z.waehlbar === nummer(1) && z.personId === null && /^Noch nie kontaktiert/.test(z.stand), "Liste: neu, wählbar, ohne die fremde Person", z);
  const r = await waehlen(z);
  const c0 = await anrufLesen(r.callId);
  ok(r.status === 200 && c0.firma_id === k.id && c0.person_id === null && c0.ref === null, "Ausweis: der Anruf hängt an der Karte, nie an der fremden Person", c0);
  ok(/<Dial/.test(await verbinden(r, z)), "Twilio wählt");
  await ende(r, "completed"); await aufnahme(r);
  const a = await bisFertig(r.callId);
  ok(a.kiStatus === "fertig" && a.status === "beendet" && a.key === k.key && /Es ging um die US-Gesellschaft/.test(a.protokoll ?? ""), "Abschrift, Protokoll und Auswertung sind da", a);
  ok(a.ki.ergebnis === "erreicht_interesse" && a.ki.sicher && a.ki.rueckruf?.tag === morgen && a.ki.rueckruf.zeit === "10:00", "die KI schlägt Interesse und den Rückruf vor, mit Beleg", a.ki);
  const protokolle = await verlauf(k.id, "protokoll");
  ok(protokolle.length === 1 && protokolle[0].ergebnis === null && (await verlauf(k.id, "anruf")).length === 0, "im Verlauf: ein Protokoll, noch kein Anruf-Ergebnis", protokolle.length);
  ok((await inListe(k.key)).gruppe !== "neu", "schon jetzt nicht mehr „noch nie kontaktiert“");
  const [t] = await aufgaben(`dialer:${r.callId}:%`);
  ok(t && t.zustaendig_agent_id === null && t.link === `/chef/s/global-anrufen?lead=${k.key}` && (await aufgaben(`anruf:${r.callId}:%`)).length === 0, "Aufgabe auf Justins Brett, nicht zusätzlich aus der allgemeinen Kette", t);
  ok((await liste()).offen.some((o: any) => o.callId === r.callId && o.key === k.key), "steht oben unter „wartet auf dich“");

  const u = await ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_interesse", notiz: a.ki.notiz, rueckrufTag: morgen, rueckrufZeit: "10:00", aufgaben: [0], nachfassStoppen: false });
  const f = await karteLesen(k.id);
  ok(u.status === 200 && u.j.erledigt.some((s: string) => /^Rückruf .* 10:00 eingetragen$/.test(s)) && u.j.erledigt.includes("1 Aufgabe auf deinem Brett"), "Übernehmen meldet, was eingetragen ist", u);
  ok(f.rum === `${morgen} 10:00` && f.rueckruf_agent_id === CHEF && f.wv === morgen && f.status === "wiedervorlage" && f.zustaendig_agent_id === TEAM, "Karte: Rückruf morgen 10:00 gehört Justin, zuständig bleibt das Team", f);
  const nach = await inListe(k.key);
  ok(nach.gruppe === "interesse" && !nach.dran && nach.wiederAm === "Wieder dran morgen um 10:00" && nach.versuche === 1, "Liste: wieder dran morgen um 10:00, ein Versuch", nach);
  const l = await liste();
  ok(!l.offen.some((o: any) => o.callId === r.callId) && l.heute.angerufen === 1 && l.heute.interesse === 1, "nichts mehr offen, heute zählt eins", l.heute);
  const lead = (await ruf(`${SEITE}/lead/${k.key}`)).j.lead;
  ok(lead.verlauf.filter((e: any) => e.art === "anruf").length === 1 && lead.verlauf.filter((e: any) => e.art === "gespraech").length === 1 && /Fertighäuser/.test(lead.erzaehlt ?? ""), "Lead-Ansicht: ein Anruf, ein Protokoll, was er erzählt hat", lead.verlauf);
  const [frei] = (await sql`SELECT (SELECT COUNT(*)::int FROM fiaon_calls WHERE person_id = ${fremde}) AS c, (SELECT COUNT(*)::int FROM fiaon_betreiber_todos WHERE person_id = ${fremde}) AS t`) as any[];
  ok(frei.c === 0 && frei.t === 0, "bei der fremden Person steht nichts", frei);
}

abschnitt("W2 Lead mit Person, aber ohne Akte");
{
  const p = await person(2, "Ole", nummer(2));
  const k = await karte(2, { person: p });
  const z = await inListe(k.key);
  const r = await gespraech(k.key);
  const a = await bisFertig(r.callId);
  const c = await anrufLesen(r.callId);
  ok(z.personId === p && c.person_id === p && c.firma_id === k.id && c.ref === null, "Karte UND Person am Anruf, keine Akte erfunden", c);
  ok(a.kiStatus === "fertig" && (await verlauf(k.id, "protokoll")).length === 1, "das Protokoll steht an der Karte (vorher in keinem Verlauf)", a);
  const u = await ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_interesse", aufgaben: [] });
  const f = await karteLesen(k.id);
  ok(u.j.ok && f.rueckruf_um === null && f.wv === morgen && f.status === "in_arbeit", "ohne Rückruf übernommen: keiner eingetragen, morgen wieder dran", f);
  const [t] = await aufgaben(`dialer:${r.callId}:%`);
  ok(t?.status === "erledigt" && !u.j.erledigt.some((s: string) => /Aufgabe/.test(s)), "abgewählte Aufgabe verschwindet vom Brett", { t: t?.status, e: u.j.erledigt });
}

abschnitt("W3 Karte auf Termin");
{
  const p = await person(3, "Ida"), k = await karte(3, { person: p, status: "termin" });
  await terminZu(k, p, "2 days");
  const z = await inListe(k.key);
  ok(z.gruppe === "termin" && !z.dran, "kommender Termin: nur zum Nachsehen", z);
  const r = await gespraech(k.key); await bisFertig(r.callId);
  const u = await ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_interesse", notiz: "Freut sich auf das Gespräch.", rueckrufTag: morgen, rueckrufZeit: "09:30", aufgaben: [] });
  const f = await karteLesen(k.id);
  ok(u.j.ok && f.status === "termin" && f.rueckruf_um === null && (await verlauf(k.id, "anruf")).length === 0 && (await verlauf(k.id, "notiz")).length === 1, "die Karte bleibt auf „Termin“, das Ergebnis steht als Notiz", { s: f.status, u: u.j });
  const [rr] = await aufgaben(`dialer-rueckruf:${k.key}:%`);
  ok(rr && rr.zustaendig_agent_id === null && /09:30/.test(rr.text ?? ""), "der Rückruf ist eine Aufgabe auf Justins Brett", rr);

  // Vor vierzig Tagen: Was heute am Telefon war, belegt nicht, was damals war. (Termine werden rückwärts gesetzt, der Kalender lässt das sonst nicht zu.)
  const p0 = await person(30, "Eva"), k0 = await karte(30, { person: p0, status: "termin" }), t0 = await terminZu(k0, p0, "-40 days");
  const alt = async () => ((await sql`SELECT status, verpasst_grund FROM fiaon_termine WHERE id = ${t0}`) as any[])[0];
  const r0 = await gespraech(k0.key); await bisFertig(r0.callId);
  const e0 = await ruf(`${SEITE}/anruf/${r0.callId}/ergebnis`, { ergebnis: "nicht_erreicht" });
  ok((await alt()).status === "gebucht" && (await karteLesen(k0.id)).status === "wiedervorlage" && e0.j.erledigt.some((s: string) => /^Der Termin vom .* bleibt ohne Ergebnis im Kalender$/.test(s)), "uralter Termin: „nicht erreicht“ von heute macht ihn nicht zu „nicht erschienen“, die Karte geht trotzdem in die Reihe", { a: await alt(), e: e0.j });
  const e00 = await ruf(`${SEITE}/anruf/${r0.callId}/ergebnis`, { ergebnis: "erreicht_interesse" });
  ok((await alt()).status === "gebucht" && (await inListe(k0.key)).gruppe === "interesse", "… und „Interesse“ von heute macht ihn nicht zu „geführt“; der Lead steht unter „Interesse“", { a: await alt(), e: e00.j });

  const HEUTE_VORHIN = new Date(Date.now() - 3 * 3_600_000);
  const p2 = await person(33, "Uwe"), k2 = await karte(33, { person: p2, status: "termin" });
  // Der Termin von heute Vormittag. Kurz nach Mitternacht gibt es den nicht — dann wäre es der von gestern, und der Fall unten entfällt.
  const heuteNoch = berlinToday(HEUTE_VORHIN) === berlinToday();
  if (!heuteNoch) console.log("  (kurz nach Mitternacht: der Termin „von heute“ lässt sich nicht nachstellen)");
  const t2 = await terminZu(k2, p2, heuteNoch ? "-3 hours" : "-1 minute");
  const z2 = await inListe(k2.key);
  if (heuteNoch) ok(z2.gruppe === "geplatzt" && z2.dran && /Ergebnis fehlt$/.test(z2.stand), "vergangener Termin ohne Ergebnis: geplatzt, dran", z2);
  const mailsDavor = teamMails.length;
  const r2 = await waehlen(z2); await verbinden(r2, z2); await ende(r2, "no-answer", { klingeln: 25 });
  const a2 = await anruf(r2.callId);
  const status = async () => String(((await sql`SELECT status FROM fiaon_termine WHERE id = ${t2}`) as any[])[0].status);
  ok(a2.ergebnis?.von === "technik" && (await status()) === "gebucht", "die Technik fasst den Kalender nicht an", a2.ergebnis);
  const e2 = await ruf(`${SEITE}/anruf/${r2.callId}/ergebnis`, { ergebnis: "nicht_erreicht" });
  const [tt] = (await sql`SELECT status, notiz FROM fiaon_termine WHERE id = ${t2}`) as any[];
  const log2 = await verlauf(k2.id);
  if (heuteNoch) ok(e2.j.ok && tt.status === "verpasst" && log2.filter((x) => x.art === "anruf").length === 1 && (await karteLesen(k2.id)).wv === berlinPlusTage(2), "Justin bestätigt: der Termin bekommt sein Ergebnis, ein Anruf, in zwei Tagen wieder", { e2: e2.j, tt });
  ok(!/angeschrieben/.test(String(tt.notiz ?? "")) && !log2.some((x) => /angeschrieben/.test(String(x.notiz ?? ""))), "nirgends steht „schon persönlich angeschrieben“ — er hat angerufen", { n: tt.notiz, l: log2.map((x) => x.notiz) });
  await warte(150);
  const auftragTeam = (await aufgaben(`global-anfrage:${k2.anfrage}`)).filter((x) => x.status !== "erledigt");
  ok(teamMails.length === mailsDavor && auftragTeam.length === 0, "kein neuer Auftrag „bitte heute anrufen“ und keine Mail ans Team", { m: teamMails.slice(mailsDavor).map((m) => m.betreff), auftragTeam: auftragTeam.map((x) => x.titel) });
  const [anf] = (await sql`SELECT status FROM fiaon_anfragen WHERE id = ${k2.anfrage}`) as any[];
  if (heuteNoch) ok(anf.status !== "termin", "der Stand der Anfrage zieht nach", anf);
}

abschnitt("W4 Angebot ohne Karte");
{
  const p = await person(4, "Arne", nummer(4)), a = await angebot(4, { person: p });
  const z = await inListe(a.key);
  ok(z?.gruppe === "angebot" && z.firmaId === null && z.angebotId === a.id && z.waehlbar === nummer(4), "steht als eigene Zeile unter „Angebot draußen“", z);
  const r = await gespraech(a.key);
  const c = await anrufLesen(r.callId);
  ok(c.firma_id === null && c.person_id === p, "der Anruf hängt an der Person des Angebots", c);
  const g = await bisFertig(r.callId);
  ok(g.kiStatus === "fertig" && g.key === a.key, "die KI wertet auch hier aus", g);
  const u = await ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_interesse", notiz: "Will es mit dem Partner besprechen.", rueckrufTag: in4, rueckrufZeit: "15:00", aufgaben: [0] });
  const [an] = (await sql`SELECT verlauf, updated_at::text AS u FROM fiaon_global_angebote WHERE id = ${a.id}`) as any[];
  ok(u.j.ok && an.verlauf.filter((v: any) => v.art === "kontakt").length === 1 && an.u === a.u, "ein Vermerk am Angebot, updated_at unberührt (er könnte gerade unterschreiben)", { u: u.j, an });
  const nach = await inListe(a.key);
  ok(nach.gruppe === "angebot" && !nach.dran && /um 15:00$/.test(nach.wiederAm) && nach.versuche === 1, "Liste: wieder dran zum Rückruf", nach);
  ok((await sql`SELECT 1 FROM fiaon_betreiber_todos WHERE zustaendig_agent_id = ${TEAM} AND schluessel LIKE ${`%angebot%${a.id}%`}`).length === 0, "der Rückruf landet nicht beim Team");
}

abschnitt("W5 Abgelaufenes Angebot");
{
  const a = await angebot(5, { status: "abgelaufen", tage: -4 });
  const z = await inListe(a.key);
  ok(z?.gruppe === "abgelaufen" && z.dran && /abgelaufen/.test(z.stand), "steht unter „Angebot abgelaufen“ und ist dran", z);
  const v = await ruf(`/chef/global-lage/angebot/${a.id}/gueltigkeit`, { gueltigBis: berlinPlusTage(7) });
  ok(v.j?.ok && (await inListe(a.key)).gruppe === "angebot", "verlängert → wieder „Angebot draußen“", v);
  const b = await angebot(55, { status: "abgelaufen", tage: -9 });
  const zb = await inListe(b.key);
  const r = await waehlen(zb); await verbinden(r, zb); await ende(r, "busy", { klingeln: 12 });
  const g = await anruf(r.callId);
  ok(g.ergebnis?.wert === "nicht_erreicht" && g.ergebnis.von === "technik" && /besetzt/.test(g.kiHinweis), "besetzt zählt als Versuch", g);
  const nach = await inListe(b.key);
  ok(nach.gruppe === "abgelaufen" && !nach.dran && nach.versuche === 1, "danach nicht mehr dran, die Gruppe bleibt", nach);
}

abschnitt("W6 Gesperrt");
{
  const k = await karte(6);
  const z = await inListe(k.key);
  await sql`INSERT INTO fiaon_kontakt_sperren (telefon_norm, grund_art, grund_text, quelle, gesetzt_von_name) VALUES (${nummer(6).slice(-9)}, 'will_keinen_kontakt', 'Prüfstand: möchte keinen Kontakt mehr', 'chef', 'Vera Vertrieb')`;
  const davor = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_calls`) as any[])[0].n);
  const r = await waehlen(z); // die Seite kennt die Sperre noch nicht
  ok(r.status === 403 && /^Nicht mehr kontaktieren/.test(r.j?.error) && Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_calls`) as any[])[0].n) === davor, "der Server wählt nicht, auch wenn die Seite noch offen war", r);
  const nach = await inListe(k.key);
  ok(nach.gruppe === "gesperrt" && !nach.dran, "in der Liste unter „Nicht anrufen“", nach);
}

abschnitt("W7 Nicht abgenommen");
{
  const k = await karte(7);
  const z = await inListe(k.key);
  const r = await waehlen(z); await verbinden(r, z); await ende(r, "no-answer", { klingeln: 28 });
  const [a, b] = await Promise.all([anruf(r.callId), anruf(r.callId)]);
  await K.firmenAnrufAuswerten(r.callId);
  ok([a, b].every((x) => x.kiStatus === "entfaellt" || x.kiStatus === "wartet") && (await verlauf(k.id, "anruf")).length === 1, "die Technik trägt genau einmal „nicht erreicht“ ein", await verlauf(k.id, "anruf"));
  ok((await karteLesen(k.id)).wv === berlinPlusTage(2) && (await inListe(k.key)).gruppe === "nicht_erreicht", "in zwei Tagen wieder dran");
  ok(!(await liste()).offen.some((o: any) => o.callId === r.callId), "wartet auf niemanden");
  const e = await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "nummer_falsch" });
  const l = await verlauf(k.id);
  ok(e.j.ok && l.filter((x) => x.art === "anruf").length === 1 && l.find((x) => x.art === "anruf").ergebnis === "nummer_falsch" && l.some((x) => /^Berichtigt \(vorher „Nicht erreicht“\)/.test(x.notiz ?? "")), "Justin berichtigt: ein Anruf, der alte Eintrag wird Notiz", l.map((x) => [x.art, x.ergebnis, x.notiz]));
  ok((await inListe(k.key)).gruppe === "falsche_nummer", "und die Gruppe wechselt");
  const kurz = await karte(77), zk = await inListe(kurz.key);
  const rk = await waehlen(zk); await verbinden(rk, zk); await ende(rk, "no-answer", { klingeln: 3 });
  const ak = await anruf(rk.callId);
  ok(!ak.ergebnis && ak.kiHinweis && (await verlauf(kurz.id, "anruf")).length === 0, "3 Sekunden geklingelt: nichts wird von selbst gebucht", ak);
}

abschnitt("W8 Früh aufgelegt");
{
  const k = await karte(8);
  const z = await inListe(k.key);
  const r = await waehlen(z);
  ok((await ruf(`/telefon/${r.callId}/auflegen`, {})).status === 200, "aufgelegt, bevor Twilio fragt");
  const tw = await verbinden(r, z);
  ok(/<Hangup/.test(tw) && !/<Dial/.test(tw), "Twilio wählt nicht mehr — kein Geister-Anruf", tw);
  const a = await anruf(r.callId);
  ok(a.status === "abgebrochen" && !a.ergebnis && a.kiStatus === "entfaellt" && /zählt nicht als Versuch/.test(a.kiHinweis), "kein Versuch, nichts eingetragen", a);
  const nach = await inListe(k.key), l = await liste();
  ok(nach.gruppe === "neu" && nach.dran && nach.versuche === 0 && !l.offen.some((o: any) => o.callId === r.callId), "der Lead steht noch genauso da", nach);
}

abschnitt("W9 Klick und KI gleichzeitig, Doppelklick");
{
  const k = await karte(9);
  kiDauerMs = 250;
  const r = await gespraech(k.key);
  await bisFertig(r.callId, (a) => a?.kiStatus === "laeuft" || a?.kiStatus === "fertig");
  const [e1, e2] = await Promise.all([ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "erreicht_kein_interesse", notiz: "Macht es selbst." }), ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "erreicht_kein_interesse", notiz: "Macht es selbst." }), K.firmenAnrufAuswerten(r.callId)]);
  kiDauerMs = 0;
  ok(e1.j.ok && e2.j.ok && e1.j.doppelt !== e2.j.doppelt, "Doppelklick: genau einer bucht", [e1.j, e2.j]);
  await bisFertig(r.callId);
  await sql`UPDATE fiaon_calls SET ende = NOW() - INTERVAL '5 minutes' WHERE id = ${r.callId}`;
  await K.dialerKiTakt(); await D.dialerKiHandeln(r.callId);
  const l = await verlauf(k.id, "anruf"), f = await karteLesen(k.id);
  ok(l.length === 1 && l[0].ergebnis === "erreicht_kein_interesse" && f.status === "kein_interesse" && f.rueckruf_um === null, "Justins Wahl gewinnt gegen den Vorschlag „Interesse mit Rückruf“", { l, s: f.status });
  const [u1, u2] = await Promise.all([ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_kein_interesse", aufgaben: [], nachfassStoppen: true }), ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_kein_interesse", aufgaben: [], nachfassStoppen: true })]);
  ok(u1.j.ok && u2.j.ok && u1.j.doppelt !== u2.j.doppelt && (await verlauf(k.id, "anruf")).length === 1, "zweimal „Übernehmen“: ein Vorgang", [u1.j, u2.j]);
  const [w] = (await sql`SELECT stopp_am FROM fiaon_lead_weg WHERE anfrage_id = ${k.anfrage}`) as any[];
  ok(w.stopp_am && (await inListe(k.key)).gruppe === "abgelehnt", "Nachfass-Mails gestoppt, Gruppe „Kein Interesse“", w);
}

abschnitt("W10 Widerspruch gegen die Aufzeichnung");
{
  const k = await karte(10);
  const z = await inListe(k.key);
  const r = await waehlen(z); await verbinden(r, z);
  ok((await ruf(`/telefon/${r.callId}/ohne-aufzeichnung`, {})).status === 200, "mitten im Gespräch „ohne Aufnahme“");
  await ende(r, "completed");
  NETZ.length = 0;
  await aufnahme(r); await warte(200);
  const a = await anruf(r.callId);
  ok(a.kiStatus === "entfaellt" && a.ki === null && a.protokoll === null && /keine Aufzeichnung/.test(a.kiHinweis) && !NETZ.some((n) => /openai/.test(n.url)), "nichts wird abgeschrieben, der Satz sagt es", { a, NETZ });
  ok((await liste()).offen.some((o: any) => o.callId === r.callId), "das Ergebnis fehlt noch: wartet auf Justin");
  const e = await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "erreicht_interesse", rueckrufTag: morgen });
  ok(e.j.ok && (await verlauf(k.id, "protokoll")).length === 0 && (await karteLesen(k.id)).wv === morgen, "von Hand eingetragen geht es weiter", e);
  // Nachträglich: Die Auswertung stand schon da.
  const k2 = await karte(110), r2 = await gespraech(k2.key);
  await bisFertig(r2.callId);
  await ruf(`/telefon/${r2.callId}/ohne-aufzeichnung`, {});
  const a2 = await anruf(r2.callId);
  const [d] = (await sql`SELECT ki FROM fiaon_dialer_anruf WHERE call_id = ${r2.callId}`) as any[];
  ok(a2.kiStatus === "entfaellt" && a2.ki === null && d.ki === null, "ein später Widerspruch löscht auch, was die KI schon gelesen hatte", { a2, d });
}

abschnitt("W11 Der Rückruf des Teams");
{
  const k = await karte(11);
  await F.firmaAnrufSpeichern(k.id, { ergebnis: "nicht_erreicht", wiedervorlage: in4, rueckrufZeit: "10:00" }, { id: TEAM, name: "Vera Vertrieb" });
  const z = await inListe(k.key);
  ok(!z.dran && /um 10:00$/.test(z.wiederAm), "steht auf dem Rückruf des Teams", z);
  const e = await ruf(`${SEITE}/lead/${k.key}/ergebnis`, { ergebnis: "mailbox" });
  ok(e.j.ok && e.j.erledigt.includes("Der Rückruf aus dem Team bleibt stehen") && (await karteLesen(k.id)).rum === `${in4} 10:00`, "Justins „Mailbox“ (ohne Anruf über die Seite) löscht ihn nicht", e);
  const e2 = await ruf(`${SEITE}/lead/${k.key}/ergebnis`, { ergebnis: "erreicht_interesse", rueckrufTag: morgen, rueckrufZeit: "11:00" });
  const f = await karteLesen(k.id);
  ok(e2.j.ok && f.rum === `${morgen} 11:00` && f.rueckruf_agent_id === CHEF && e2.j.erledigt.some((s: string) => /^Ersetzt den Rückruf des Teams vom /.test(s)), "trägt Justin seinen ein, sagt die Quittung, dass er den anderen ersetzt", { e2: e2.j, f: f.rum });
  const doppelt = await ruf(`${SEITE}/lead/${k.key}/ergebnis`, { ergebnis: "erreicht_interesse", rueckrufTag: morgen, rueckrufZeit: "11:00" });
  ok(doppelt.j.ok && doppelt.j.doppelt && (await verlauf(k.id, "anruf")).length === 3, "Doppelklick ohne Anruf-Kennung zählt nicht zweimal", doppelt);
}

abschnitt("W12 Die KI trägt allein nach — nur, was eindeutig ist");
{
  const k = await karte(12), r = await gespraech(k.key);
  await bisFertig(r.callId);
  ok((await anruf(r.callId)).ergebnis === null && (await verlauf(k.id, "anruf")).length === 0, "direkt nach dem Auflegen hat Justin das erste Wort");
  await spaeter(r.callId); await K.dialerKiTakt(); await D.dialerKiHandeln(r.callId);
  ok((await liste()).kiAllein === false && (await anruf(r.callId)).ergebnis === null && !!(await wartet(r.callId)), "der Schalter ist ab Werk aus: Die KI schlägt vor und bucht nichts, das Gespräch wartet oben");
  ok((await kiAllein(true)).ok && (await liste()).kiAllein === true && (await ruf(`${SEITE}/einstellung`, { kiAllein: "ja" })).status === 400, "der Schalter lässt sich auf der Seite umlegen");
  await K.dialerKiTakt(); await K.dialerKiTakt();
  const a = await anruf(r.callId), f = await karteLesen(k.id);
  ok(a.ergebnis?.von === "ki" && a.ergebnis.wert === "erreicht_interesse" && f.rum === `${morgen} 10:00` && f.rueckruf_agent_id === CHEF && (await verlauf(k.id, "anruf")).length === 1, "nach 90 Sekunden trägt sie Interesse und Rückruf einmal ein", { a: a.ergebnis, f: f.rum });
  for (const [n, was, x] of [
    [121, "nicht sicher", { sicher: false }], [122, "kein Interesse", { ergebnis: "erreicht_kein_interesse", beleg: SATZ.nein, rueckruf: null }],
    [123, "falsche Nummer", { ergebnis: "nummer_falsch", gespraechspartner: "falsche_nummer", rueckruf: null }], [124, "will keinen Kontakt mehr", { keinKontakt: { beleg: SATZ.schluss } }],
  ] as const) {
    kiAntwort = ki(x);
    const kx = await karte(n), rx = await gespraech(kx.key);
    await bisFertig(rx.callId); await spaeter(rx.callId); await K.dialerKiTakt();
    ok((await anruf(rx.callId)).ergebnis === null && (await verlauf(kx.id, "anruf")).length === 0 && (await liste()).offen.some((o: any) => o.callId === rx.callId), `wartet auf Justins Klick: ${was}`);
    if (n === 124) {
      const u = await ruf(`${SEITE}/anruf/${rx.callId}/uebernehmen`, { ergebnis: "erreicht_kein_interesse", aufgaben: [], nachfassStoppen: true });
      ok(u.j.ok && (await inListe(kx.key)).gruppe === "gesperrt", "sein Klick sperrt den Kontakt für alle", u.j);
    }
  }
  kiAntwort = ki();
}

abschnitt("W13 Website, Mail-Entwurf, Störung der KI");
{
  const k = await karte(13);
  const w = await ruf(`${SEITE}/lead/${k.key}/website`, { aktion: "eintragen", url: "www.beispielbau-weg.de/kontakt?x=1" });
  ok(w.j.ok && w.j.website?.stufe === "bestaetigt" && (await inListe(k.key)).website?.host === "beispielbau-weg.de" && (await inListe(k.key)).gruppe === "neu", "Website eingetragen; der Lead bleibt „neu“", w);
  ok((await ruf(`${SEITE}/lead/${k.key}/website`, { aktion: "eintragen", url: "javascript:alert(1)" })).status === 400, "keine gefährliche Adresse");
  await ruf(`${SEITE}/lead/${k.key}/website`, { aktion: "falsch" });
  ok((await karteLesen(k.id)).website === null, "„falsch“ räumt sie wieder weg");

  const TEXT = `Guten Tag,\n\nSie wollten den Ablauf in Ruhe lesen. Zuerst gründen wir die Gesellschaft, danach kümmern wir uns um das Geschäftskonto.\n\nViele Grüße`;
  kiAntwort = ki({ mail: { betreff: "Ablauf Ihrer US-Gesellschaft", text: TEXT, warum: "Will den Ablauf lesen", beleg: SATZ.mail } });
  const r = await gespraech(k.key), a = await bisFertig(r.callId);
  ok(a.ki?.mail?.betreff === "Ablauf Ihrer US-Gesellschaft", "der Mail-Vorschlag kommt durch die Wortregeln", a.ki);
  const ohne = await ruf(`${SEITE}/anruf/${r.callId}/entwurf`, { betreff: a.ki.mail.betreff, text: a.ki.mail.text });
  ok(ohne.status === 503 && /Gmail/.test(ohne.j.error), "ohne Gmail: ein klarer Satz, nichts verschluckt", ohne);
  ok((await ruf(`${SEITE}/anruf/${r.callId}/entwurf`, { betreff: "Ablauf", text: TEXT.replace("Geschäftskonto.", "Geschäftskonto. Das garantieren wir.") })).status === 422, "die Wortregeln gelten auch für Justins eigene Änderung");
  const lagen: any[] = [];
  const wer = { id: CHEF, name: "Prüfchef Eins" }, ablegen = async (m: any) => { lagen.push(m); return "entwurf-1"; };
  const [m1, m2] = await Promise.all([D.dialerEntwurf(r.callId, { betreff: "Ablauf", text: TEXT }, wer, { ablegen }), D.dialerEntwurf(r.callId, { betreff: "Ablauf", text: TEXT }, wer, { ablegen })]);
  ok(m1.ok && m2.ok && lagen.length === 1 && lagen[0].an === mail(13), "genau ein Entwurf, an die Adresse der Karte", { m1, m2, lagen });
  kiAntwort = 500;
  const k2 = await karte(131), r2 = await gespraech(k2.key), a2 = await bisFertig(r2.callId);
  ok(a2.kiStatus === "fehler" && a2.protokoll && /noch einmal/.test(a2.kiHinweis), "KI gestört: Protokoll da, Auswertung kommt später", a2);
  kiAntwort = ki();
  await sql`UPDATE fiaon_dialer_anruf SET ki_naechster_am = NOW() - INTERVAL '1 minute', created_at = NOW() - INTERVAL '5 minutes' WHERE call_id = ${r2.callId}`;
  await K.dialerKiTakt();
  ok((await anruf(r2.callId)).kiStatus === "fertig", "der Takt holt sie nach");
  await sql`UPDATE fiaon_dialer_anruf SET ki_status = 'laeuft', ki_versuche = 4, ki = NULL, updated_at = NOW() - INTERVAL '20 minutes', created_at = NOW() - INTERVAL '30 minutes' WHERE call_id = ${r2.callId}`;
  await K.dialerKiTakt();
  const zu = await anruf(r2.callId);
  ok(zu.kiStatus === "fehler" && /selbst ein/.test(zu.kiHinweis), "bricht der letzte Versuch mittendrin ab, hängt nichts für immer", zu);
}

abschnitt("W15 Wer hat angerufen? Der Satz in der Nachfass-Mail");
{
  const LP = await import("../server/lib/fiaon-global-lead-post");
  const LINK = { url: "https://fiaon.com/g/AbCdEfGh23", bis: null };
  const satz = async (k: { anfrage: number }) => { const l = (await LP.leadLageLesen(k.anfrage))!; return LP.nachfassFuer(1, l, LINK, new Date()).bloecke.map((b: any) => b.text ?? "").join("\n"); };
  const k = await karte(15);
  const r = await waehlen(await inListe(k.key)); await ende(r, "no-answer", { klingeln: 25 }); await anruf(r.callId);
  ok(/^ich habe heute versucht, Sie anzurufen, leider ohne Glück\./m.test(await satz(k)) && !/Vera/.test(await satz(k)), "Justin hat angerufen: Seine Mail sagt „ich“, nicht „mein Kollege Vera“", await satz(k));
  await F.firmaAnrufSpeichern(k.id, { ergebnis: "mailbox" }, { id: TEAM, name: "Vera Vertrieb" }, { notizPflicht: false });
  ok(/Vera Vertrieb hat heute versucht, Sie anzurufen/.test(await satz(k)), "hat das Team angerufen, steht dessen Name da", await satz(k));
  await sql`UPDATE fiaon_firmen_log SET agent_id = NULL WHERE firma_id = ${k.id} AND art = 'anruf'`;
  ok(!/versucht, Sie anzurufen/.test(await satz(k)), "ohne Person im Verlauf behauptet die Mail keinen Anruf", await satz(k));
}

abschnitt("W16 Ein Nein wird berichtigt oder überholt");
{
  const wa = (n: number, text: string) => sql`INSERT INTO fiaon_whatsapp (nummer, richtung, typ, text, created_at) VALUES (${nummer(n).slice(1)}, 'rein', 'text', ${text}, NOW() - INTERVAL '10 minutes')`;
  const a = await karte(16);
  await ruf(`${SEITE}/lead/${a.key}/ergebnis`, { ergebnis: "erreicht_kein_interesse" });
  await sql`UPDATE fiaon_firmen_log SET created_at = NOW() - INTERVAL '3 days' WHERE firma_id = ${a.id}`;
  await wa(16, "Doch Interesse, bitte rufen Sie an");
  ok((await inListe(a.key)).gruppe === "rueckruf", "nach dem Nein schreibt er: wieder oben unter „Rückruf“");
  const ra = await waehlen(await inListe(a.key)); await verbinden(ra, { waehlbar: nummer(16) }); await ende(ra, "completed"); await anruf(ra.callId);
  const ea = await ruf(`${SEITE}/anruf/${ra.callId}/ergebnis`, { ergebnis: "mailbox" }), za = await inListe(a.key), fa = await karteLesen(a.id);
  ok(fa.status === "wiedervorlage" && za.gruppe !== "abgelehnt" && za.wiederAm && ea.j.erledigt.includes(za.wiederAm), "Mailbox: Der Lead bleibt in der Reihe, und die Quittung sagt dasselbe wie die Liste", { s: fa.status, za, e: ea.j.erledigt });
  for (const [n, falsch, richtig] of [[161, "nummer_falsch", "mailbox"], [162, "erreicht_kein_interesse", "nicht_erreicht"]] as const) {
    const k = await karte(n), r = await gespraech(k.key); await bisFertig(r.callId);
    await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: falsch });
    const e = await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: richtig }), z = await inListe(k.key);
    const [anf] = (await sql`SELECT status FROM fiaon_anfragen WHERE id = ${k.anfrage}`) as any[];
    ok(z.gruppe === "nicht_erreicht" && z.versuche === 1 && (await karteLesen(k.id)).status === "wiedervorlage" && anf.status === "in_arbeit" && e.j.erledigt.includes(z.wiederAm), `„${falsch}“ auf „${richtig}“ berichtigt: Karte, Reihe und Anfrage stimmen`, { z, e: e.j, anf });
  }
  const c = await karte(163);
  await ruf(`${SEITE}/lead/${c.key}/ergebnis`, { ergebnis: "erreicht_kein_interesse" });
  await sql`UPDATE fiaon_firmen_log SET created_at = NOW() - INTERVAL '3 days' WHERE firma_id = ${c.id}`;
  const rc = await gespraech(c.key); await bisFertig(rc.callId);
  const ec = await ruf(`${SEITE}/anruf/${rc.callId}/ergebnis`, { ergebnis: "mailbox" });
  ok((await inListe(c.key)).gruppe === "abgelehnt" && ec.j.erledigt.includes("Bleibt unter „Kein Interesse“") && !ec.j.erledigt.some((s: string) => /^Wieder dran/.test(s)), "ein gültiges Nein bleibt eines, und niemand verspricht „Wieder dran am …“", ec.j);
}

abschnitt("W17 Gespräch ohne Ergebnis");
{
  kiAntwort = ki({ ergebnis: "erreicht_kein_interesse", beleg: SATZ.nein, rueckruf: null, aufgaben: [], keinKontakt: { beleg: SATZ.schluss } });
  const k = await karte(17), r = await gespraech(k.key); await bisFertig(r.callId);
  const z = await inListe(k.key);
  ok(!z.dran && z.gruppe !== "neu" && /^Heute \d\d:\d\d angerufen, Ergebnis fehlt/.test(z.stand) && z.versuche === 1, "ohne Ergebnis weiter: nicht noch einmal dran, nicht „neu“, der Satz sagt es", z);
  ok(await D.dialerGespraechOffen(k.id), "so lange geht keine Nachfass-Mail hinaus — schon gar nicht nach „rufen Sie nie wieder an“");
  await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "nicht_erreicht" });
  ok(await D.dialerGespraechOffen(k.id) && !!(await wartet(r.callId)), "„nicht mehr kontaktieren“ hält sie auch danach an, bis Justin entschieden hat");
  await ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "nicht_erreicht", aufgaben: [], nachfassStoppen: false });
  ok(!(await D.dialerGespraechOffen(k.id)), "… danach ist der Weg wieder frei");
  kiAntwort = ki();
  // KI-Pause: Schon die Abschrift bleibt liegen.
  const { kiPauseZwischenspeicherLeeren } = await import("../server/lib/fiaon-ki-pause");
  await setze("ki_pause", JSON.stringify({ an: true, art: "hand", seit: new Date().toISOString(), von: "Prüfstand", anbieter: "openai" })); kiPauseZwischenspeicherLeeren();
  const k2 = await karte(171), z2 = await inListe(k2.key), r2 = await waehlen(z2); await verbinden(r2, z2); await ende(r2, "completed"); await aufnahme(r2); await warte(300);
  const a2 = await anruf(r2.callId), o2 = await wartet(r2.callId), n2 = await inListe(k2.key);
  ok(a2.kiStatus === "wartet" && /Pause/.test(a2.kiHinweis ?? ""), "KI-Pause: Das Gespräch sagt, warum nichts kommt", a2);
  ok(o2?.kiLaeuft === true && !n2.dran && n2.gruppe !== "neu", "… es steht oben, und der Lead ist nicht „noch nie kontaktiert“", { o2, n2 });
  await sql`DELETE FROM fiaon_settings WHERE key = 'ki_pause'`; kiPauseZwischenspeicherLeeren();
}

abschnitt("W18 Angebot ohne Karte: Notiz und Protokoll — und die Karte kommt später");
{
  const a = await angebot(18), z = await inListe(a.key);
  const r = await waehlen(z); await verbinden(r, z); await ende(r, "no-answer", { klingeln: 25 }); await anruf(r.callId);
  const e = await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "nicht_erreicht", notiz: "Sekretariat: ab 14 Uhr wieder da" });
  const v = async (key: string) => ((await ruf(`${SEITE}/lead/${key}`)).j.lead.verlauf as any[]);
  ok(e.j.erledigt.includes("Notiz eingetragen") && (await v(a.key)).some((x) => /ab 14 Uhr/.test(x.text ?? "")), "die Notiz nach „nicht erreicht“ steht am Angebot", { e: e.j, v: (await v(a.key)).map((x) => [x.titel, x.text]) });
  await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "nicht_erreicht", notiz: "Sekretariat: ab 14 Uhr wieder da" });
  ok((await v(a.key)).filter((x) => /ab 14 Uhr/.test(x.text ?? "")).length === 1 && ((await sql`SELECT updated_at::text AS u FROM fiaon_global_angebote WHERE id = ${a.id}`) as any[])[0].u === a.u, "… genau einmal, updated_at unberührt");
  const b = await angebot(181), rb = await gespraech(b.key);
  await ruf(`${SEITE}/anruf/${rb.callId}/ergebnis`, { ergebnis: "erreicht_interesse" }); await bisFertig(rb.callId);
  ok((await v(b.key)).some((x) => x.art === "gespraech" && /US-Gesellschaft/.test(x.text ?? "") && /Fertighäuser/.test(x.text ?? "")), "schnell getippt: Protokoll und Notiz der KI stehen trotzdem in der Zeitleiste", (await v(b.key)).map((x) => [x.art, x.titel]));

  const c = await angebot(182), rc = await gespraech(c.key); await bisFertig(rc.callId);
  const k = await karte(182); // dieselbe Mail und Nummer: Das Angebot bekommt nach dem Anruf eine Karte
  const o = await wartet(rc.callId), l = await ruf(`${SEITE}/lead/${c.key}`);
  ok(o?.key === k.key && l.j.lead.key === k.key && l.j.angefragt === c.key, "Karte kam erst nach dem Anruf: Leiste und alter Link führen zur Karte", { o, l: l.j.lead?.key, a: l.j.angefragt });
  const ec = await ruf(`${SEITE}/anruf/${rc.callId}/ergebnis`, { ergebnis: "erreicht_interesse" });
  ok(ec.j.ok && (await verlauf(k.id, "anruf")).length === 1 && (await verlauf(k.id, "protokoll")).length === 1 && (await anrufLesen(rc.callId)).firma_id === k.id, "… und das Ergebnis landet samt Protokoll an der Karte", { e: ec.j, l: (await verlauf(k.id)).map((x) => [x.art, x.ergebnis]) });
}

abschnitt("W19 Der Anruf-Auftrag geht nach einer Berichtigung wieder auf");
{
  const { auftragFuerKunden } = await import("../server/routes/fiaon-betreiber-todo");
  const k = await karte(19);
  await auftragFuerKunden({ personId: null, ref: null, titel: "Bitte anrufen", text: "Prüfstand", faelligAm: berlinToday(), schluessel: `global-anfrage:${k.anfrage}`, quelle: "global", bereich: "sonstiges", agentId: TEAM, autorName: "Prüfstand", anlageText: "Prüfstand" } as any);
  const auftrag = async () => (await aufgaben(`global-anfrage:${k.anfrage}`))[0];
  const r = await gespraech(k.key); await bisFertig(r.callId);
  await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "erreicht_interesse" });
  ok((await auftrag()).status === "erledigt", "„Interesse“ schließt den Auftrag des Teams");
  const m = teamMails.length;
  await ruf(`${SEITE}/anruf/${r.callId}/ergebnis`, { ergebnis: "nicht_erreicht" }); await warte(100);
  const t = await auftrag();
  ok(t.status !== "erledigt" && t.zustaendig_agent_id === TEAM && teamMails.length === m, "auf „nicht erreicht“ berichtigt: Er ist wieder offen, ohne Mail ans Team", { s: t.status, z: t.zustaendig_agent_id, m: teamMails.length - m });
}

abschnitt("W20 Die KI kommt zu spät: Ein neueres Ergebnis gewinnt");
{
  await kiAllein(true);
  const k = await karte(20), r = await gespraech(k.key); await bisFertig(r.callId);
  const e = await ruf(`${SEITE}/lead/${k.key}/ergebnis`, { ergebnis: "erreicht_kein_interesse" });
  await spaeter(r.callId); await K.dialerKiTakt(); await D.dialerKiHandeln(r.callId);
  ok(e.j.ok && (await karteLesen(k.id)).status === "kein_interesse" && (await verlauf(k.id, "anruf")).length === 1 && (await anruf(r.callId)).ergebnis?.von === "justin", "„Weiter ohne Ergebnis“, dann doch eingetragen: Es ist dasselbe Gespräch, die KI bucht nichts daneben", { e: e.j, l: (await verlauf(k.id)).map((x) => [x.art, x.ergebnis]) });

  const k2 = await karte(201);
  kiAntwort = 500; const alt = await gespraech(k2.key); await bisFertig(alt.callId);
  await sql`UPDATE fiaon_calls SET beginn = NOW() - INTERVAL '40 minutes', ende = NOW() - INTERVAL '38 minutes' WHERE id = ${alt.callId}`;
  kiAntwort = ki(); const neu = await gespraech(k2.key); await bisFertig(neu.callId);
  await ruf(`${SEITE}/anruf/${neu.callId}/uebernehmen`, { ergebnis: "erreicht_kein_interesse", aufgaben: [], nachfassStoppen: false });
  await sql`UPDATE fiaon_dialer_anruf SET ki_naechster_am = NOW() - INTERVAL '1 minute', created_at = NOW() - INTERVAL '40 minutes' WHERE call_id = ${alt.callId}`;
  await K.dialerKiTakt(); await spaeter(alt.callId); await sql`UPDATE fiaon_calls SET ende = NOW() - INTERVAL '38 minutes' WHERE id = ${alt.callId}`; await K.dialerKiTakt(); await D.dialerKiHandeln(alt.callId);
  ok((await anruf(alt.callId)).kiStatus === "fertig" && (await karteLesen(k2.id)).status === "kein_interesse" && (await inListe(k2.key)).gruppe === "abgelehnt", "das ältere Gespräch wird erst danach gelesen: Justins Nein bleibt", { s: (await karteLesen(k2.id)).status });
  ok(!(await wartet(alt.callId)), "… und das überholte Gespräch wartet auf niemanden");

  const k3 = await karte(202), r3 = await gespraech(k3.key); await bisFertig(r3.callId);
  await sql`UPDATE fiaon_calls SET beginn = NOW() - INTERVAL '5 hours', ende = NOW() - INTERVAL '290 minutes' WHERE id = ${r3.callId}`;
  await K.dialerKiTakt(); await sql`UPDATE fiaon_dialer_anruf SET ki_am = NOW() - INTERVAL '2 minutes', created_at = NOW() - INTERVAL '5 hours' WHERE call_id = ${r3.callId}`; await K.dialerKiTakt();
  const [l3] = await verlauf(k3.id, "anruf"), c3 = await anrufLesen(r3.callId);
  ok(l3 && new Date(l3.created_at).getTime() === new Date(c3.beginn).getTime(), "spät nachgetragen: Die Zeile steht, wo telefoniert wurde, nicht bei „jetzt“", { l: l3?.created_at, c: c3.beginn });
}

abschnitt("W21 Das Formular ist offen, „Später entscheiden“");
{
  const k = await karte(21), r = await gespraech(k.key); await bisFertig(r.callId); await spaeter(r.callId);
  await ruf(`${SEITE}/anruf/${r.callId}/offen`, { offen: true });
  await D.dialerKiHandeln(r.callId); await K.dialerKiTakt();
  ok((await anruf(r.callId)).ergebnis === null, "Justin liest noch: Die KI bucht nichts, auch nicht nach 90 Sekunden");
  await ruf(`${SEITE}/anruf/${r.callId}/offen`, { offen: false });
  await sql`UPDATE fiaon_dialer_anruf SET offen_bis = NOW() - INTERVAL '2 minutes' WHERE call_id = ${r.callId}`; await K.dialerKiTakt();
  ok((await anruf(r.callId)).ergebnis?.von === "ki", "… 90 Sekunden, nachdem er weitergezogen ist, trägt sie ein");
  const k2 = await karte(211), r2 = await gespraech(k2.key); await bisFertig(r2.callId);
  await ruf(`${SEITE}/anruf/${r2.callId}/offen`, { offen: false, spaeter: true }); await spaeter(r2.callId); await K.dialerKiTakt(); await D.dialerKiHandeln(r2.callId);
  ok((await anruf(r2.callId)).ergebnis === null && !!(await wartet(r2.callId)), "„Später entscheiden“: Das entscheidet nur er, das Gespräch wartet oben");
  // Was die Prüfung nicht durchließ, darf nicht still verschwinden.
  kiAntwort = ki({ rueckruf: { tag: morgen, zeit: "10:00", beleg: "Rufen Sie mich morgen um 10 an" } });
  const k3 = await karte(212), r3 = await gespraech(k3.key), a3 = await bisFertig(r3.callId); await spaeter(r3.callId); await K.dialerKiTakt();
  ok(a3.ki.offen.length === 1 && /Rückruf/.test(a3.ki.offen[0]) && (await anruf(r3.callId)).ergebnis === null && !!(await wartet(r3.callId)), "Rückruf ohne passenden Beleg: nichts gebucht, er steht als Frage bei Justin", a3.ki.offen);
  await ruf(`${SEITE}/anruf/${r3.callId}/ergebnis`, { ergebnis: "mailbox" });
  ok(!!(await wartet(r3.callId)), "… auch, wenn er schnell etwas anderes getippt hat");
  kiAntwort = ki();
}

abschnitt("W22 Justins Text ersetzt den der KI, sein Nein auch die Folgen");
{
  const FALSCH = "Will im Januar gründen und hat ein Budget von 50.000 Euro genannt. Sein Partner redet mit.", RICHTIG = "Will im Januar gründen und hat ein Budget von 5.000 Euro genannt. Sein Partner redet mit.";
  kiAntwort = ki({ notiz: FALSCH });
  const k = await karte(22), r = await gespraech(k.key); await bisFertig(r.callId); await spaeter(r.callId); await K.dialerKiTakt();
  ok((await anruf(r.callId)).ergebnis?.von === "ki", "die KI hat ihren Text schon eingetragen");
  await ruf(`${SEITE}/anruf/${r.callId}/uebernehmen`, { ergebnis: "erreicht_interesse", notiz: RICHTIG, rueckrufTag: morgen, rueckrufZeit: "10:00", aufgaben: [], nachfassStoppen: false });
  const l = await verlauf(k.id), f = await karteLesen(k.id), lead = (await ruf(`${SEITE}/lead/${k.key}`)).j.lead;
  ok(!l.some((x) => /50\.000/.test(x.notiz ?? "")) && !/50\.000/.test(f.notiz ?? "") && /5\.000/.test(f.notiz) && lead.erzaehlt === RICHTIG && l.filter((x) => (x.notiz ?? "").includes(RICHTIG) && x.art !== "global").length === 1, "Anruf-Zeile, Karte und „Was er uns gesagt hat“ zeigen Justins Betrag, keine zweite Notiz", { l: l.map((x) => [x.art, x.notiz]), f: f.notiz, e: lead.erzaehlt });
  const b = await angebot(221), rb = await gespraech(b.key); await bisFertig(rb.callId); await spaeter(rb.callId); await K.dialerKiTakt();
  await ruf(`${SEITE}/anruf/${rb.callId}/uebernehmen`, { ergebnis: "erreicht_interesse", notiz: RICHTIG, rueckrufTag: morgen, rueckrufZeit: "10:00", aufgaben: [], nachfassStoppen: false });
  const [an] = (await sql`SELECT verlauf::text AS v, updated_at::text AS u FROM fiaon_global_angebote WHERE id = ${b.id}`) as any[];
  ok(!/50\.000/.test(an.v) && /5\.000/.test(an.v) && an.u === b.u, "… genauso am Angebot ohne Karte", an.v);
  kiAntwort = ki();
  kiDauerMs = 300;
  const k2 = await karte(222), r2 = await gespraech(k2.key);
  await ruf(`${SEITE}/anruf/${r2.callId}/ergebnis`, { ergebnis: "erreicht_kein_interesse" }); kiDauerMs = 0; await bisFertig(r2.callId); await D.dialerKiHandeln(r2.callId);
  ok((await aufgaben(`dialer:${r2.callId}:%`)).length === 0 && !(await wartet(r2.callId)), "nach seinem „Kein Interesse“ legt die KI keine Aufgabe an, und oben wartet nichts");
  const k3 = await karte(223), r3 = await gespraech(k3.key); await bisFertig(r3.callId);
  await ruf(`${SEITE}/anruf/${r3.callId}/ergebnis`, { ergebnis: "nummer_falsch" });
  ok((await aufgaben(`dialer:${r3.callId}:%`)).every((t) => t.status === "erledigt") && !(await wartet(r3.callId)), "lag die Aufgabe schon da, verschwindet sie mit dem Nein");
}

abschnitt("W23 Der Rückruf eines Kollegen auf allen drei Wegen");
{
  const team = async (id: number, tag = in4) => { await F.firmaAnrufSpeichern(id, { ergebnis: "nicht_erreicht", wiedervorlage: tag, rueckrufZeit: "10:00", notiz: null }, { id: TEAM, name: "Vera Vertrieb" }, { notizPflicht: false, rueckrufAgentId: TEAM } as any); await sql`UPDATE fiaon_firmen_log SET created_at = NOW() - INTERVAL '1 day' WHERE firma_id = ${id}`; };
  const hinweis = async (id: number) => (await verlauf(id, "notiz")).some((x) => /^Rückruf übernommen\. Vorher: Vera am .* um 10:00 Uhr\. Jetzt: Prüfchef am /.test(x.notiz ?? ""));
  const a = await karte(23); await angebot(23); await team(a.id);
  const ra = await gespraech(a.key); await bisFertig(ra.callId);
  const ea = await ruf(`${SEITE}/anruf/${ra.callId}/ergebnis`, { ergebnis: "erreicht_interesse", rueckrufTag: morgen, rueckrufZeit: "10:00" });
  ok(ea.j.erledigt.includes("Steht auch am Angebot") && ea.j.erledigt.some((s: string) => /^Ersetzt den Rückruf des Teams vom /.test(s)) && (await hinweis(a.id)), "über das Angebot: Die Quittung sagt, dass er ihn ersetzt, der Kollege liest es im Verlauf", ea.j);
  const b = await karte(231); await team(b.id);
  const zb = await inListe(b.key), rb = await waehlen(zb); await verbinden(rb, zb); await ende(rb, "no-answer", { klingeln: 25 });
  const tb = await anruf(rb.callId);
  ok(tb.erledigt.includes("Der Rückruf aus dem Team bleibt stehen") && tb.erledigt.includes((await inListe(b.key)).wiederAm), "die Technik lässt ihn stehen und nennt SEINEN Tag", tb.erledigt);
  const eb = await ruf(`${SEITE}/anruf/${rb.callId}/ergebnis`, { ergebnis: "nicht_erreicht", rueckrufTag: morgen, rueckrufZeit: "11:00" });
  ok(!eb.j.erledigt.some((s: string) => /bleibt stehen|^Wieder dran/.test(s)) && eb.j.erledigt.some((s: string) => /^Ersetzt den Rückruf des Teams/.test(s)) && (await hinweis(b.id)) && (await karteLesen(b.id)).rum === `${morgen} 11:00`, "bestätigt er mit eigenem Rückruf, stimmt die Quittung wieder", eb.j);
  const c = await karte(232); await team(c.id);
  const rc = await gespraech(c.key); await bisFertig(rc.callId); await spaeter(rc.callId); await K.dialerKiTakt(); await D.dialerKiHandeln(rc.callId);
  ok((await anruf(rc.callId)).ergebnis === null && (await karteLesen(c.id)).rum === `${in4} 10:00` && !!(await wartet(rc.callId)), "die KI ersetzt ihn nie allein: Das Gespräch wartet auf Justin", { a: (await anruf(rc.callId)).ergebnis, f: (await karteLesen(c.id)).rum });
  await kiAllein(false);
}

abschnitt("W14 Zugang, falsche Eingaben, nichts ging hinaus");
{
  const [c] = (await sql`SELECT call_id FROM fiaon_dialer_anruf ORDER BY call_id DESC LIMIT 1`) as any[];
  const [f] = (await sql`SELECT id FROM fiaon_firmen_leads ORDER BY id DESC LIMIT 1`) as any[];
  const wege: [string, unknown][] = [["", undefined], [`/lead/k${f.id}`, undefined], [`/anruf/${c.call_id}`, undefined], [`/anruf/${c.call_id}/ergebnis`, {}], [`/anruf/${c.call_id}/uebernehmen`, {}], [`/anruf/${c.call_id}/entwurf`, {}], [`/lead/k${f.id}/ergebnis`, {}], [`/lead/k${f.id}/website`, {}], [`/anruf/${c.call_id}/offen`, {}], ["/einstellung", {}]];
  const niemand: number[] = [], team: number[] = [];
  for (const [p, b] of wege) { niemand.push((await ruf(SEITE + p, b, "niemand")).status); team.push((await ruf(SEITE + p, b, "team")).status); }
  ok(niemand.every((s) => s === 401) && team.every((s) => s === 403), "alle zehn Adressen: ohne Anmeldung 401, Geschäftsführung 403", { niemand, team });
  const k = await karte(14);
  for (const b of [{}, { ergebnis: "x" }, { ergebnis: "mailbox", rueckrufTag: "2020-01-01" }, { ergebnis: "mailbox", rueckrufTag: morgen, rueckrufZeit: "23:00" }, { ergebnis: "erreicht_termin" }]) {
    const e = await ruf(`${SEITE}/lead/${k.key}/ergebnis`, b);
    ok(e.status === 400 && e.j.error && e.j.feld, `400 mit Satz und Feld: ${JSON.stringify(b)}`, e);
  }
  ok((await verlauf(k.id, "anruf")).length === 0, "nichts davon wurde gebucht");
  ok((await ruf(`${SEITE}/lead/k99999999`)).status === 404 && (await ruf(`${SEITE}/lead/x'; DROP`)).status === 404 && (await ruf(`${SEITE}/anruf/99999999`)).status === 404, "Unbekanntes: 404");
  const l = await liste();
  ok(l.luecken.length === 0 && new Set(l.zeilen.map((z: any) => z.key)).size === l.zeilen.length && l.gruppen.reduce((s: number, g: any) => s + g.anzahl, 0) === l.zeilen.length, "Liste ohne Lücken, jeder genau einmal, Summe stimmt", l.luecken);
  const mails = (await sql`SELECT event, empfaenger FROM fiaon_mail_log WHERE id > ${mailsVorher}`) as any[];
  ok(!mails.some((m) => /@example\.invalid$/.test(String(m.empfaenger ?? ""))) && !teamMails.some((m) => /@example\.invalid$/.test(String(m.an ?? ""))), "keine Mail an einen Lead", mails);
  ok((await sql`SELECT 1 FROM fiaon_whatsapp WHERE richtung = 'raus' AND created_at > NOW() - INTERVAL '15 minutes'`).length === 0, "keine WhatsApp");
  ok(FREMD.length === 0, "kein anderer Weg ins Netz", FREMD);
  const [n] = (await sql`SELECT COUNT(*)::int AS n FROM fiaon_ki_nutzung WHERE dienst = 'global-dialer'`) as any[];
  ok(n.n > 5, "die Kosten stehen unter „global-dialer“", n);
}

server.close();
console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot`);
process.exit(rot ? 1 : 0);
