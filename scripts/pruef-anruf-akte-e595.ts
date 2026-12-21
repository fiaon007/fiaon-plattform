// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-595 — DAS GESPRÄCH IN DIE AKTE
// Gegen eine WEGWERF-Postgres (wie pruef-hotline-warteschleife.ts), nie gegen Produktion, ohne KI-Aufruf:
//   · Global-Klient wird an seiner Nummer erkannt (Ansprechpartner des Mandats) → Person + Mandats-Akte
//   · unbekannte Nummer → keiner; nach dem Zuordnen merkt sich das System die Nummer (Hauptnummer/weitere Nummer/Mandat)
//   · anrufInDieAkte: Protokoll in fiaon_contact_log UND (Global) in den internen Mandats-Verlauf — genau einmal
//   · protokollText: Worum, Punkte, Zusagen, nächster Schritt
// Aufruf: npx tsx scripts/pruef-anruf-akte-e595.ts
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
CREATE TABLE fiaon_persons (id INT PRIMARY KEY, first_name TEXT, last_name TEXT, company_name TEXT, contact_name TEXT,
  phone_key9 TEXT, primary_phone TEXT, merged_into_person_id INT, updated_at TIMESTAMPTZ DEFAULT NOW(), is_blocked BOOLEAN DEFAULT FALSE,
  assigned_agent_id INT, priority_tier INT);
