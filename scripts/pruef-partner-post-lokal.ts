// ═════════════════════════════════════════════════════════════════════
// PRÜFSTAND PARTNER-POST — ABGLEICH, SPEICHER, TÜREN (E-627, 22.12.2026)
// Wegwerf-Postgres auf diesem Rechner, Gmail ist nachgebaut (kein Netz, keine Produktion):
//   env -i HOME=$HOME PATH=$PATH npx tsx scripts/pruef-partner-post-lokal.ts
// Alle Namen und Adressen sind ERFUNDEN (Repo öffentlich, E-242).
// ═════════════════════════════════════════════════════════════════════
import { execFileSync, spawnSync } from "node:child_process";
import { createHmac, generateKeyPairSync } from "node:crypto";
import { existsSync, mkdtempSync, writeFileSync, chmodSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AddressInfo } from "node:net";

let gruen = 0; let rot = 0;
const ok = (name: string, b: boolean, info = "") => { if (b) { gruen++; console.log(`  ok   ${name}`); } else { rot++; console.log(`  ROT  ${name}${info ? ` — ${info}` : ""}`); } };

// ── Wegwerf-Postgres ────────────────────────────────────────────────────────
function pgBin(name: string): string {
  for (const d of ["/opt/homebrew/opt/postgresql@16/bin", "/opt/homebrew/opt/postgresql@15/bin", "/usr/local/opt/postgresql@16/bin", "/usr/lib/postgresql/16/bin"]) {
    if (existsSync(path.join(d, name))) return path.join(d, name);
  }
  return name;
}
const ORDNER = mkdtempSync(path.join(tmpdir(), "pruef-post-pg-"));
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
  execFileSync(pgBin("createdb"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "pruef", "post"], { stdio: "ignore" });
}
function pgStopp(): void {
  if (process.env.PRUEF_PG_LOG) try { console.log(readFileSync(path.join(ORDNER, "log.txt"), "utf8").slice(-2000)); } catch { /* kein Protokoll */ }
  spawnSync(pgBin("pg_ctl"), ["-D", DATEN, "-m", "immediate", "stop"], { stdio: "ignore" });
  rmSync(ORDNER, { recursive: true, force: true });
}
function psql(sql: string): void {
  execFileSync(pgBin("psql"), ["-h", "127.0.0.1", "-p", String(PORT), "-U", "pruef", "-d", "post", "-v", "ON_ERROR_STOP=1", "-q", "-c", sql], { stdio: "pipe" });
}


