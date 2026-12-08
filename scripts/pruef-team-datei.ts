// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: TEAM-PDF AN DER AUFGABE (Register E-553, 08.12.2026)
//
// Ohne Datenbank: wer eine Team-Datei öffnen darf (nur Empfänger; Fremde und Leitung ohne Empfang nein,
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

titel("1. Wer darf öffnen (teamDateiDarf) — nur Empfänger, keine Leitungs-Ausnahme");
ok(T.teamDateiDarf({ id: 101 }, DATEI), "Empfänger darf öffnen");
ok(T.teamDateiDarf({ id: 202 }, DATEI), "zweiter Empfänger darf öffnen");
ok(!T.teamDateiDarf({ id: 303 }, DATEI), "fremder Mitarbeiter darf nicht");
// Gegenprüfung 08.12.2026: Die Leitung im Office bekommt selbst persönliche PDFs — sie darf die der anderen nicht sehen.
ok(!T.teamDateiDarf({ id: 303, rolle: "vertriebsleiter" } as { id: number }, DATEI), "Leitung (vertriebsleiter) ohne Empfang darf NICHT");
ok(!T.teamDateiDarf({ id: 303, rolle: "admin" } as { id: number }, DATEI), "Leitung (admin) ohne Empfang darf NICHT");
ok(!T.teamDateiDarf({ id: 102 }, DATEI) && !T.teamDateiDarf({ id: 100 }, DATEI), "Nachbar-Kennungen (id ± 1) dürfen nicht");
ok(!T.teamDateiDarf({ id: 101 }, { ...DATEI, geloescht_am: new Date() }), "gelöscht: auch der Empfänger nicht");
ok(!T.teamDateiDarf({ id: 202 }, { ...DATEI, geloescht_am: "2026-12-08T10:00:00Z" }), "gelöscht (Text aus der Datenbank): niemand");
ok(!T.teamDateiDarf({ id: 0 }, { fuer_agent_ids: [0], geloescht_am: null }), "Kennung 0 zählt nie");
ok(!T.teamDateiDarf({ id: 101 }, { fuer_agent_ids: [], geloescht_am: null }), "leere Empfängerliste: niemand");
ok(!T.teamDateiDarf(null, DATEI) && !T.teamDateiDarf({ id: 101 }, null), "ohne Mitarbeiter oder Datei: nein");
ok(T.teamDateiDarf({ id: 101 }, { fuer_agent_ids: ["101" as unknown as number], geloescht_am: null }), "Kennungen als Text aus der Datenbank werden verglichen");

titel("1b. Link und Kennungen");
ok(T.teamDateiLink(7) === "/api/fiaon/agent/team-datei/7", "Link ist relativ (passt immer zum angemeldeten Host)", T.teamDateiLink(7));
ok(T.teamDateiIdAusLink(T.teamDateiLink(42)) === 42, "Kennung aus dem eigenen Link zurück");
for (const l of ["https://www.fiaon.com/api/fiaon/agent/team-datei/7", "/api/fiaon/agent/team-datei/0", "/api/fiaon/agent/team-datei/7x", "/agent/tasks", "", null]) {
  ok(T.teamDateiIdAusLink(l) === null, `kein Team-PDF-Link: ${JSON.stringify(l)}`);
}
ok(T.teamDateiIdAusPfad("12") === 12 && T.teamDateiIdAusPfad("0") === 0 && T.teamDateiIdAusPfad("-1") === 0 && T.teamDateiIdAusPfad("1e3") === 0 && T.teamDateiIdAusPfad("99999999999") === 0, "Pfad-Kennung nur ganze Zahl > 0 im INTEGER-Bereich");
ok(T.teamDateiFehler({ titel: "Plan", dateiname: T.teamDateiNameFuerAufgabe(55, "2026-12-08"), buffer: Buffer.from("%PDF-1.4\n"), fuerAgentIds: [1] }) === null, "selbst gebauter Dateiname besteht die Ablage-Prüfung", T.teamDateiNameFuerAufgabe(55, "2026-12-08"));
const { refAusLink } = await import("../shared/fiaon-auftrag-arten");
ok(refAusLink(T.teamDateiLink(7)) === null, "der Link erzeugt keinen falschen Kunden in der Aufgabe");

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

