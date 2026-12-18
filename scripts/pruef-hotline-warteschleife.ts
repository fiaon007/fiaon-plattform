// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-585 NACHTRAG 3 — DIE WARTESCHLEIFE DER HOTLINE
//
// Läuft gegen eine WEGWERF-Datenbank auf diesem Rechner (eigener Postgres in
// $TMPDIR, eigener Port, mit SSL wie in Produktion) — nie gegen Produktion.
// Twilio ist eine Attrappe (twilioClientSetzen): Es wird nichts gewählt.
// Geprüft wird der ganze Weg eines Anrufs mit echten SQL-Anweisungen:
//   Sprachwahl → Schlange (<Enqueue>) → Rufe ans Team → Musik-Teile →
//   Handy „Taste 1" / Browser-Annahme → genau EINER bekommt den Anrufer →
//   Aufnahme am Kunden-Anruf, übrige Rufe beendet → Ende „beendet";
//   niemand frei → <Leave/> → Mailbox; Auflegen in der Schleife → verpasst;
//   Notschalter → alter <Dial>; Prüfziel; Signaturwand.
// Aufruf: npx tsx scripts/pruef-hotline-warteschleife.ts
// ═══════════════════════════════════════════════════════════════════════════
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync, chmodSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AddressInfo } from "node:net";

let gruen = 0;
let rot = 0;
function ok(name: string, bedingung: boolean, hinweis = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); }
  else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
}
const titel = (t: string) => console.log(`\n${t}`);
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ── Wegwerf-Postgres ────────────────────────────────────────────────────────
function pgBin(name: string): string {
  for (const d of ["/opt/homebrew/opt/postgresql@16/bin", "/opt/homebrew/opt/postgresql@15/bin", "/usr/local/opt/postgresql@16/bin", "/usr/lib/postgresql/16/bin"]) {
    if (existsSync(path.join(d, name))) return path.join(d, name);
  }
  return name;
}
const ORDNER = mkdtempSync(path.join(tmpdir(), "pruef-hotline-pg-"));
const DATEN = path.join(ORDNER, "daten");
const PORT = 54000 + Math.floor(Math.random() * 900);
// macOS: ohne feste Locale bricht der Postmaster ab („multithreaded während des Starts").
const PG_ENV = { ...process.env, LC_ALL: "C", LANG: "C" };
function pgStart(): void {
  execFileSync(pgBin("initdb"), ["-D", DATEN, "-U", "pruef", "--auth=trust", "-E", "UTF8", "--locale=C"], { stdio: "ignore", env: PG_ENV });
  execFileSync("openssl", ["req", "-new", "-x509", "-days", "1", "-nodes", "-subj", "/CN=localhost",
    "-keyout", path.join(DATEN, "server.key"), "-out", path.join(DATEN, "server.crt")], { stdio: "ignore" });
  chmodSync(path.join(DATEN, "server.key"), 0o600);
  writeFileSync(path.join(DATEN, "pg_hba.conf"), "local all all trust\nhostssl all all 127.0.0.1/32 trust\nhost all all 127.0.0.1/32 trust\n");
  execFileSync(pgBin("pg_ctl"), ["-D", DATEN, "-w", "-l", path.join(ORDNER, "log.txt"), "-o",
    `-p ${PORT} -c ssl=on -c listen_addresses=127.0.0.1 -c unix_socket_directories=''`, "start"], { stdio: "ignore", env: PG_ENV });
  execFileSync(pgBin("createdb"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "pruef", "hotline"], { stdio: "ignore" });
}
function pgStopp(): void {
  if (process.env.PRUEF_PG_LOG) try { console.log(readFileSync(path.join(ORDNER, "log.txt"), "utf8").slice(-2000)); } catch { /* kein Protokoll */ }
  spawnSync(pgBin("pg_ctl"), ["-D", DATEN, "-m", "immediate", "stop"], { stdio: "ignore" });
  rmSync(ORDNER, { recursive: true, force: true });
}
function psql(sql: string): void {
  execFileSync(pgBin("psql"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "pruef", "-d", "hotline", "-v", "ON_ERROR_STOP=1", "-q", "-c", sql], { stdio: "pipe" });
}

