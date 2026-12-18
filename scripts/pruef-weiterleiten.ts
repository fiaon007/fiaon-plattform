// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-585 NACHTRAG 9 (Teil 2) — WEITERLEITEN AN EINEN KOLLEGEN
//
// Wegwerf-Postgres + Twilio-Attrappe, echte Routen mit echter Signatur. Geprüft:
//   A. Eingehend weiterleiten: Aufnahme Teil 1 beendet, Kunde in Schlange weiter-<id>, Kollege klingelt mit
//      eigener Zeile („Weitergeleitet von …“), Zustand an der Zeile.
//   B. Ausgehend: das Kunden-Bein ist der Kind-Ruf des Browsers.
//   C. Annehmen: genau einer gewinnt; Aufnahme neu am Kunden-Bein für die NEUE Zeile; Abholen per <Dial><Queue>.
//   D. Aufnahme-Rückmeldung landet an der neuen Zeile (nicht an der alten).
//   E. Niemand nimmt an: einmal zurück an den Weiterleitenden; nimmt auch der nicht an → Schlange verlassen → Mailbox.
//   F. Sabotage: fremdes Gespräch, an sich selbst, doppelt weiterleiten, unsignierte Twilio-Aufrufe.
// Aufruf: npx tsx scripts/pruef-weiterleiten.ts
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
const ORDNER = mkdtempSync(path.join(tmpdir(), "pruef-weiter-pg-"));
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
  execFileSync(pgBin("createdb"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "pruef", "weiter"], { stdio: "ignore" });
}
function pgStopp(): void {
  if (process.env.PRUEF_PG_LOG) try { console.log(readFileSync(path.join(ORDNER, "log.txt"), "utf8").slice(-2000)); } catch { /* kein Protokoll */ }
  spawnSync(pgBin("pg_ctl"), ["-D", DATEN, "-m", "immediate", "stop"], { stdio: "ignore" });
  rmSync(ORDNER, { recursive: true, force: true });
}
function psql(sql: string): void {
  execFileSync(pgBin("psql"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "pruef", "-d", "weiter", "-v", "ON_ERROR_STOP=1", "-q", "-c", sql], { stdio: "pipe" });
}

const SCHEMA = `
CREATE TABLE fiaon_agents (id INT PRIMARY KEY, name TEXT, first_name TEXT, last_name TEXT, anrede TEXT, phone TEXT,
  active BOOLEAN DEFAULT TRUE, is_test_account BOOLEAN DEFAULT FALSE, pruefkonto BOOLEAN DEFAULT FALSE, rolle TEXT DEFAULT 'agent');
CREATE TABLE fiaon_persons (id INT PRIMARY KEY, first_name TEXT, last_name TEXT, company_name TEXT, contact_name TEXT);
CREATE TABLE fiaon_calls (id SERIAL PRIMARY KEY, person_id INT, agent_id INT NOT NULL, nummer TEXT, richtung TEXT,
  beginn TIMESTAMPTZ DEFAULT NOW(), status TEXT NOT NULL DEFAULT 'gewaehlt', twilio_sid TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ, zuordnung_herkunft TEXT, zustaendig_agent_id INT,
  ergebnis TEXT, ergebnis_am TIMESTAMPTZ, ende TIMESTAMPTZ, recording_url TEXT, recording_sid TEXT, transkript TEXT,
  zusammenfassung TEXT, transkript_grund TEXT, dauer_sek INT, angenommen_von TEXT, weg TEXT, ref TEXT,
  von_nummer TEXT, firma_id INT);
CREATE TABLE fiaon_arbeitszeiten (agent_id INT, wochentag INT, von TIME, bis TIME);
CREATE TABLE fiaon_praesenz (agent_id INT, zuletzt TIMESTAMPTZ);
CREATE TABLE fiaon_softphone_praesenz (agent_id INT PRIMARY KEY, zuletzt_am TIMESTAMPTZ);
CREATE TABLE fiaon_settings (key TEXT PRIMARY KEY, value TEXT);
`;