CREATE TABLE fiaon_person_aliases (id SERIAL PRIMARY KEY, person_id INT, kind TEXT, value_norm TEXT, value_raw TEXT, feld_wert TEXT, source TEXT, quelle_person_id INT);
CREATE TABLE fiaon_applications (ref TEXT PRIMARY KEY, person_id INT, phone TEXT, contact_phone TEXT, merged_into TEXT, archived_at TIMESTAMPTZ, gdpr_deleted_at TIMESTAMPTZ, created_at TIMESTAMPTZ DEFAULT NOW(), email TEXT);
CREATE TABLE fiaon_leads (id SERIAL PRIMARY KEY, person_id INT, telefon TEXT);
CREATE TABLE fiaon_firmen_leads (id SERIAL PRIMARY KEY, person_id INT, telefon TEXT, firma TEXT, letzter_kontakt TIMESTAMPTZ, updated_at TIMESTAMPTZ);
CREATE TABLE fiaon_firmen_log (id SERIAL PRIMARY KEY, firma_id INT, agent_id INT, agent_name TEXT, art TEXT, ergebnis TEXT, notiz TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE fiaon_agents (id INT PRIMARY KEY, name TEXT, first_name TEXT);
CREATE TABLE fiaon_global_auftraege (ref TEXT PRIMARY KEY, person_id INT, status TEXT, ansprechpartner JSONB, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ, zustaendig_agent_id INT);
CREATE TABLE fiaon_calls (id SERIAL PRIMARY KEY, person_id INT, ref TEXT, agent_id INT, nummer TEXT, richtung TEXT DEFAULT 'raus', beginn TIMESTAMPTZ DEFAULT NOW(),
  dauer_sek INT, status TEXT, zusammenfassung TEXT, transkript TEXT, transkript_status TEXT, ohne_aufzeichnung_am TIMESTAMPTZ, updated_at TIMESTAMPTZ, firma_id INT);
CREATE TABLE fiaon_contact_log (id SERIAL PRIMARY KEY, ref TEXT, agent_id INT, agent_name TEXT, type TEXT, note TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE fiaon_global_verlauf (id SERIAL PRIMARY KEY, ref TEXT, art TEXT, text TEXT, sichtbar BOOLEAN, agent_id INT, von TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
`;

async function main(): Promise<void> {
  pgStart();
  psql(SCHEMA);
  process.env.DATABASE_URL = `postgres://pruef@127.0.0.1:${PORT}/hotline`;
  process.env.CRONS = "aus";
  process.env.NODE_ENV = "test";
  const { sqlPool } = await import("../server/lib/db-pool");
  const z = await import("../server/lib/fiaon-anruf-zuordnung");
  const t = await import("../server/lib/fiaon-transkript");

  // Ein Global-Klient (Mandat mit Ansprechpartner-Telefon), ein zweiter ohne jede Nummer, ein Privatkunde.
  await sqlPool`INSERT INTO fiaon_persons (id, first_name, last_name, phone_key9, primary_phone) VALUES
    (1, 'Erika', 'Global', NULL, NULL), (2, 'Max', 'Ohnenummer', NULL, NULL), (3, 'Paula', 'Privat', '170111222', '+49170111222')`;
  await sqlPool`INSERT INTO fiaon_global_auftraege (ref, person_id, status, ansprechpartner) VALUES
    ('FIAON-PRUEF-0001', 1, 'gestartet', '{"telefon": "+49 171 5550001"}'::jsonb),
    ('FIAON-PRUEF-0002', 2, 'gestartet', '{}'::jsonb)`;
  await sqlPool`INSERT INTO fiaon_applications (ref, person_id) VALUES ('FIAON-PRUEF-0001', 1), ('FIAON-PRUEF-0002', 2), ('FIAON-PRUEF-0003', 3)`;

  titel("1. Global-Klient an seiner Nummer erkennen");
  const g = await z.personZurNummer("+491715550001");
  ok("Global-Ansprechpartner → Person 1", g.person?.personId === 1, JSON.stringify(g.person));
  ok("Quelle „global“", g.person?.quelle === "global", String(g.person?.quelle));
  ok("Akte = Mandat (FIAON-PRUEF-0001)", g.person?.ref === "FIAON-PRUEF-0001", String(g.person?.ref));
  ok("Anzeige „Du rufst Erika Global an.“", g.anzeige === "Du rufst Erika Global an.", g.anzeige);
  const p = await z.personZurNummer("0170 111222");
  ok("Privatkunde weiter erkannt", p.person?.personId === 3);
  const u = await z.personZurNummer("+49 172 9990000");
  ok("unbekannte Nummer → niemand", u.person === null);

  titel("2. Nummer merken (Zuordnen nach dem Gespräch)");
  await z.nummerMerken(2, "+49 172 9990000", "pruef");
  const [p2] = (await sqlPool`SELECT primary_phone, phone_key9 FROM fiaon_persons WHERE id = 2`) as any[];
  ok("ohne Hauptnummer → wird Hauptnummer", p2.primary_phone === "+491729990000" && p2.phone_key9 === "729990000", JSON.stringify(p2));
  const [m2] = (await sqlPool`SELECT ansprechpartner->>'telefon' AS t FROM fiaon_global_auftraege WHERE ref = 'FIAON-PRUEF-0002'`) as any[];
  ok("Mandat ohne Telefon bekommt die Nummer", m2.t === "+491729990000", String(m2.t));
  ok("beim nächsten Anruf erkannt", (await z.personZurNummer("+49 172 9990000")).person?.personId === 2);
  await z.nummerMerken(3, "+43 664 1234567", "pruef");
  const al = (await sqlPool`SELECT value_norm FROM fiaon_person_aliases WHERE person_id = 3 AND kind = 'phone'`) as any[];
  ok("andere Hauptnummer vorhanden → weitere Nummer (Alias)", al.length === 1 && al[0].value_norm === "+436641234567", JSON.stringify(al));
  await z.nummerMerken(3, "+43 664 1234567", "pruef");
  ok("kein doppelter Alias", ((await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_person_aliases WHERE person_id = 3`) as any[])[0].n === 1);
  ok("akteRefFuerPerson: Mandat zuerst", (await z.akteRefFuerPerson(1)) === "FIAON-PRUEF-0001");

  titel("3. Das Protokoll in die Akte — genau einmal");
  const [c1] = (await sqlPool`INSERT INTO fiaon_calls (person_id, ref, agent_id, nummer, dauer_sek, status, zusammenfassung, transkript, transkript_status)
    VALUES (1, 'FIAON-PRUEF-0001', 928, '+491715550001', 309, 'beendet', 'Worum: Kontoeröffnung.\n\nNächster Schritt: Unterlagen schicken.', 'x', 'fertig') RETURNING id`) as any[];
  ok("anrufInDieAkte → true", await t.anrufInDieAkte(Number(c1.id)));
  await t.anrufInDieAkte(Number(c1.id));
  const log = (await sqlPool`SELECT note FROM fiaon_contact_log WHERE ref = 'FIAON-PRUEF-0001'`) as any[];
  ok("ein Eintrag in der Akte (contact_log), auch beim zweiten Aufruf", log.length === 1, String(log.length));
  ok("Eintrag beginnt wie bisher („Anruf-Zusammenfassung, automatisch erstellt:“) und trägt die Anruf-Marke",
    log[0]?.note.startsWith("Anruf-Zusammenfassung, automatisch erstellt:\n") && log[0]?.note.includes(`(Anruf #${c1.id} ·`), log[0]?.note);
  const vl = (await sqlPool`SELECT text, sichtbar, art FROM fiaon_global_verlauf WHERE ref = 'FIAON-PRUEF-0001'`) as any[];
  ok("Global: genau ein interner Verlaufs-Eintrag im Mandat (nicht sichtbar für den Kunden)", vl.length === 1 && vl[0].sichtbar === false && vl[0].art === "notiz", JSON.stringify(vl));
  const [c2] = (await sqlPool`INSERT INTO fiaon_calls (person_id, ref, agent_id, nummer, dauer_sek, status, zusammenfassung, transkript, transkript_status)
    VALUES (NULL, NULL, 928, '+491729990000', 120, 'beendet', 'Worum: Test.', 'x', 'fertig') RETURNING id`) as any[];
  ok("ohne Akte (unbekannte Nummer) → nichts geschrieben", (await t.anrufInDieAkte(Number(c2.id))) === false);
  const [c3] = (await sqlPool`INSERT INTO fiaon_calls (person_id, ref, agent_id, nummer, dauer_sek, status, zusammenfassung, transkript, transkript_status, ohne_aufzeichnung_am)
    VALUES (1, 'FIAON-PRUEF-0001', 928, '+491715550001', 60, 'beendet', 'Worum: geheim.', 'x', 'fertig', NOW()) RETURNING id`) as any[];
  ok("Widerspruch gegen die Aufzeichnung → nichts in die Akte", (await t.anrufInDieAkte(Number(c3.id))) === false);

  titel("3b. Firmen-Lead ohne Person: Protokoll in den Firmenverlauf");
  await sqlPool`INSERT INTO fiaon_agents (id, name, first_name) VALUES (928, 'Prüf Chef', 'Prüf')`;
  await sqlPool`INSERT INTO fiaon_firmen_leads (id, person_id, telefon, firma) VALUES (157, NULL, '+49 30 5551212', 'Beispiel GmbH')`;
  const fz = await z.firmaZurNummer("+49305551212");
  ok("Firmen-Lead an der Nummer erkannt", fz?.firmaId === 157 && fz.firma === "Beispiel GmbH", JSON.stringify(fz));
  ok("Firmen-Lead ohne Person → keine Person", (await z.personZurNummer("+49305551212")).person === null);
  const [c4] = (await sqlPool`INSERT INTO fiaon_calls (person_id, ref, agent_id, nummer, dauer_sek, status, zusammenfassung, transkript, transkript_status, firma_id)
    VALUES (NULL, NULL, 928, '+49305551212', 558, 'beendet', 'Worum: Gründung in Florida.', 'x', 'fertig', 157) RETURNING id`) as any[];
  ok("anrufInDieAkte → true (Firma)", await t.anrufInDieAkte(Number(c4.id)));
  await t.anrufInDieAkte(Number(c4.id));
  // E-611 (21.12.2026): nur die ERWARTUNG nachgezogen — das Protokoll ist eine eigene Art ohne Ergebnis (vorher art „anruf“, Ergebnis
  // „protokoll“: es zählte als zweiter Anruf und verdeckte das echte Ergebnis). Ausführlich: scripts/pruef-dialer-server.ts.
  const fl = (await sqlPool`SELECT art, ergebnis, notiz, agent_name FROM fiaon_firmen_log WHERE firma_id = 157`) as any[];
  ok("genau ein Eintrag im Firmenverlauf (art protokoll, ohne Ergebnis) mit Marke", fl.length === 1 && fl[0].art === "protokoll" && fl[0].ergebnis === null && fl[0].notiz.includes(`(Anruf #${c4.id} ·`) && fl[0].agent_name === "Prüf", JSON.stringify(fl));
  const [fk] = (await sqlPool`SELECT letzter_kontakt IS NOT NULL AS da FROM fiaon_firmen_leads WHERE id = 157`) as any[];
  ok("letzter Kontakt der Firma gesetzt", fk.da === true);

  titel("4. Das Protokoll als Text");
  const text = t.protokollText({ worum: "Es ging um die US-Bank.", punkte: ["Pass liegt vor", "EIN fehlt"], zusagen: ["FIAON schickt bis Freitag die Liste"], naechster_schritt: "Rückruf Montag" });
  ok("Worum, Punkte, Zusagen, nächster Schritt", text.includes("Es ging um die US-Bank.") && text.includes("Wichtige Punkte:\n• Pass liegt vor\n• EIN fehlt")
    && text.includes("Zusagen:\n• FIAON schickt bis Freitag die Liste") && text.endsWith("Nächster Schritt: Rückruf Montag"), text);
  ok("leere Teile fallen weg", t.protokollText({ worum: "Kurz.", punkte: [], zusagen: [], naechster_schritt: "" }) === "Kurz.");

  await sqlPool.end({ timeout: 2 }).catch(() => {});
}

main()
  .catch((e) => { rot++; console.error("ABBRUCH:", e); })
  .finally(() => {
    pgStopp();
    console.log(`\n${gruen} grün, ${rot} rot`);
    process.exit(rot ? 1 : 0);
  });