const SCHEMA = `
CREATE TABLE fiaon_agents (id INT PRIMARY KEY, name TEXT, first_name TEXT, last_name TEXT, anrede TEXT, phone TEXT,
  active BOOLEAN DEFAULT TRUE, is_test_account BOOLEAN DEFAULT FALSE, pruefkonto BOOLEAN DEFAULT FALSE, rolle TEXT DEFAULT 'agent');
CREATE TABLE fiaon_persons (id INT PRIMARY KEY, first_name TEXT, last_name TEXT, company_name TEXT, contact_name TEXT);
CREATE TABLE fiaon_calls (id SERIAL PRIMARY KEY, person_id INT, agent_id INT NOT NULL, nummer TEXT, richtung TEXT,
  beginn TIMESTAMPTZ DEFAULT NOW(), status TEXT NOT NULL DEFAULT 'gewaehlt', twilio_sid TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ, zuordnung_herkunft TEXT, zustaendig_agent_id INT,
  ergebnis TEXT, ergebnis_am TIMESTAMPTZ, ende TIMESTAMPTZ, recording_url TEXT, recording_sid TEXT, transkript TEXT,
  zusammenfassung TEXT, transkript_grund TEXT, dauer_sek INT, angenommen_von TEXT, weg TEXT, ref TEXT);
CREATE TABLE fiaon_arbeitszeiten (agent_id INT, wochentag INT, von TIME, bis TIME);
CREATE TABLE fiaon_praesenz (agent_id INT, zuletzt TIMESTAMPTZ);
CREATE TABLE fiaon_softphone_praesenz (agent_id INT PRIMARY KEY, zuletzt_am TIMESTAMPTZ);
CREATE TABLE fiaon_settings (key TEXT PRIMARY KEY, value TEXT);
`;