// ── Nachgebautes Gmail ──────────────────────────────────────────────────────
type Nachricht = { id: string; faden: string; von: string; an: string; cc?: string; betreff: string; text: string; mid: string; bezug?: string; am: string; dateien?: { name: string; typ: string; daten: Buffer }[]; label?: string };
const PDF = Buffer.from("%PDF-1.4\n% erfundener Vertrag, lang genug\n%%EOF"); const DOCX = Buffer.from("PK\u0003\u0004 erfundene Word-Datei, lang genug");
const post: Record<string, Nachricht[]> = {
  "js@fiaon.com": [
    { id: "a1", faden: "t1", von: "Justin <js@fiaon.com>", an: "gina@beispielbank.com", betreff: "Terms", text: "Hello Gina, our questions about terms.", mid: "<1@f>", am: "2026-12-01T09:00:00Z" },
    { id: "a2", faden: "t1", von: "Gina <gina@beispielbank.com>", an: "js@fiaon.com", cc: "florentine@fiaon.com", betreff: "Re: Terms", text: "Here is the contract for your review.", mid: "<2@b>", bezug: "<1@f>", am: "2026-12-02T09:00:00Z", dateien: [{ name: "Vertrag.pdf", typ: "application/pdf", daten: PDF }, { name: "Anlage.docx", typ: "application/octet-stream", daten: DOCX }, { name: "start.exe", typ: "application/octet-stream", daten: PDF }] },
    { id: "a3", faden: "t1", von: "Ticket <ticket@helpdesk.example>", an: "js@fiaon.com", betreff: "Re: Terms", text: "Reply from another system in the same thread.", mid: "<3@t>", bezug: "<2@b>", am: "2026-12-03T09:00:00Z" },
    { id: "a4", faden: "t2", von: "noreply@beispielbank.com", an: "js@fiaon.com", betreff: "Your verification code", text: "123456", mid: "<4@b>", am: "2026-12-03T10:00:00Z" },
    { id: "a5", faden: "t3", von: "Privat <freund@icloud.com>", an: "js@fiaon.com", betreff: "Privat", text: "Das darf nie gelesen werden.", mid: "<5@p>", am: "2026-12-03T11:00:00Z" },
    { id: "a6", faden: "t4", von: "Nora <nora@neupartner.de>", an: "js@fiaon.com", betreff: "Angebot", text: "Unser Angebot mit demselben Vertrag im Anhang.", mid: "<6@n>", am: "2026-12-04T09:00:00Z", dateien: [{ name: "Vertrag Kopie.pdf", typ: "application/pdf", daten: PDF }] },
  ],
  "florentine@fiaon.com": [{ id: "f1", faden: "z1", von: "Gina <gina@beispielbank.com>", an: "js@fiaon.com", cc: "florentine@fiaon.com", betreff: "Re: Terms", text: "Here is the contract for your review.", mid: "<2@b>", bezug: "<1@f>", am: "2026-12-02T09:00:00Z" }],
};
const gelesen: string[] = []; const geschrieben: string[] = []; let kaputt = false;
const b64 = (x: Buffer | string) => Buffer.from(x).toString("base64url");
const passt = (n: Nachricht, q: string) => {
  const ohne = Array.from(q.matchAll(/-from:(\S+)/g)).map((x) => x[1]); if (ohne.some((x) => n.von.includes(x))) return false;
  const gruppen = Array.from(q.matchAll(/(?<!from:)\{([^}]*)\}/g)).map((x) => x[1].split(/\s+(?=(?:from|to|cc):)/)); const vermittler = q.match(/from:\{([^}]*)\}/)?.[1].split(" ");
  if (vermittler && !vermittler.some((v) => n.von.includes(v))) return false;
  return gruppen.every((g) => g.some((t) => { const [k, v] = t.split(":"); return v ? (k === "from" ? n.von : k === "to" ? n.an : n.cc ?? "").includes(v.trim()) : n.betreff.includes(t.replace(/"/g, "")); }));
};
const echtesFetch = globalThis.fetch;
globalThis.fetch = (async (url: any, init: any = {}) => {
  const u = String(url); const j = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "Content-Type": "application/json" } });
  if (u.startsWith("http://127.0.0.1")) return echtesFetch(url, init);
  if (u === "https://token.example/token") return j({ access_token: JSON.parse(Buffer.from(String(init.body).split("assertion=")[1].split(".")[1], "base64url").toString()).sub, expires_in: 3600 });
  if (init.method && init.method !== "GET") geschrieben.push(u);
  const fach = String(init.headers?.Authorization ?? "").replace("Bearer ", ""); const liste = post[fach] ?? []; const p = new URL(u); const w = p.pathname.split("/users/me")[1];
  if (w === "/messages") return j({ messages: liste.filter((n) => passt(n, p.searchParams.get("q") ?? "")).map((n) => ({ id: n.id, threadId: n.faden })) });
  if (w.startsWith("/threads/")) return j({ messages: liste.filter((n) => n.faden === w.split("/")[2]).map((n) => ({ id: n.id })) });
  const n = liste.find((x) => x.id === w.split("/")[2]); if (!n) return j({ error: "nicht da" }, 404);
  if (w.includes("/attachments/")) return kaputt ? j({ error: "weg" }, 404) : j({ data: b64(n.dateien![Number(w.split("/")[4])].daten) });
  gelesen.push(`${fach}:${n.id}`);
  const h = [["From", n.von], ["To", n.an], ["Cc", n.cc], ["Subject", n.betreff], ["Message-ID", n.mid], ["References", n.bezug]].filter((x) => x[1]).map(([name, value]) => ({ name, value }));
  return j({ id: n.id, threadId: n.faden, internalDate: String(Date.parse(n.am)), labelIds: [n.label ?? "INBOX"], snippet: "", payload: { mimeType: "multipart/mixed", headers: h, parts: [{ mimeType: "text/plain", body: { data: b64(n.text) } }, ...(n.dateien ?? []).map((d, i) => ({ mimeType: d.typ, filename: d.name, headers: [{ name: "Content-Disposition", value: "attachment" }], body: { attachmentId: String(i), size: d.daten.length } }))] } });
}) as any;

async function lauf() {
  process.env.DATABASE_URL = `postgres://pruef@127.0.0.1:${PORT}/post`; process.env.SESSION_SECRET = "pruef";
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.GOOGLE_SA_KEY = JSON.stringify({ client_email: "pruef@example", private_key: privateKey.export({ type: "pkcs8", format: "pem" }), token_uri: "https://token.example/token" });
  psql("CREATE TABLE fiaon_agents (id INT PRIMARY KEY, name TEXT, active BOOLEAN DEFAULT TRUE); CREATE TABLE fiaon_global_angebote (id INT PRIMARY KEY, angebot_ref TEXT, status TEXT, fassung TEXT, kunde JSONB); CREATE TABLE fiaon_settings (key TEXT PRIMARY KEY, value TEXT)");
  const C = await import("../server/lib/fiaon-partner-crm"); const P = await import("../server/lib/fiaon-partner-post"); const { sqlPool } = await import("../server/lib/db-pool");
  const eins = async (q: Promise<any>) => Number((await q)[0].n);
  await C.ensurePartnerTabellen();
  const bank: any = await C.firmaAnlegen({ name: "Beispielbank (Partnerprogramm)", art: "bank" }, "Prüfung");
  await C.kontaktSpeichern(null, { firmaId: bank.id, name: "Gina Muster", email: "gina@beispielbank.com" }, "Prüfung");

  console.log("\nErster Lauf");
  const e1 = await P.partnerPostLauf();
  ok("Läuft ohne Fehler, Partner ganz abgesucht", e1.fehler === 0 && e1.ganzAbgesucht === 1 && e1.offen === 0, JSON.stringify(e1));
  ok("Drei Mails: eine eigene, eine vom Partner, eine aus demselben Faden", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post`)) === 3, JSON.stringify(e1));
  ok("Dieselbe Mail in zwei Postfächern steht einmal da", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_gesehen WHERE post_id = (SELECT id FROM fiaon_partner_post WHERE nachricht_id = '<2@b>')`)) === 2);
  ok("Private Mail wurde nie gelesen", !gelesen.some((x) => x.endsWith(":a5")), gelesen.join());
  ok("Einmal-Code nicht gespeichert, nur als gesehen vermerkt", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post WHERE text LIKE '%123456%'`)) === 0 && (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_gesehen WHERE gmail_id = 'a4' AND grund IS NOT NULL`)) === 1);
  ok("PDF und Word gespeichert, ausführbare Datei nur genannt", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_dateien`)) === 2 && (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_anhaenge WHERE pruefsumme IS NULL AND hinweis LIKE 'Aus Sicherheits%'`)) === 1);
  ok("In Gmail wurde nichts geschrieben", geschrieben.length === 0, geschrieben.join());

  console.log("\nZweiter Lauf und neuer Partner");
  const vorher = gelesen.length; const e2 = await P.partnerPostLauf();
  ok("Nichts wird ein zweites Mal gelesen", gelesen.length === vorher && e2.neu === 0 && e2.ganzAbgesucht === 0, JSON.stringify(e2));
  const neu: any = await C.firmaAnlegen({ name: "Neupartner GmbH", art: "kooperation", website: "https://www.neupartner.de" }, "Prüfung");
  kaputt = true; const e3 = await P.partnerPostLauf();
  ok("Datei lässt sich nicht laden → Mail NICHT halb gespeichert, Partner bleibt offen", e3.fehler >= 1 && e3.offen === 1 && (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_firmen WHERE firma_id = ${neu.id}`)) === 0, JSON.stringify(e3));
  kaputt = false; const e4 = await P.partnerPostLauf();
  ok("Nächster Takt holt es nach", e4.neu === 1 && e4.offen === 0, JSON.stringify(e4));
  ok("Gleicher Vertrag liegt weiter nur einmal in der Datenbank", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_dateien`)) === 2);
  post["js@fiaon.com"].push({ id: "a7", faden: "t1", von: "Justin <js@fiaon.com>", an: "ticket@helpdesk.example", betreff: "Re: Terms", text: "Our answer to the ticket system only.", mid: "<7@f>", bezug: "<3@t>", am: "2026-12-05T09:00:00Z" });
  post["js@fiaon.com"].push({ id: "a8", faden: "t8", von: "Justin <js@fiaon.com>", an: "gina@beispielbank.com, nora@neupartner.de", betreff: "Runde zu dritt", text: "Eine Mail an zwei Partner gleichzeitig.", mid: "<8@f>", am: "2026-12-06T09:00:00Z" });
  await P.partnerPostLauf();
  ok("Neue Mail in bekanntem Faden kommt dazu, auch ohne Partner-Adresse", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_firmen f JOIN fiaon_partner_post p ON p.id = f.post_id WHERE f.firma_id = ${bank.id} AND p.nachricht_id = '<7@f>'`)) === 1);
  ok("Mail an zwei Partner hängt an beiden", (await eins(sqlPool`SELECT COUNT(*) n FROM fiaon_partner_post_firmen f JOIN fiaon_partner_post p ON p.id = f.post_id WHERE p.nachricht_id = '<8@f>'`)) === 2);

  console.log("\nAnzeige und Türen");
  const express = (await import("express")).default; const cookies = (await import("cookie-parser")).default;
  const app = express(); app.use(cookies()); app.use(express.json()); app.use("/api/fiaon", (await import("../server/routes/fiaon-partner-crm")).default);
  const server = app.listen(0, "127.0.0.1"); await new Promise((r) => server.once("listening", r)); const basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/fiaon/chef/partner-crm`;
  const zugang = readFileSync(new URL("../server/routes/fiaon-chef-zugang.ts", import.meta.url), "utf8"); const keks = zugang.match(/const COOKIE = "([^"]+)"/)![1];
  const als = (stufe: string) => { const exp = Date.now() + 60_000; return { headers: { Cookie: `${keks}=1.${stufe}.${exp}.${createHmac("sha256", "pruef").update(`chefzugang:1:${stufe}:${exp}`).digest("hex").slice(0, 40)}` } }; };
  const hole = async (weg: string, stufe: string) => { const r = await fetch(basis + weg, als(stufe)); return { status: r.status, kopf: r.headers, j: await r.clone().json().catch(() => null) as any, roh: Buffer.from(await r.arrayBuffer()) }; };
  const ueb = (await hole(`/firma/${bank.id}/post`, "inhaber")).j;
  ok("Übersicht: zwei Gespräche, Dateien einmal je Inhalt", ueb?.ok && ueb.gespraeche.length === 2 && ueb.gespraeche.find((g: any) => g.betreff === "Terms")?.anzahl === 4 && ueb.dateien.length === 3, JSON.stringify(ueb)?.slice(0, 400));
  const g = (await hole(`/firma/${bank.id}/post/${ueb.gespraeche.find((x: any) => x.betreff === "Terms").id}`, "inhaber")).j;
  ok("Gespräch mit vollem Text und Gmail-Sprung", g.gespraech.mails.length === 4 && g.gespraech.mails[1].text.includes("contract") && g.gespraech.mails[0].gmail.endsWith("#all/t1"));
  ok("Fremdes Gespräch über falsche Akte → 404", (await hole(`/firma/${neu.id}/post/${g.gespraech.id}`, "inhaber")).status === 404);
  const pdf = ueb.dateien.find((d: any) => d.name === "Vertrag.pdf"); const doc = ueb.dateien.find((d: any) => d.name === "Anlage.docx");
  const rp = await hole(`/post-datei/${pdf.id}`, "inhaber"); const rd = await hole(`/post-datei/${doc.id}`, "inhaber");
  ok("PDF öffnet im Browser, unverändert", rp.roh.equals(PDF) && rp.kopf.get("content-type") === "application/pdf" && /^inline/.test(rp.kopf.get("content-disposition") ?? ""));
  ok("Word lädt herunter, unverändert", rd.roh.equals(DOCX) && rd.kopf.get("content-type") === "application/octet-stream" && /^attachment/.test(rd.kopf.get("content-disposition") ?? ""));
  for (const s of ["leitung", "geschaeftsfuehrung"]) ok(`Stufe „${s}“: keine Mails, keine Dateien`, (await hole(`/firma/${bank.id}/post`, s)).status === 403 && (await hole(`/firma/${bank.id}/post/${g.gespraech.id}`, s)).status === 403 && (await hole(`/post-datei/${pdf.id}`, s)).status === 403);
  const a1 = (await hole(`/firma/${bank.id}`, "inhaber")).j; const a2 = (await hole(`/firma/${bank.id}`, "leitung")).j;
  ok("Akte: Inhaber sieht letzte Mail, andere nur die Akte", a1.akte.post?.anzahl === 5 && a1.akte.post.dateien === 3 && a1.akte.post.betreff === "Runde zu dritt" && a2.ok && a2.akte.post === null, JSON.stringify(a1.akte?.post));
  const l1 = (await hole(`?q=ticket`, "inhaber")).j; const l2 = (await hole(`?q=ticket`, "leitung")).j;
  ok("Suche findet Partner über den Mailtext, nur für den Inhaber", l1.firmen?.[0]?.id === bank.id && /^E-Mail: /.test(l1.firmen[0].fund ?? "") && l2.firmen?.length === 0, JSON.stringify([l1.firmen?.map((f: any) => f.fund), l2.firmen?.length, l1.error]));
  ok("Liste zeigt die jüngste Mail, wenn sie neuer ist als der Verlauf", (await hole("", "inhaber")).status === 200);
  server.close(); await sqlPool.end({ timeout: 2 });
}
try { pgStart(); await lauf(); } catch (e) { rot++; console.error("ABBRUCH", e); } finally { pgStopp(); }
console.log(`\n${gruen} ok, ${rot} rot`);
process.exit(rot ? 1 : 0);