titel("5. Routen (Quelltext)");
const router = readFileSync(new URL("../server/routes/fiaon-betreiber-todo.ts", import.meta.url), "utf8");
const mount = readFileSync(new URL("../server/routes.ts", import.meta.url), "utf8");
const lib = readFileSync(new URL("../server/lib/fiaon-team-datei.ts", import.meta.url), "utf8");
const rumpfVon = (anfang: string) => { const i = router.indexOf(anfang); if (i < 0) return ""; const e = router.indexOf("\n});", i); const e2 = router.indexOf("\n);", i); const ende = [e, e2].filter((x) => x > i).sort((x, y) => x - y)[0]; return ende ? router.slice(i, ende) : ""; };
ok(/app\.use\('\/api\/fiaon', fiaonTodoRoutes\.default\)/.test(mount), "Aufgaben-Router hängt unter /api/fiaon");
ok(mount.indexOf("fiaonZugangRoutes.adminCodeGate") > 0 && mount.indexOf("fiaonZugangRoutes.adminCodeGate") < mount.indexOf("fiaonTodoRoutes.default)"), "Admin-Tor sitzt VOR dem Aufgaben-Router (schützt /admin/team-datei und das Hochladen)");
const agentRumpf = rumpfVon('router.get("/agent/team-datei/:id", requireAgent,');
ok(agentRumpf.length > 0, "Route /agent/team-datei/:id ist registriert und nutzt requireAgent");
ok(/teamDateiDarf\(\{ id: Number\(req\.agent!\.id\) \}/.test(agentRumpf), "Route prüft teamDateiDarf nur mit der Kennung (keine Rolle)");
const iKopf = agentRumpf.indexOf("teamDateiKopfLesen("), iDarf = agentRumpf.indexOf("teamDateiDarf("), iInhalt = agentRumpf.indexOf("teamDateiInhaltLesen(");
ok(iKopf > 0 && iDarf > iKopf && iInhalt > iDarf, "erst Kopf, dann Rechte, erst danach der Inhalt", { iKopf, iDarf, iInhalt });
ok(!/SELECT[^`]*inhalt[^`]*FROM/.test(lib.slice(lib.indexOf("export async function teamDateiKopfLesen"), lib.indexOf("export async function teamDateiInhaltLesen"))), "Kopf-Lesen holt den Inhalt nicht");
ok((agentRumpf.match(/status\(404\)/g) ?? []).length >= 2, "Unbefugt und unbekannt → beide 404 (kein 403)");
ok(!/status\(403\)/.test(agentRumpf), "kein 403, das die Datei verraten würde");
const senden = rumpfVon("function teamDateiSenden(");
ok(/"Content-Type", "application\/pdf"/.test(senden), "Content-Type application/pdf");
ok(/"Content-Disposition", `inline; filename="\$\{teamDateiKopfName\(/.test(senden), "Content-Disposition inline mit bereinigtem Namen");
ok(/"Cache-Control", "private, no-store"/.test(senden), "Cache-Control private, no-store");
ok(/"X-Content-Type-Options", "nosniff"/.test(senden), "X-Content-Type-Options nosniff");
ok(/teamDateiSenden\(res, kopf\.dateiname, inhalt\)/.test(agentRumpf), "Agenten-Route sendet über die gemeinsamen Kopfzeilen");
ok(/status\(500\)\.json\(\{ ok: false, error: "Serverfehler" \}\)/.test(agentRumpf), "Fehler → 500 ohne Details");
ok(!/istLeitungsRolle/.test(lib), "keine Leitungs-Ausnahme in der Bibliothek");

const adminRumpf = rumpfVon('router.get("/admin/team-datei/:id",');
ok(adminRumpf.length > 0 && /teamDateiSenden\(res, kopf\.dateiname, inhalt\)/.test(adminRumpf), "Justin sieht die Datei über /admin/team-datei/:id");
const hoch = rumpfVon('"/admin/todo/:id/datei",');
ok(hoch.length > 0, "Hochladen: POST /admin/todo/:id/datei ist registriert");
ok(/memoryStorage\(\)/.test(hoch) && /fileSize: 15 \* 1024 \* 1024/.test(hoch) && /files: 1/.test(hoch), "Hochladen: multer im Speicher, 15 MB, eine Datei");
ok(/fuerAgentIds: \[Number\(t\.zustaendig_agent_id\)\]/.test(hoch), "Hochladen: nur der Zuständige bekommt das PDF");
ok(/dateiname: teamDateiNameFuerAufgabe\(/.test(hoch) && !/dateiname: [^,]*originalname/.test(hoch), "Hochladen: Dateiname baut die Plattform, nicht der Browser");
ok(/link = \$\{teamDateiLink\(erg\.id\)\}/.test(hoch), "Hochladen: der Link der Aufgabe zeigt auf das PDF");
ok(/zustaendig_art !== "agent"/.test(hoch), "Hochladen: nur an übergebene Aufgaben");
ok(/teamDateiZurueckziehen\(altId, todoId\)/.test(hoch), "Ersetzen zieht das vorige PDF dieser Aufgabe zurück");
// Nachbesserung 2 (zweite Gegenprüfung 08.12.2026)
const wache = router.slice(router.indexOf("function nurInhaberImChefbuero("), router.indexOf("function nurInhaberImChefbuero(") + 600);
ok(/const inhaberWache = requireChef\("inhaber"\);/.test(router) && /inhaberWache\(req as any, res,/.test(wache) && /quelle !== "chef"/.test(wache), "Wache: Stufe „inhaber“ UND echter Chefbüro-Login (nicht das geteilte Zahlencode-Cookie)");
ok(/router\.get\("\/admin\/team-datei\/:id", nurInhaberImChefbuero,/.test(router), "Ansehen im Chefbüro nur über die Wache (die Leitung hat auch einen Chefbüro-Zugang)");
ok(hoch.indexOf("nurInhaberImChefbuero") > 0 && hoch.indexOf("nurInhaberImChefbuero") < hoch.indexOf('import("multer")'), "Hochladen: die Wache prüft VOR multer");
ok(/router\.post\("\/admin\/todo\/:id\/datei\/zurueckziehen", nurInhaberImChefbuero,/.test(router), "Zurückziehen nur über die Wache");
ok(/link = CASE WHEN fiaon_betreiber_todos\.link LIKE '\/api\/fiaon\/agent\/team-datei\/%' THEN fiaon_betreiber_todos\.link ELSE EXCLUDED\.link END/.test(router), "Automatische Läufe (todoAnlegen) überschreiben nie einen PDF-Link");
ok(/teamDateiZurueckziehen\(altPdf, id\)/.test(router), "Link von Hand geändert/geleert → das PDF dieser Aufgabe wird zurückgezogen");
// Nachbesserung 4
ok(/import \{ readChef, requireChef \} from "\.\/fiaon-chef-zugang"/.test(router) && /function istInhaberImChefbuero\(req: Request\): boolean \{\s*const c = readChef\(req\);\s*return !!c && c\.stufe === "inhaber";/.test(router), "Helfer: echter Chefbüro-Login mit Stufe „inhaber“ (ohne Code-Cookie)");
const patchRumpf = rumpfVon('router.patch("/admin/todo/:id",');
ok(patchRumpf.indexOf("istInhaberImChefbuero(req)") > 0 && patchRumpf.indexOf("istInhaberImChefbuero(req)") < patchRumpf.indexOf("SET status ="), "PATCH: Link einer Aufgabe mit PDF ändert nur Justin — geprüft, BEVOR etwas gespeichert wird");
const delRumpf = rumpfVon('router.delete("/admin/todo/:id",');
ok(/Number\(kopf\.todo_id\) === Number\(req\.params\.id\) && !istInhaberImChefbuero\(req\)/.test(delRumpf) && delRumpf.indexOf("istInhaberImChefbuero") < delRumpf.indexOf("DELETE FROM"), "Löschen: Aufgabe mit eigenem PDF löscht nur Justin");
const delegRumpf = router.slice(router.indexOf("export async function delegieren("), router.indexOf('router.post("/admin/todo/:id/delegieren"'));
ok(/const pdfWeg = async/.test(delegRumpf) && /Number\(alt\?\.zustaendig_agent_id\) === neuerAgent\)\) return;/.test(delegRumpf) && (delegRumpf.match(/await pdfWeg\(/g) ?? []).length === 2, "Übergeben an jemand anderen (oder zurück an Justin) zieht das PDF zurück; derselbe Zuständige behält es");
ok(/const pdfWeg = async \(neuerAgent: number \| null\) => \{\s*try \{/.test(delegRumpf) && /\[TEAM-DATEI\] beim Übergeben zurückziehen:/.test(delegRumpf), "Übergeben: Zurückziehen wirft nie (try/catch mit Protokoll ohne Inhalt)");
ok(/weil die Aufgabe zurück bei Justin ist\./.test(delegRumpf), "Zurückgeben: Zeitleiste sagt richtig, dass die Aufgabe wieder bei Justin ist");
ok(/import \{[^}]*\brequireChef\b[^}]*\} from "\.\/fiaon-chef-zugang"/.test(router), "requireChef kommt aus fiaon-chef-zugang");
ok(/if \(t\.link && !teamDateiIdAusLink\(t\.link\)\)/.test(hoch), "Hochladen überschreibt nie einen anderen Link (Vorgang, Akte, Webseite)");
ok(/todoId,\s*\}\);/.test(hoch) || /, todoId,/.test(hoch), "Hochladen merkt sich die Aufgabe an der Datei (todo_id)");
const zurueck = rumpfVon('router.post("/admin/todo/:id/datei/zurueckziehen",');
ok(/teamDateiZurueckziehen\(dateiId, todoId\)/.test(zurueck) && /link = NULL/.test(zurueck), "Zurückziehen (nur die eigene Datei der Aufgabe) und Link weg");
ok(/geloescht_am = NOW\(\)/.test(lib), "Zurückziehen schreibt geloescht_am");
ok(!/teamDateiEmpfaengerErgaenzen/.test(router + lib) && !/array_append\(fuer_agent_ids/.test(lib), "Übergeben erweitert nie still die Rechte (kein Ergänzen mehr)");
ok(/teamDateiZurueckziehen\(wegDatei, Number\(req\.params\.id\)\)/.test(router), "Aufgabe löschen zieht nur ihr eigenes PDF zurück");
ok(/if \(req\.agent!\.ansicht\) return res\.status\(404\)/.test(agentRumpf) && agentRumpf.indexOf("req.agent!.ansicht") < agentRumpf.indexOf("teamDateiKopfLesen("), "Ansichts-Sitzung („als Mitarbeiter ansehen“) öffnet kein PDF");
ok(/inhalt = '\\\\x'::bytea, groesse = 0/.test(lib), "Zurückziehen leert den Inhalt");
ok(/todo_id = \$\{nurAufgabe\}::int/.test(lib) && /todo_id INTEGER/.test(lib) && /ADD COLUMN IF NOT EXISTS todo_id INTEGER/.test(lib), "Datei kennt ihre Aufgabe (todo_id); Zurückziehen nur für genau diese");
ok(T.teamDateiIdAusLink("/api/fiaon/agent/team-datei/../../x") === null && T.teamDateiIdAusLink("/api/fiaon/agent/team-datei/7/../../x") === null, "Pfad-Tricks im Link zählen nicht als PDF-Link");
ok(!/console\.(log|error)\([^)]*inhalt/.test(router + lib), "kein Protokoll mit dem Dateiinhalt");
ok(/CREATE TABLE IF NOT EXISTS fiaon_team_dateien/.test(lib) && /inhalt BYTEA NOT NULL/.test(lib) && /fuer_agent_ids INTEGER\[\] NOT NULL/.test(lib), "Tabelle wie geplant (BYTEA, Empfängerliste)");

titel("6. Office zeigt den Knopf (Quelltext)");
const tasks = readFileSync(new URL("../client/src/pages/agent/tasks.tsx", import.meta.url), "utf8");
const liste = readFileSync(new URL("../client/src/pages/agent/auftraege-liste.tsx", import.meta.url), "utf8");
const brett = readFileSync(new URL("../client/src/pages/admin-todo.tsx", import.meta.url), "utf8");
ok(tasks.includes('const teamPdf = !!z.link && /^\\/api\\/fiaon\\/agent\\/team-datei\\/[1-9][0-9]{0,9}$/.test(z.link);') && /\|\| teamPdf\)/.test(tasks), "Aufträge: Team-PDF-Link streng geprüft und als Knopf gezeigt");
ok(tasks.includes("{teamPdf || (linkOk && (!z.personId || vorgang)) ? ("), "Aufträge: „PDF öffnen“ auch bei Aufgaben mit Kunde");
ok(/startsWith\("http"\) \|\| teamPdf \? "_blank"/.test(tasks), "Aufträge: PDF öffnet im neuen Tab");
ok(liste.includes('const TEAM_PDF = /^\\/api\\/fiaon\\/agent\\/team-datei\\/[1-9][0-9]{0,9}$/;') && /TEAM_PDF\.test\(a\.link\) \? "_blank"/.test(liste), "Auftragsliste: Team-PDF streng geprüft, öffnet im neuen Tab");
ok(/t\.status !== "erledigt" && !t\.link\)/.test(brett), "Chefbüro: „PDF anhängen“ nur an Aufgaben ohne anderen Link");
ok(/link !== \(t\.link \|\| ""\) \? meta : ohneLink/.test(brett), "Chefbüro: Speichern schickt den Link nur, wenn er wirklich geändert wurde (veralteter Tab löscht kein PDF)");
ok(/disabled=\{!!teamPdfId\}/.test(brett), "Chefbüro: Link-Feld gesperrt, solange ein PDF dranhängt");
ok(/Diese Aufgabe hat schon einen Link\. Für ein PDF bitte eine eigene Aufgabe anlegen\./.test(brett), "Chefbüro: sagt, warum das PDF-Feld fehlt");
ok(/\/api\/fiaon\/admin\/todo\/\$\{t\.id\}\/datei/.test(brett) && /PDF anhängen/.test(brett), "Chefbüro: Feld „PDF anhängen“ an der Aufgabe");
ok(/\/api\/fiaon\/admin\/team-datei\/\$\{teamPdfId\}/.test(brett), "Chefbüro: „PDF ansehen“ über die Admin-Route");

console.log(`\n${n} Prüfungen, ${fehler} Fehler.`);
process.exit(fehler ? 1 : 0);