async function main(): Promise<void> {
  pgStart();
  psql(SCHEMA);
  // Die Spalte der Warteschleife kommt aus der echten Migration.
  psql(readFileSync(path.resolve("db/migrations/142_telefon_hotline_warteschleife.sql"), "utf8"));

  process.env.DATABASE_URL = `postgres://pruef@127.0.0.1:${PORT}/hotline`;
  process.env.CRONS = "aus";
  process.env.NODE_ENV = "test";
  process.env.TWILIO_AUTH_TOKEN = "pruefstand-geheim";
  process.env.TWILIO_ACCOUNT_SID = "ACpruefstand";
  process.env.TWILIO_CALLER_ID = "+498941434379";
  process.env.TELEFON_PRUEFNUMMER = "+15550000001";
  delete process.env.TELEFON_PRUEFZIEL;
  delete process.env.HOTLINE_WARTESCHLEIFE;

  const express = (await import("express")).default;
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", () => r()));
  const port = (server.address() as AddressInfo).port;
  process.env.APP_BASE_URL = `http://127.0.0.1:${port}`;

  const h = await import("../server/lib/fiaon-hotline");
  const { signaturBauen, twilioClientSetzen } = await import("../server/lib/fiaon-aras-twilio-client");
  const { sqlPool } = await import("../server/lib/db-pool");
  const router = (await import("../server/routes/fiaon-telefonie")).default;
  app.use("/api/fiaon", router);

  // ── Twilio-Attrappe ───────────────────────────────────────────────────────
  type Ruf = { to: string; from: string; url: string; timeout: number; statusCallback: string };
  const rufe: Ruf[] = [];
  const beendet: { sid: string; status: string }[] = [];
  const aufnahmen: { sid: string; opts: any }[] = [];
  const schlangenWeg: string[] = [];
  let naechste = 1;
  let rufFehlerFuer: string | null = null;
  twilioClientSetzen({
    calls: Object.assign((sid: string) => ({
      update: async (o: any) => { beendet.push({ sid, status: o.status }); return { sid }; },
      recordings: { create: async (o: any) => { aufnahmen.push({ sid, opts: o }); return { sid: `RE${sid}` }; } },
    }), {
      create: async (o: any) => {
        if (rufFehlerFuer && String(o.to).startsWith(rufFehlerFuer)) throw new Error("Attrappe: Ruf abgelehnt");
        rufe.push(o); return { sid: `CAbein${naechste++}` };
      },
    }),
    queues: (sid: string) => ({ remove: async () => { schlangenWeg.push(sid); return true; } }),
  });

  const basis = `http://127.0.0.1:${port}`;
  async function twilio(pfad: string, body: Record<string, string>, signiert = true): Promise<{ status: number; text: string }> {
    const url = `${basis}/api/fiaon${pfad}`;
    const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
    if (signiert) headers["X-Twilio-Signature"] = signaturBauen("pruefstand-geheim", url, body);
    const r = await fetch(url, { method: "POST", headers, body: new URLSearchParams(body).toString() });
    return { status: r.status, text: await r.text() };
  }
  const zeile = async (id: number) => ((await sqlPool`SELECT * FROM fiaon_calls WHERE id = ${id}`) as any[])[0];

  // ── Daten: zwei Mitarbeiter im Dienst ─────────────────────────────────────
  const { berlinJetzt } = h;
  const jetzt = berlinJetzt();
  await sqlPool`INSERT INTO fiaon_agents (id, name, phone, rolle) VALUES
    (5, 'Erika Beispiel', NULL, 'agent'), (6, 'Max Muster', '+491701111111', 'agent'),
    (8, 'Vertrieb Leitung', '+491702222222', 'vertriebsleiter'),
    (928, 'Chef Prüfkonto', '+436640000000', 'admin')`;
  await sqlPool`UPDATE fiaon_agents SET is_test_account = TRUE, pruefkonto = TRUE WHERE id = 928`;
  for (const id of [5, 6, 8]) {
    await sqlPool`INSERT INTO fiaon_arbeitszeiten VALUES (${id}, ${jetzt.wochentag}, '00:00', '23:59')`;
    await sqlPool`INSERT INTO fiaon_praesenz VALUES (${id}, NOW())`;
  }
  // Erika sitzt am Rechner (Telefon im Office offen) → Browser; Max und die Leitung → Handy.
  await sqlPool`INSERT INTO fiaon_softphone_praesenz VALUES (5, NOW())`;

  const neuerAnruf = async (sid: string, von = "+491709999999"): Promise<number> => {
    const [r] = (await sqlPool`
      INSERT INTO fiaon_calls (agent_id, nummer, richtung, status, twilio_sid, zuordnung_herkunft)
      VALUES (8, ${von}, 'eingehend', 'laeuft', ${sid}, 'zustaendigkeit') RETURNING id`) as any[];
    return Number(r.id);
  };

  // ══ A. Jemand nimmt an (Handy, Taste 1) ═════════════════════════════════
  titel("A. Sprachwahl → Warteschleife → Handy drückt 1 → genau einer bekommt den Anrufer");
  const a = await neuerAnruf("CAkundeA");
  const spr = await twilio(`/telefon/hotline/sprache?anruf=${a}`, { Digits: "1", From: "+491709999999", To: "+498941434379", CallSid: "CAkundeA" });
  ok("Antwort ist <Enqueue> in die eigene Schlange", spr.status === 200 && spr.text.includes(`<Enqueue`) && spr.text.includes(`>hotline-${a}</Enqueue>`), spr.text.slice(0, 300));
  ok("waitUrl zeigt auf /hotline/warten mit Sprache de", spr.text.includes(`/api/fiaon/telefon/hotline/warten?anruf=${a}&amp;sprache=de`));
  ok("kein altes <Dial> mehr", !spr.text.includes("<Dial"));
  await warte(400);
  let z = await zeile(a);
  ok("Rufe ans Team gestartet (bereit)", z?.hotline_beine?.bereit === true, JSON.stringify(z?.hotline_beine));
  const zieleA = rufe.map((r) => r.to);
  ok("Browser von Erika (client:agent-5 mit Anrufer-Parameter)", zieleA.some((t) => t.startsWith("client:agent-5?") && t.includes("anrufer=%2B491709999999") && t.includes("sprache=de") && t.includes(`anruf=${a}`)), zieleA.join(" | "));
  ok("Handy von Max (+49170 111…)", zieleA.includes("+491701111111"));
  ok("Handy der Leitung (+49170 222…)", zieleA.includes("+491702222222"));
  ok("Erika (am Rechner) bekommt KEINEN Handy-Ruf", rufe.filter((r) => r.to.includes("agent-5") || r.to === "null").length === 1);
  ok("Absender aller Rufe = Hotline-Nummer", rufe.every((r) => r.from === "+498941434379"));
  ok("Klingeldauer 30 s", rufe.every((r) => r.timeout === h.HOTLINE_KLINGEL_SEK));
  ok("jeder Ruf meldet sein Ende an /hotline/bein-ende", rufe.every((r) => r.statusCallback.includes("/api/fiaon/telefon/hotline/bein-ende")));
  ok("drei Rufe gezählt", z?.hotline_beine?.gestartet === 3 && z?.hotline_beine?.beine?.length === 3, JSON.stringify(z?.hotline_beine));

  const w0 = await twilio(`/telefon/hotline/warten?anruf=${a}&sprache=de`, { QueueTime: "0", CallSid: "CAkundeA" });
  ok("Warten 0 s → warten_de_1 (Satz „Einen Moment bitte …“)", w0.text.includes("/ton/warten_de_1.wav") && !w0.text.includes("<Leave"), w0.text);
  const w16 = await twilio(`/telefon/hotline/warten?anruf=${a}&sprache=de`, { QueueTime: "16", CallSid: "CAkundeA" });
  ok("Warten 16 s → warten_de_2", w16.text.includes("/ton/warten_de_2.wav"), w16.text);

  const beinMax = rufe.find((r) => r.to === "+491701111111")!;
  const beinErika = rufe.find((r) => r.to.startsWith("client:agent-5"))!;
  const sidMax = `CAbein${rufe.indexOf(beinMax) + 1}`;
  const sidErika = `CAbein${rufe.indexOf(beinErika) + 1}`;
  const fragePfad = new URL(beinMax.url).pathname.replace("/api/fiaon", "") + new URL(beinMax.url).search;
  const frage = await twilio(fragePfad, { CallSid: sidMax, To: "+491701111111" });
  ok("Handy hört die Rückfrage mit Taste 1", frage.text.includes("<Gather") && frage.text.includes("drücken Sie die 1") && frage.text.includes("/hotline/bein-los"), frage.text.slice(0, 300));
  ok("Rückfrage nennt die Nummer des Anrufers", frage.text.includes("+491709999999"));

  // Beide wollen gleichzeitig — genau einer gewinnt.
  const losPfad = `/telefon/hotline/bein-los?anruf=${a}&agent=6`;
  const browserPfad = new URL(beinErika.url).pathname.replace("/api/fiaon", "") + new URL(beinErika.url).search;
  const [los, browser] = await Promise.all([
    twilio(losPfad, { Digits: "1", CallSid: sidMax }),
    twilio(browserPfad, { CallSid: sidErika }),
  ]);
  const gewinner = [los, browser].filter((x) => x.text.includes(`<Queue>hotline-${a}</Queue>`));
  ok("genau EINER holt den Anrufer ab (gleichzeitig angenommen)", gewinner.length === 1, `${los.text.slice(0, 160)} || ${browser.text.slice(0, 160)}`);
  const verlierer = [los, browser].find((x) => !x.text.includes("<Queue>"));
  ok("der andere hört „bereits angenommen“ und legt auf", !!verlierer && /bereits angenommen/.test(verlierer.text) && verlierer.text.includes("<Hangup/>"), verlierer?.text);
  await warte(300);
  z = await zeile(a);
  const sieger = Number(z?.hotline_beine?.angenommen);
  ok("Anruf-Zeile gehört dem, der angenommen hat", [5, 6].includes(sieger) && Number(z?.agent_id) === sieger && z?.zuordnung_herkunft === "angenommen", JSON.stringify({ agent: z?.agent_id, hb: z?.hotline_beine }));
  ok("Aufnahme läuft am Kunden-Anruf (zwei Spuren, Rückmeldung mit ?anruf=)", aufnahmen.some((x) => x.sid === "CAkundeA" && x.opts.recordingChannels === "dual" && String(x.opts.recordingStatusCallback).includes(`/telefon/aufnahme?anruf=${a}`)), JSON.stringify(aufnahmen));
  const siegerSid = sieger === 6 ? sidMax : sidErika;
  ok("übrige Rufe beendet (nicht der Gewinner)", beendet.some((b) => b.sid !== siegerSid) && !beendet.some((b) => b.sid === siegerSid), JSON.stringify(beendet));
  const spaet = await twilio(`/telefon/hotline/bein-los?anruf=${a}&agent=8`, { Digits: "1", CallSid: "CAbeinSpaet" });
  ok("wer NACH der Annahme die 1 drückt, bekommt den Anrufer nicht", !spaet.text.includes("<Queue>") && /bereits angenommen/.test(spaet.text), spaet.text);
  ok("die Zeile bleibt beim ersten", Number((await zeile(a))?.hotline_beine?.angenommen) === sieger);
  const wDanach = await twilio(`/telefon/hotline/warten?anruf=${a}&sprache=de`, { QueueTime: "90", CallSid: "CAkundeA" });
  ok("nach der Annahme kein <Leave/> (auch nach 90 s nicht)", !wDanach.text.includes("<Leave"), wDanach.text);
  const dial1 = await twilio(`/telefon/hotline/bein-dial?anruf=${a}&versuch=1`, { DialCallDuration: "0", DialCallStatus: "completed" });
  ok("Schlange in den ersten Sekunden leer → noch ein Versuch", dial1.text.includes("<Pause") && dial1.text.includes("versuch=2"), dial1.text);
  const dial3 = await twilio(`/telefon/hotline/bein-dial?anruf=${a}&versuch=3`, { DialCallDuration: "0" });
  ok("nach dem 3. Versuch auflegen", dial3.text.includes("<Hangup/>") && !dial3.text.includes("<Queue"), dial3.text);
  const dialFertig = await twilio(`/telefon/hotline/bein-dial?anruf=${a}&versuch=1`, { DialCallDuration: "184" });
  ok("nach einem echten Gespräch auflegen", dialFertig.text.includes("<Hangup/>"), dialFertig.text);
  const nachB = await twilio(`/telefon/hotline/nach-warten?anruf=${a}&sprache=de`, { QueueResult: "bridged", QueueSid: "QUa", CallSid: "CAkundeA", QueueTime: "12" });
  ok("verbunden → auflegen", nachB.text.includes("<Hangup/>"), nachB.text);
  await twilio(`/telefon/hotline/ende`, { CallSid: "CAkundeA", CallStatus: "completed" });
  await warte(300);
  z = await zeile(a);
  ok("Ende: Zeile steht auf „beendet“ (nicht „verpasst“)", z?.status === "beendet" && z?.ergebnis == null, `${z?.status} ${z?.ergebnis}`);
  ok("die Schlange wird bei Twilio gelöscht", schlangenWeg.includes("QUa"));

  // ══ B. Niemand nimmt an ══════════════════════════════════════════════════
  titel("B. Niemand nimmt an → <Leave/> → Mailbox");
  rufe.length = 0; beendet.length = 0;
  const b = await neuerAnruf("CAkundeB");
  await twilio(`/telefon/hotline/sprache?anruf=${b}`, { Digits: "", From: "+491709999999", To: "+498941434379", CallSid: "CAkundeB" });
  await warte(400);
  let zb = await zeile(b);
  const sidsB = (zb?.hotline_beine?.beine ?? []).map((x: any) => x.sid);
  ok("ohne Taste = Deutsch, drei Rufe", sidsB.length === 3 && zb?.hotline_beine?.sprache === "de", JSON.stringify(zb?.hotline_beine));
  for (const sid of sidsB.slice(0, 2)) await twilio(`/telefon/hotline/bein-ende?anruf=${b}&agent=1`, { CallSid: sid, CallStatus: "no-answer" });
  const wb1 = await twilio(`/telefon/hotline/warten?anruf=${b}&sprache=de`, { QueueTime: "31" });
  ok("ein Ruf klingelt noch → weiter Musik (Teil 3 mit „Vielen Dank für Ihre Geduld“)", wb1.text.includes("/ton/warten_de_3.wav"), wb1.text);
  await twilio(`/telefon/hotline/bein-ende?anruf=${b}&agent=1`, { CallSid: sidsB[2], CallStatus: "completed" });
  await twilio(`/telefon/hotline/bein-ende?anruf=${b}&agent=1`, { CallSid: sidsB[2], CallStatus: "completed" }); // doppelt gemeldet
  const wb2 = await twilio(`/telefon/hotline/warten?anruf=${b}&sprache=de`, { QueueTime: "33" });
  ok("alle Rufe vorbei → <Leave/>", wb2.text.includes("<Leave/>"), wb2.text);
  const nb = await twilio(`/telefon/hotline/nach-warten?anruf=${b}&sprache=de`, { QueueResult: "leave", QueueSid: "QUb", CallSid: "CAkundeB" });
  ok("Mailbox: Ansage + Aufnahme", nb.text.includes("/ton/mailbox_de.wav") && nb.text.includes("<Record"), nb.text.slice(0, 200));
  zb = await zeile(b);
  ok("Zeile „verpasst“, Ergebnis „nicht_angenommen“", zb?.status === "verpasst" && zb?.ergebnis === "nicht_angenommen", `${zb?.status} ${zb?.ergebnis}`);
  const wMax = await twilio(`/telefon/hotline/warten?anruf=${b}&sprache=de`, { QueueTime: String(h.HOTLINE_WARTE_MAX_SEK) });
  ok("Höchstzeit erreicht → <Leave/>", wMax.text.includes("<Leave/>"));

  // ══ C. Anrufer legt in der Schleife auf ═══════════════════════════════════
  titel("C. Anrufer legt in der Warteschleife auf → verpasst, Rufe beendet");
  rufe.length = 0; beendet.length = 0;
  const c = await neuerAnruf("CAkundeC");
  await twilio(`/telefon/hotline/sprache?anruf=${c}`, { Digits: "2", From: "+491709999999", To: "+498941434379", CallSid: "CAkundeC" });
  await warte(400);
  let zc = await zeile(c);
  ok("Taste 2 → Englisch in der Schleife", zc?.hotline_beine?.sprache === "en" && rufe.some((r) => r.to.includes("sprache=en")), JSON.stringify(zc?.hotline_beine));
  const wc = await twilio(`/telefon/hotline/warten?anruf=${c}&sprache=en`, { QueueTime: "0" });
  ok("englischer Teil 1 (mit Aufnahme-Hinweis)", wc.text.includes("/ton/warten_en_1.wav"), wc.text);
  const nc = await twilio(`/telefon/hotline/nach-warten?anruf=${c}&sprache=en`, { QueueResult: "hangup", QueueSid: "QUc", CallSid: "CAkundeC" });
  ok("aufgelegt → leere Antwort", nc.text.includes("<Response/>"), nc.text);
  await warte(400);
  zc = await zeile(c);
  ok("Zeile „verpasst“", zc?.status === "verpasst", zc?.status);
  ok("alle drei Rufe beendet", new Set(beendet.map((x) => x.sid)).size === 3, JSON.stringify(beendet));

  // ══ D. Kleinteile ════════════════════════════════════════════════════════
  titel("D. Teile, Hänger, Notschalter, Prüfziel, Signaturwand");
  ok("Teil 1 bei 0 s, Teil 6 bei 75 s, danach 3–6 im Kreis", h.warteTeil(0) === 1 && h.warteTeil(75) === 6 && h.warteTeil(90) === 3 && h.warteTeil(150) === 3, [0, 75, 90, 150].map(h.warteTeil).join(","));
  ok("Rufe nie gestartet (bereit fehlt) → nach 20 s <Leave/>", h.twimlWarten({ wartezeit: 21, sprache: "de", hb: { gestartet: 2, bereit: false } }).includes("<Leave/>"));
  ok("Rufe gescheitert (fehl = gestartet) → sofort <Leave/>", h.twimlWarten({ wartezeit: 0, sprache: "de", hb: { gestartet: 2, bereit: true, fehl: 2, ende: [] } }).includes("<Leave/>"));
  ok("ohne Zeile → nach 20 s <Leave/>", h.twimlWarten({ wartezeit: 25, sprache: "de", hb: null }).includes("<Leave/>"));

  rufe.length = 0;
  rufFehlerFuer = "+491702222222";
  const d = await neuerAnruf("CAkundeD");
  await twilio(`/telefon/hotline/sprache?anruf=${d}`, { Digits: "1", From: "+491709999999", To: "+498941434379", CallSid: "CAkundeD" });
  await warte(400);
  const zd = await zeile(d);
  ok("ein Ruf scheitert beim Start → gezählt (fehl 1), die anderen klingeln", zd?.hotline_beine?.fehl === 1 && zd?.hotline_beine?.beine?.length === 2, JSON.stringify(zd?.hotline_beine));
  rufFehlerFuer = null;

  process.env.HOTLINE_WARTESCHLEIFE = "aus";
  const e = await neuerAnruf("CAkundeE");
  const alt = await twilio(`/telefon/hotline/sprache?anruf=${e}`, { Digits: "1", From: "+491709999999", To: "+498941434379", CallSid: "CAkundeE" });
  ok("Notschalter HOTLINE_WARTESCHLEIFE=aus → alter <Dial>-Weg", alt.text.includes("<Dial") && !alt.text.includes("<Enqueue"), alt.text.slice(0, 200));
  delete process.env.HOTLINE_WARTESCHLEIFE;

  const fremd = await twilio(`/telefon/pruef-ziel`, { From: "+491709999999", To: "+19510000000" });
  ok("Prüfziel weist fremde Anrufer ab", fremd.text.includes("<Reject/>"));
  const eigen = await twilio(`/telefon/pruef-ziel`, { From: "+498941434379", To: "+19510000000" });
  ok("Prüfziel nimmt von der Hotline ab und drückt die 1", eigen.text.includes(`<Play digits="1"/>`));

  for (const p of ["/telefon/hotline/warten?anruf=1", "/telefon/hotline/nach-warten?anruf=1", "/telefon/hotline/bein?anruf=1", "/telefon/hotline/bein-los?anruf=1", "/telefon/hotline/bein-dial?anruf=1", "/telefon/hotline/bein-ende?anruf=1", "/telefon/pruef-ziel"]) {
    const r = await twilio(p, { CallSid: "CAx", Digits: "1" }, false);
    ok(`ohne Twilio-Signatur abgewiesen: ${p.split("?")[0]}`, r.status === 403, String(r.status));
  }

  // ══ E. US-/London-Nummer: englische Ansage, dann Sprachwahl (E-585 Nachtrag 5) ══════
  titel("E. Englische Nummer: Ansage englisch, Sprachwahl, ohne Taste Englisch, Taste 1 → Deutsch mit deutschem Hinweis");
  const startEn = await h.twimlHotlineStart({ anrufId: 77, anrufer: "+15550000002", hotlineNummer: "+19510000000", sprache: "en", aufnahmeCallback: "x" });
  ok("US-Nummer: englische Ansage + Sprachwahl, Standard Englisch", startEn.mitAuswahl && startEn.xml.includes("/ton/begruessung_en.wav")
    && startEn.xml.includes("/ton/sprachwahl.wav") && startEn.xml.includes("std=en"), startEn.xml);
  const startDe = await h.twimlHotlineStart({ anrufId: 78, anrufer: "+15550000002", hotlineNummer: "+498941434379", sprache: "de", aufnahmeCallback: "x" });
  ok("089: deutsche Ansage + Sprachwahl, ohne std", startDe.xml.includes("/ton/begruessung_de.wav") && !startDe.xml.includes("std=en"), startDe.xml);
  rufe.length = 0;
  const us1 = await neuerAnruf("CAkundeUS1");
  const ohneTaste = await twilio(`/telefon/hotline/sprache?anruf=${us1}&std=en`, { Digits: "", From: "+491709999999", To: "+19510000000", CallSid: "CAkundeUS1" });
  ok("US-Nummer ohne Taste → Englisch in der Schleife", ohneTaste.text.includes("sprache=en") && !ohneTaste.text.includes("hinweis_de"), ohneTaste.text.slice(0, 300));
  const us2 = await neuerAnruf("CAkundeUS2");
  const taste1 = await twilio(`/telefon/hotline/sprache?anruf=${us2}&std=en`, { Digits: "1", From: "+491709999999", To: "+19510000000", CallSid: "CAkundeUS2" });
  ok("US-Nummer + Taste 1 → deutscher Aufnahme-Hinweis, dann deutsche Schleife", taste1.text.includes("/ton/hinweis_de.wav") && taste1.text.includes("sprache=de")
    && taste1.text.indexOf("hinweis_de") < taste1.text.indexOf("<Enqueue"), taste1.text.slice(0, 400));
  const de2 = await neuerAnruf("CAkundeDE2");
  const taste2 = await twilio(`/telefon/hotline/sprache?anruf=${de2}`, { Digits: "2", From: "+491709999999", To: "+498941434379", CallSid: "CAkundeDE2" });
  ok("089 + Taste 2 → englische Schleife (Hinweis steckt in warten_en_1)", taste2.text.includes("sprache=en") && !taste2.text.includes("hinweis_de"), taste2.text.slice(0, 300));
  await warte(400);

  // Prüf-Durchlauf: der Prüfanruf geht nur ans Prüfziel, nie ans Team.
  process.env.TELEFON_PRUEFZIEL = "+19510000000";
  rufe.length = 0;
  const p = await neuerAnruf("CAprueff", "+15550000001");
  await twilio(`/telefon/hotline/sprache?anruf=${p}`, { Digits: "", From: "+15550000001", To: "+498941434379", CallSid: "CAprueff" });
  await warte(400);
  ok("Prüfanruf klingelt NUR beim Prüfziel", rufe.length === 1 && rufe[0].to === "+19510000000", rufe.map((r) => r.to).join(","));
  delete process.env.TELEFON_PRUEFZIEL;

  server.close();
  await sqlPool.end({ timeout: 2 }).catch(() => {});
}

main()
  .catch((e) => { rot++; console.error("ABBRUCH:", e); })
  .finally(() => {
    pgStopp();
    console.log(`\n${gruen} grün, ${rot} rot`);
    process.exit(rot ? 1 : 0);
  });