async function main(): Promise<void> {
  pgStart();
  psql(SCHEMA);
  psql(readFileSync(path.resolve("db/migrations/142_telefon_hotline_warteschleife.sql"), "utf8"));
  psql(readFileSync(path.resolve("db/migrations/144_anruf_weiterleitung.sql"), "utf8"));

  process.env.DATABASE_URL = `postgres://pruef@127.0.0.1:${PORT}/weiter`;
  process.env.CRONS = "aus";
  process.env.NODE_ENV = "test";
  process.env.TWILIO_AUTH_TOKEN = "pruefstand-geheim";
  process.env.TWILIO_ACCOUNT_SID = "ACpruefstand";
  process.env.TWILIO_CALLER_ID = "+498941434379";
  delete process.env.OPENAI_API_KEY; delete process.env.ANTHROPIC_API_KEY;

  const express = (await import("express")).default;
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", () => r()));
  const port = (server.address() as AddressInfo).port;
  process.env.APP_BASE_URL = `http://127.0.0.1:${port}`;

  const W = await import("../server/lib/fiaon-weiterleiten");
  const { signaturBauen, twilioClientSetzen } = await import("../server/lib/fiaon-aras-twilio-client");
  const { sqlPool } = await import("../server/lib/db-pool");
  const router = (await import("../server/routes/fiaon-telefonie")).default;
  app.use("/api/fiaon", router);

  // ── Twilio-Attrappe ───────────────────────────────────────────────────────
  const rufe: any[] = [];
  const umgeleitet: { sid: string; twiml: string }[] = [];
  const gestoppt: string[] = [];
  const aufnahmen: { sid: string; opts: any }[] = [];
  let naechste = 1;
  twilioClientSetzen({
    calls: Object.assign((sid: string) => ({
      update: async (o: any) => { if (o.twiml) umgeleitet.push({ sid, twiml: String(o.twiml) }); return { sid }; },
      recordings: Object.assign((rsid: string) => ({ update: async (o: any) => { if (o.status === "stopped") gestoppt.push(`${sid}/${rsid}`); return {}; } }), {
        list: async () => (sid.startsWith("CAkunde") || sid === "CAkind1" ? [{ sid: `RElauf-${sid}` }] : []),
        create: async (o: any) => { aufnahmen.push({ sid, opts: o }); return { sid: `REneu${aufnahmen.length}` }; },
      }),
    }), {
      create: async (o: any) => { rufe.push(o); return { sid: `CAbein${naechste++}` }; },
      list: async (o: any) => (o?.parentCallSid === "CAbrowser1" ? [{ sid: "CAkind1", status: "in-progress" }] : []),
    }),
    queues: () => ({ remove: async () => true }),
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

  // ── Daten: drei Mitarbeiter, zwei am Rechner ──────────────────────────────
  psql(`INSERT INTO fiaon_agents (id, name, first_name, last_name) VALUES (1, 'Erste Person', 'Erste', 'Person'), (2, 'Zweite Person', 'Zweite', 'Person'), (3, 'Dritte Person', 'Dritte', 'Person');
        INSERT INTO fiaon_praesenz (agent_id, zuletzt) VALUES (1, NOW()), (2, NOW()), (3, NOW() - INTERVAL '2 days');
        INSERT INTO fiaon_softphone_praesenz (agent_id, zuletzt_am) VALUES (1, NOW()), (2, NOW());`);

  titel("Kollegen-Liste");
  const kollegen = await W.kollegenFuerWeiterleitung(1);
  ok("ohne mich selbst, alle aktiven", kollegen.length === 2 && !kollegen.some((k) => k.agentId === 1), JSON.stringify(kollegen));
  ok("„am Rechner“ zuerst", kollegen[0]?.agentId === 2 && kollegen[0].frei === true, JSON.stringify(kollegen));

  // ── A. Eingehend ──────────────────────────────────────────────────────────
  titel("A. Eingehender Hotline-Anruf wird weitergeleitet");
  psql(`INSERT INTO fiaon_calls (id, person_id, agent_id, nummer, richtung, status, twilio_sid, von_nummer, hotline_beine)
        VALUES (500, 9, 1, '+4915112345678', 'eingehend', 'laeuft', 'CAkunde500', '+498941434379', '{"angenommen":1,"sprache":"de"}');
        SELECT setval('fiaon_calls_id_seq', 600);`);
  const a = await W.weiterleiten({ anrufId: 500, vonAgent: 1, vonName: "Erste", anAgent: 2 });
  ok("Antwort ok mit Namen", a.ok === true && (a as any).name === "Zweite Person", JSON.stringify(a));
  ok("Aufnahme Teil 1 am Kunden-Bein beendet", gestoppt.includes("CAkunde500/RElauf-CAkunde500"), gestoppt.join(","));
  const u = umgeleitet.find((x) => x.sid === "CAkunde500");
  ok("Kunde in Schlange weiter-500 mit Musik und Mailbox-Rückweg", !!u && /<Enqueue[^>]*waitUrl="[^"]*\/telefon\/weiter\/warten\?anruf=500&amp;sprache=de"/.test(u.twiml)
    && /action="[^"]*\/telefon\/weiter\/nach\?anruf=500/.test(u.twiml) && />weiter-500<\/Enqueue>/.test(u.twiml), u?.twiml);
  const r1 = rufe[0];
  ok("Kollege #2 klingelt im Office-Telefon mit „weiter=1“, Name und eigener Zeile",
    !!r1 && /^client:agent-2\?/.test(r1.to) && /weiter=1/.test(r1.to) && /von_name=Erste/.test(r1.to) && /anrufer=%2B4915112345678/.test(r1.to), r1?.to);
  ok("… mit 25 s Klingeln und Rückmeldung", r1?.timeout === 25 && /\/telefon\/weiter\/bein-ende\?anruf=500/.test(r1?.statusCallback ?? ""), r1?.statusCallback);
  ok("… Absender = Nummer des Gesprächs", r1?.from === "+498941434379", r1?.from);
  const o500 = await zeile(500);
  const neuId = Number(o500.weiterleitung?.neu);
  ok("Zustand an der alten Zeile (an, neu, kunde_sid, sprache)", o500.weiterleitung?.an === 2 && neuId > 600 && o500.weiterleitung?.kunde_sid === "CAkunde500" && o500.weiterleitung?.sprache === "de", JSON.stringify(o500.weiterleitung));
  const n1 = await zeile(neuId);
  ok("Neue Zeile für #2 (eingehend, läuft, Person bleibt, Herkunft vermerkt)", n1?.agent_id === 2 && n1.richtung === "eingehend" && n1.status === "laeuft" && n1.person_id === 9 && n1.weiterleitung?.aus === 500 && n1.twilio_sid === "CAbein1", JSON.stringify(n1));
  ok("Twilio-Kennung der ALTEN Zeile unverändert", o500.twilio_sid === "CAkunde500");

  const w1 = await twilio("/telefon/weiter/warten?anruf=500&sprache=de", { QueueTime: "3" });
  ok("Warteschleife spielt Musik (Teil 1)", /<Play>[^<]*\/ton\/warten_de_1\.wav<\/Play>/.test(w1.text), w1.text);
  ok("Doppelt weiterleiten, während es klingelt → abgelehnt", (await W.weiterleiten({ anrufId: 500, vonAgent: 1, vonName: "Erste", anAgent: 3 })).ok === false);

  // ── C. Annehmen ───────────────────────────────────────────────────────────
  titel("C. Kollege nimmt an");
  const b1 = await twilio(`/telefon/weiter/bein?anruf=500&neu=${neuId}&agent=2`, { CallSid: "CAbein1" });
  ok("Abholen per <Dial><Queue>weiter-500</Queue>", /<Dial action="[^"]*\/telefon\/weiter\/bein-dial\?anruf=500&amp;neu=\d+&amp;versuch=1"[^>]*><Queue>weiter-500<\/Queue><\/Dial>/.test(b1.text), b1.text);
  await warte(300);
  const neuAuf = aufnahmen.find((x) => x.sid === "CAkunde500");
  ok("Aufnahme neu am Kunden-Bein — für die NEUE Zeile", !!neuAuf && new RegExp(`/telefon/aufnahme\\?anruf=${neuId}$`).test(neuAuf.opts.recordingStatusCallback) && neuAuf.opts.recordingChannels === "dual", JSON.stringify(neuAuf?.opts));
  const b2 = await twilio(`/telefon/weiter/bein?anruf=500&neu=${neuId}&agent=2`, { CallSid: "CAbein1" });
  ok("Zweites Annehmen → „bereits übernommen“", /bereits übernommen/.test(b2.text));
  ok("Zustand: angenommen von #2; neue Zeile kennt das Kunden-Bein", (await zeile(500)).weiterleitung?.angenommen === 2 && (await zeile(neuId)).weiterleitung?.kunde_sid === "CAkunde500");
  const w2 = await twilio("/telefon/weiter/warten?anruf=500&sprache=de", { QueueTime: "200" });
  ok("Nach dem Annehmen verlässt die Schlange den Kunden nicht (auch nach Höchstzeit)", /<Play>/.test(w2.text), w2.text);

  // ── D. Aufnahme ───────────────────────────────────────────────────────────
  titel("D. Aufnahme-Rückmeldung");
  const d1 = await twilio(`/telefon/aufnahme?anruf=${neuId}`, { CallSid: "CAkunde500", RecordingSid: "REneu1", RecordingUrl: "https://api.twilio.com/x/REneu1", RecordingDuration: "42", RecordingStatus: "completed" });
  ok("Aufnahme-Route antwortet", d1.status < 500, String(d1.status));
  await warte(200);
  const nachD = await zeile(neuId);
  ok("Aufnahme hängt an der NEUEN Zeile", nachD.recording_sid === "REneu1" && nachD.twilio_sid === "CAbein1", JSON.stringify({ r: nachD.recording_sid, t: nachD.twilio_sid }));
  ok("… nicht an der alten", (await zeile(500)).recording_sid !== "REneu1");
  const bd = await twilio(`/telefon/weiter/bein-dial?anruf=500&neu=${neuId}&versuch=1`, { DialCallDuration: "42" });
  ok("Nach dem Gespräch: auflegen, neue Zeile beendet mit Dauer", /<Hangup\/>/.test(bd.text) && (await zeile(neuId)).status === "beendet" && (await zeile(neuId)).dauer_sek === 42, bd.text);

  // ── B. Ausgehend ──────────────────────────────────────────────────────────
  titel("B. Ausgehendes Gespräch wird weitergeleitet");
  psql(`INSERT INTO fiaon_calls (id, person_id, agent_id, nummer, richtung, status, twilio_sid, von_nummer)
        VALUES (510, 11, 1, '+447700900123', 'raus', 'laeuft', 'CAbrowser1', '+442045382727');`);
  const b = await W.weiterleiten({ anrufId: 510, vonAgent: 1, vonName: "Erste", anAgent: 2 });
  ok("ok", b.ok === true, JSON.stringify(b));
  ok("Kunden-Bein = Kind-Ruf des Browsers (umgeleitet, Aufnahme beendet)", umgeleitet.some((x) => x.sid === "CAkind1" && /weiter-510/.test(x.twiml)) && gestoppt.includes("CAkind1/RElauf-CAkind1"));
  ok("UK-Kunde → englische Warteschleife", umgeleitet.some((x) => x.sid === "CAkind1" && /sprache=en/.test(x.twiml)));
  ok("Absender = London (wie das Gespräch)", rufe.at(-1)?.from === "+442045382727", rufe.at(-1)?.from);

  // ── E. Niemand nimmt an ───────────────────────────────────────────────────
  titel("E. Niemand nimmt an → zurück → Mailbox");
  const o510 = await zeile(510);
  const neu510 = Number(o510.weiterleitung?.neu);
  const vorRufe = rufe.length;
  await twilio(`/telefon/weiter/bein-ende?anruf=510&neu=${neu510}&agent=2`, { CallSid: String(rufe.at(-1)?.to ? "CAbein2" : ""), CallStatus: "no-answer" });
  await warte(400);
  const zurueckRuf = rufe[vorRufe];
  ok("Einmal zurück an den Weiterleitenden (#1), mit „weiter=zurueck“", !!zurueckRuf && /^client:agent-1\?/.test(zurueckRuf.to) && /weiter=zurueck/.test(zurueckRuf.to), zurueckRuf?.to);
  ok("… Name sagt, wer nicht angenommen hat", /von_name=Zweite\+%28nicht\+angenommen%29|von_name=Zweite%20%28nicht%20angenommen%29/.test(zurueckRuf?.to ?? ""), zurueckRuf?.to);
  const st510 = (await zeile(510)).weiterleitung;
  ok("Zustand: zurück=ja, an=#1, neue Zeile", st510?.zurueck === true && st510?.an === 1 && Number(st510?.neu) !== neu510, JSON.stringify(st510));
  ok("Die Zeile des Kollegen steht auf „verpasst“", (await zeile(neu510)).status === "verpasst");
  await twilio(`/telefon/weiter/bein-ende?anruf=510&neu=${st510.neu}&agent=1`, { CallSid: "CAbeinX", CallStatus: "busy" });
  await warte(300);
  ok("Auch zurück nicht angenommen → Ende", (await zeile(510)).weiterleitung?.ende === true && rufe.length === vorRufe + 1);
  const w3 = await twilio("/telefon/weiter/warten?anruf=510&sprache=en", { QueueTime: "40" });
  ok("Warteschleife verlässt die Schlange", /<Leave\/>/.test(w3.text), w3.text);
  const n3 = await twilio("/telefon/weiter/nach?anruf=510&sprache=en", { QueueResult: "leave", QueueTime: "41" });
  ok("→ englische Mailbox mit Aufnahme", /mailbox_en\.wav/.test(n3.text) && /<Record /.test(n3.text), n3.text);
  ok("Höchstzeit ohne Annehmen → Leave", /<Leave\/>/.test(W.twimlWeiterWarten({ wartezeit: 80, sprache: "de", stand: { ...(await zeile(500)).weiterleitung, angenommen: null, ende: false } })));

  // ── F. Sabotage ───────────────────────────────────────────────────────────
  titel("F. Sabotage");
  psql(`INSERT INTO fiaon_calls (id, agent_id, nummer, richtung, status, twilio_sid) VALUES (520, 3, '+4915100000000', 'eingehend', 'laeuft', 'CAkunde520');`);
  ok("Fremdes Gespräch weiterleiten → abgelehnt", (await W.weiterleiten({ anrufId: 520, vonAgent: 1, vonName: "Erste", anAgent: 2 })).ok === false);
  ok("An sich selbst → abgelehnt", (await W.weiterleiten({ anrufId: 520, vonAgent: 3, vonName: "Dritte", anAgent: 3 })).ok === false);
  ok("An einen unbekannten Kollegen → abgelehnt", (await W.weiterleiten({ anrufId: 520, vonAgent: 3, vonName: "Dritte", anAgent: 99 })).ok === false);
  const unsig = await twilio("/telefon/weiter/bein?anruf=520&neu=1&agent=1", { CallSid: "CAx" }, false);
  ok("Unsignierter Twilio-Aufruf → abgewiesen", unsig.status === 403 || unsig.status === 401, String(unsig.status));
  const falsch = await twilio(`/telefon/weiter/bein?anruf=500&neu=99999&agent=3`, { CallSid: "CAy" });
  ok("Annehmen mit falscher Zeile → kein Abholen", !/<Queue>/.test(falsch.text), falsch.text);

  server.close();
  await sqlPool.end?.().catch?.(() => {});
}

main()
  .catch((e) => { rot++; console.error("ABBRUCH:", e); })
  .finally(() => {
    pgStopp();
    console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot`);
    process.exit(rot === 0 ? 0 : 1);
  });
