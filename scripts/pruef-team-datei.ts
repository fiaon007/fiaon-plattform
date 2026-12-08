// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: TEAM-PDF AN DER AUFGABE (Register E-553, 08.12.2026)
//
// Ohne Datenbank: wer eine Team-Datei öffnen darf (Empfänger ja, Fremde nein, Leitung ja,
// gelöscht nie), was die Ablage abweist (kein PDF, zu groß, schlechter Name, Titel, Empfänger),
// und per Quelltext: die Route hängt am Aufgaben-Router, läuft durch requireAgent, antwortet
// Unbefugten mit 404 und setzt die Kopfzeilen (inline, no-store, nosniff).
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin node_modules/.bin/tsx scripts/pruef-team-datei.ts
// ═══════════════════════════════════════════════════════════════════════════
// Nie gegen eine echte Datenbank: die Adresse zeigt immer ins Leere (Port 1), es wird nichts abgefragt.
process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
const { readFileSync } = await import("node:fs");
const T = await import("../server/lib/fiaon-team-datei");

let fehler = 0; let n = 0;
const ok = (b: unknown, was: string, zusatz?: unknown) => { n++; if (!b) { fehler++; console.log(`  FEHLER  ${was}${zusatz !== undefined ? `  → ${JSON.stringify(zusatz)}` : ""}`); } else console.log(`  ok      ${was}`); };
const titel = (t: string) => console.log(`\n── ${t}`);

// Erfundene Kennungen — keine echten Mitarbeiter.
const DATEI = { fuer_agent_ids: [101, 202], geloescht_am: null };

titel("1. Wer darf öffnen (teamDateiDarf)");
ok(T.teamDateiDarf({ id: 101, rolle: "mitarbeiter" }, DATEI), "Empfänger darf öffnen");
ok(T.teamDateiDarf({ id: 202 }, DATEI), "zweiter Empfänger ohne Rolle darf öffnen");
ok(!T.teamDateiDarf({ id: 303, rolle: "mitarbeiter" }, DATEI), "fremder Mitarbeiter darf nicht");
ok(!T.teamDateiDarf({ id: 303, rolle: null }, DATEI), "fremder Mitarbeiter ohne Rolle darf nicht");
ok(T.teamDateiDarf({ id: 303, rolle: "admin" }, DATEI), "Leitung (admin) darf");
ok(T.teamDateiDarf({ id: 303, rolle: "vertriebsleiter" }, DATEI), "Leitung (vertriebsleiter) darf");
ok(!T.teamDateiDarf({ id: 101, rolle: "mitarbeiter" }, { ...DATEI, geloescht_am: new Date() }), "gelöscht: auch der Empfänger nicht");
ok(!T.teamDateiDarf({ id: 303, rolle: "admin" }, { ...DATEI, geloescht_am: "2026-12-08T10:00:00Z" }), "gelöscht: auch die Leitung nicht");
ok(!T.teamDateiDarf({ id: 0 }, { fuer_agent_ids: [0], geloescht_am: null }), "Kennung 0 zählt nie");
ok(!T.teamDateiDarf({ id: 101 }, { fuer_agent_ids: [], geloescht_am: null }), "leere Empfängerliste: niemand außer Leitung");
ok(T.teamDateiDarf({ id: 101 }, { fuer_agent_ids: ["101" as unknown as number], geloescht_am: null }), "Kennungen als Text aus der Datenbank werden verglichen");

titel("2. Ablage-Prüfung (teamDateiFehler)");
const pdf = Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(200, 0x20), Buffer.from("\n%%EOF\n")]);
const gut = { titel: "Tagesplan Montag", dateiname: "tagesplan-montag.pdf", buffer: pdf, fuerAgentIds: [101] };
ok(T.teamDateiFehler(gut) === null, "gültige Ablage geht durch", T.teamDateiFehler(gut));
ok(T.teamDateiFehler({ ...gut, buffer: Buffer.from("<html>kein pdf</html>") }) !== null, "kein PDF (Magic Bytes) → abgewiesen");
ok(T.teamDateiFehler({ ...gut, buffer: Buffer.from("%PDX-1.7") }) !== null, "fast-PDF → abgewiesen");
ok(T.teamDateiFehler({ ...gut, buffer: Buffer.alloc(0) }) !== null, "leere Datei → abgewiesen");
const gross = Buffer.alloc(T.TEAM_DATEI_MAX_BYTES + 1, 0x20); Buffer.from("%PDF-").copy(gross);
ok(T.teamDateiFehler({ ...gut, buffer: gross }) !== null, "größer als 15 MB → abgewiesen");
const grenze = Buffer.alloc(T.TEAM_DATEI_MAX_BYTES, 0x20); Buffer.from("%PDF-").copy(grenze);
ok(T.teamDateiFehler({ ...gut, buffer: grenze }) === null, "genau 15 MB geht noch");
for (const name of ["plan.exe", "plan", "../plan.pdf", "mein plan.pdf", "plan\".pdf", ".pdf", "plan.PDF.exe", "plän.pdf", "a/b.pdf"]) {
  ok(T.teamDateiFehler({ ...gut, dateiname: name }) !== null, `schlechter Dateiname „${name}“ → abgewiesen`);
}
ok(T.teamDateiFehler({ ...gut, fuerAgentIds: [] }) !== null, "leere Empfänger → abgewiesen");
ok(T.teamDateiFehler({ ...gut, fuerAgentIds: [0] }) !== null, "Empfänger 0 → abgewiesen");
ok(T.teamDateiFehler({ ...gut, fuerAgentIds: [-4] }) !== null, "negativer Empfänger → abgewiesen");
ok(T.teamDateiFehler({ ...gut, fuerAgentIds: [1.5] }) !== null, "Komma-Kennung → abgewiesen");
ok(T.teamDateiFehler({ ...gut, fuerAgentIds: ["7" as unknown as number] }) !== null, "Kennung als Text → abgewiesen");
ok(T.teamDateiFehler({ ...gut, titel: "ab" }) !== null, "Titel zu kurz → abgewiesen");
ok(T.teamDateiFehler({ ...gut, titel: "x".repeat(161) }) !== null, "Titel zu lang → abgewiesen");
ok(T.teamDateiFehler(null) !== null, "keine Angaben → abgewiesen");

titel("3. Ablage weist ab, ohne die Datenbank zu berühren");
const abgewiesen = await T.teamDateiAblegen({ ...gut, buffer: Buffer.from("kein pdf") });
ok(abgewiesen.ok === false && typeof (abgewiesen as { error: string }).error === "string", "teamDateiAblegen gibt { ok: false, error } zurück", abgewiesen);

titel("4. Dateiname in der Kopfzeile");
ok(T.teamDateiKopfName("tagesplan.pdf") === "tagesplan.pdf", "sauberer Name bleibt");
ok(!/["\r\n;]/.test(T.teamDateiKopfName('a"b\r\n;c.pdf')), "Anführungszeichen und Zeilenumbrüche werden entfernt", T.teamDateiKopfName('a"b\r\n;c.pdf'));
ok(T.teamDateiKopfName("") === "datei.pdf", "leerer Name → datei.pdf");

titel("5. Route (Quelltext)");
const router = readFileSync(new URL("../server/routes/fiaon-betreiber-todo.ts", import.meta.url), "utf8");
const mount = readFileSync(new URL("../server/routes.ts", import.meta.url), "utf8");
const lib = readFileSync(new URL("../server/lib/fiaon-team-datei.ts", import.meta.url), "utf8");
ok(/app\.use\('\/api\/fiaon', fiaonTodoRoutes\.default\)/.test(mount), "Aufgaben-Router hängt unter /api/fiaon");
const start = router.indexOf('router.get("/agent/team-datei/:id", requireAgent,');
ok(start > 0, "Route /agent/team-datei/:id ist registriert und nutzt requireAgent");
const ende = router.indexOf("\n});", start);
const rumpf = start > 0 && ende > start ? router.slice(start, ende) : "";
ok(/teamDateiDarf\(/.test(rumpf), "Route prüft teamDateiDarf");
ok((rumpf.match(/status\(404\)/g) ?? []).length >= 2, "Unbefugt und unbekannt → beide 404 (kein 403)");
ok(!/status\(403\)/.test(rumpf), "kein 403, das die Datei verraten würde");
ok(/"Content-Type", "application\/pdf"/.test(rumpf), "Content-Type application/pdf");
ok(/"Content-Disposition", `inline; filename="\$\{teamDateiKopfName\(/.test(rumpf), "Content-Disposition inline mit bereinigtem Namen");
ok(/"Cache-Control", "private, no-store"/.test(rumpf), "Cache-Control private, no-store");
ok(/"X-Content-Type-Options", "nosniff"/.test(rumpf), "X-Content-Type-Options nosniff");
ok(/status\(500\)\.json\(\{ ok: false, error: "Serverfehler" \}\)/.test(rumpf), "Fehler → 500 ohne Details");
ok(/\^\[1-9\]\[0-9\]\{0,9\}\$/.test(rumpf), "Kennung wird als ganze Zahl > 0 geprüft");
ok(!/console\.(log|error)\([^)]*inhalt/.test(rumpf + lib), "kein Protokoll mit dem Dateiinhalt");
ok(/CREATE TABLE IF NOT EXISTS fiaon_team_dateien/.test(lib) && /inhalt BYTEA NOT NULL/.test(lib) && /fuer_agent_ids INTEGER\[\] NOT NULL/.test(lib), "Tabelle wie geplant (BYTEA, Empfängerliste)");

console.log(`\n${n} Prüfungen, ${fehler} Fehler.`);
process.exit(fehler ? 1 : 0);
