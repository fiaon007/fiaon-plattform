// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: LEITFÄDEN FÜRS TEAM EINSPIELEN, ALTE ABSCHALTEN (E-472, 09.12.2026)
//
// Fährt server/lib/fiaon-leitfaeden.ts gegen eine LOKALE Datenbank (nie die Produktion):
//   A  Ohne Datenbank: Ver-/Entschlüsseln (Rundweg, falscher Schlüssel, vertauschter Dateiname), Schlüssel lesen,
//      Liste der neuen Leitfäden (Dateien da, Namen eindeutig, Prüfsumme, Kategorien), alte Nummern + Titel.
//   B  Mit Datenbank, Stand wie in der Produktion (Nr. 1–10 mit Titel, Kategorie, aktiv/gelöscht):
//      B1 vorher: 4 und 5 aktiv und in der Agentenliste (Rotprobe — ohne den Lauf bleiben sie sichtbar)
//      B2 Lauf ohne Schlüssel: 4/5 aus (nicht gelöscht), alle anderen unverändert, nichts angelegt
//      B3 zweiter Lauf: tut nichts
//      B4 die Leitung schaltet 4 wieder an → der Lauf lässt sie an
//      B5 Lauf mit Prüf-Schlüssel und Prüf-PDFs: beide angelegt, Inhalt byte-gleich, Agentenliste zeigt neu statt alt,
//         PDF-Abfrage wie GET /agent/scripts/:id/file liefert für 5 nichts mehr
//      B6 dritter Lauf: keine Doppelten
//      B7 neuer Leitfaden gelöscht (Soft) → der Lauf legt ihn NICHT neu an
//      B8 falsche Prüfsumme → nichts angelegt, Fehler, kein Merker
//      B9 falscher Schlüssel → nichts angelegt, Fehler
//      B10 zwei Läufe gleichzeitig → je Leitfaden genau eine Zeile, je alter genau ein Merker
//   C  Nur wenn LEITFADEN_SCHLUESSEL und LEITFADEN_PDF_ORDNER gesetzt sind: die echten Dateien im Repo entschlüsseln —
//      Prüfsumme wie in LEITFAEDEN_NEU und byte-gleich mit den PDFs im Ordner.
//
// Aufruf (eigene Datenbank, z. B. createdb -T fiaon_pruefstand fiaon_e472_leitfaeden):
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin DOTENV_CONFIG_PATH=/dev/null CRONS=aus \
//     DATABASE_URL="postgresql://fiaon@127.0.0.1:54329/fiaon_e472_leitfaeden" node_modules/.bin/tsx scripts/pruef-leitfaeden.ts
// ═══════════════════════════════════════════════════════════════════════════
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

let host = "";
try { host = new URL(String(process.env.DATABASE_URL)).hostname; } catch { /* unten */ }
if (!["127.0.0.1", "localhost"].includes(host)) { console.error("ABBRUCH: Dieser Prüfstand läuft nur gegen eine Datenbank auf 127.0.0.1/localhost."); process.exit(2); }

const { sqlPool } = await import("../server/lib/db-pool");
const L = await import("../server/lib/fiaon-leitfaeden");

let fehler = 0; let n = 0;
const ok = (b: unknown, was: string, zusatz?: unknown) => {
  n++;
  if (!b) { fehler++; console.log(`  FEHLER  ${was}${zusatz !== undefined ? `  → ${String(typeof zusatz === "string" ? zusatz : JSON.stringify(zusatz)).slice(0, 400)}` : ""}`); }
  else console.log(`  ok      ${was}`);
};
const titel = (t: string) => console.log(`\n── ${t}`);
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const verschluesseln = (pdf: Buffer, schluessel: Buffer, dateiname: string) => {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", schluessel, iv);
  c.setAAD(Buffer.from(dateiname, "utf8"));
  const ch = Buffer.concat([c.update(pdf), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ch]);
};
const wirft = (f: () => unknown) => { try { f(); return false; } catch { return true; } };

// ═══ A — ohne Datenbank ═══
titel("A · Verschlüsselung, Schlüssel, Liste");
const pruefSchluessel = randomBytes(32);
const probe = Buffer.from("%PDF-1.4\n% Prüf-Leitfaden\n1 0 obj << >> endobj\n%%EOF\n", "latin1");
const roh = verschluesseln(probe, pruefSchluessel, "PROBE.pdf");
ok(L.leitfadenEntschluesseln(roh, pruefSchluessel, "PROBE.pdf").equals(probe), "Rundweg: entschlüsselt byte-gleich");
ok(wirft(() => L.leitfadenEntschluesseln(roh, randomBytes(32), "PROBE.pdf")), "falscher Schlüssel wird abgewiesen");
ok(wirft(() => L.leitfadenEntschluesseln(roh, pruefSchluessel, "ANDERS.pdf")), "vertauschter Dateiname (AAD) wird abgewiesen");
const verbogen = Buffer.from(roh); verbogen[verbogen.length - 1] ^= 1;
ok(wirft(() => L.leitfadenEntschluesseln(verbogen, pruefSchluessel, "PROBE.pdf")), "verändertes Chiffrat wird abgewiesen");
ok(L.leitfadenSchluessel(pruefSchluessel.toString("base64"))?.equals(pruefSchluessel) === true, "Schlüssel: 32 Byte Base64 wird gelesen");
ok(L.leitfadenSchluessel("") === null && L.leitfadenSchluessel(undefined) === null, "Schlüssel: leer = keiner");
ok(L.leitfadenSchluessel(randomBytes(16).toString("base64")) === null, "Schlüssel: 16 Byte = keiner");
ok(L.leitfadenSchluessel("kein base64 !") === null, "Schlüssel: Unsinn = keiner");

const ORDNER_REPO = path.resolve(process.cwd(), "server", "assets", "leitfaeden");
ok(L.LEITFADEN_ORDNER === ORDNER_REPO, "Ordner: server/assets/leitfaeden (wie die IRS-Vorlagen über process.cwd())");
ok(L.LEITFAEDEN_NEU.length === 2, "zwei neue Leitfäden");
ok(new Set(L.LEITFAEDEN_NEU.map((x) => x.dateiname)).size === L.LEITFAEDEN_NEU.length, "Dateinamen eindeutig");
for (const x of L.LEITFAEDEN_NEU) {
  const datei = path.join(ORDNER_REPO, x.datei);
  ok(existsSync(datei) && statSync(datei).size > 1000 && statSync(datei).size < 10 * 1024 * 1024, `Datei ${x.datei} liegt im Repo (unter 10 MB)`);
  ok(/^[0-9a-f]{64}$/.test(x.sha256), `${x.dateiname}: Prüfsumme hat 64 Hex-Zeichen`);
  ok(/\.pdf$/.test(x.dateiname) && x.titel.length > 10, `${x.dateiname}: Name und Titel`);
  ok(existsSync(datei) && readFileSync(datei).subarray(0, 5).toString("latin1") !== "%PDF-", `${x.datei} ist NICHT im Klartext`);
}
ok(L.LEITFAEDEN_NEU.some((x) => x.kategorie === "Verkauf" && /^Verkaufsgespräch/.test(x.titel)), "„Verkaufsgespräch“ in „Verkauf“");
ok(L.LEITFAEDEN_NEU.some((x) => x.kategorie === "Onboarding" && /^Startgespräch/.test(x.titel)), "„Startgespräch“ in „Onboarding“");
ok(JSON.stringify(L.LEITFAEDEN_ALT) === JSON.stringify([{ id: 4, titel: "FIAON Onboarding" }, { id: 5, titel: "Telefonleitfaden (optional!)" }]),
  "alt: genau Nr. 4 und 5 mit ihren Titeln (Nr. 6 bleibt)");

// ═══ B — mit Datenbank ═══
titel("B · Stand wie in der Produktion anlegen");
const s = sqlPool as any;
await s`DELETE FROM fiaon_settings WHERE key LIKE 'leitfaden\\_%'`;
await s`TRUNCATE fiaon_scripts RESTART IDENTITY`;
const DUMMY = Buffer.from("%PDF-1.4 alt\n%%EOF\n").toString("base64");
const STAND: [number, string, string, boolean, boolean][] = [
  // id, Titel, Kategorie, aktiv, gelöscht
  [1, "Einwand: Überweisung unsicher", "Einwände", false, true],
  [2, "Eröffnungs-Leitfaden", "Eröffnung", false, true],
  [3, "Test Eintrag", "Verkauf", false, false],
  [4, "FIAON Onboarding", "Willkommen", true, false],
  [5, "Telefonleitfaden (optional!)", "SALES", true, false],
  [6, "Onboarding Leitfaden", "Onboarding", true, false],
  [7, "PitchDeck German", "FIAON", true, false],
  [8, "PitchDeck English", "FIAON", true, false],
  [9, "FIAON One Pager German", "FIAON", true, false],
  [10, "Fiaon One Pager English", "FIAON", true, false],
];
for (const [id, t, k, aktiv, weg] of STAND) {
  await s`INSERT INTO fiaon_scripts (id, title, category, file_data, file_name, file_mime, sort_order, active, deleted_at, created_at, updated_at)
          VALUES (${id}, ${t}, ${k}, ${DUMMY}, ${`alt-${id}.pdf`}, 'application/pdf', 1, ${aktiv}, ${weg ? new Date("2026-07-04T09:47:00Z") : null},
                  '2026-07-04T20:41:00Z', '2026-07-04T20:52:00Z')`;
}
await s`SELECT setval(pg_get_serial_sequence('fiaon_scripts', 'id'), 10)`;
const zeilen = async () => (await s`SELECT id, title, category, active, deleted_at, sort_order, file_name, updated_at FROM fiaon_scripts ORDER BY id`) as any[];
// Genau die Abfrage von GET /agent/scripts (server/routes/fiaon-agent.ts) und der Datei-Route.
const agentenListe = async () => (await s`SELECT id, title, category FROM fiaon_scripts WHERE active = TRUE AND deleted_at IS NULL
                                          ORDER BY category ASC, sort_order ASC, id ASC`) as any[];
const dateiRoute = async (id: number) => (await s`SELECT file_data FROM fiaon_scripts WHERE id = ${id} AND active = TRUE AND deleted_at IS NULL`) as any[];
const merker = async () => ((await s`SELECT key FROM fiaon_settings WHERE key LIKE 'leitfaden\\_%' ORDER BY key`) as any[]).map((r) => r.key);

titel("B1 · vorher (Rotprobe)");
let liste = await agentenListe();
ok(liste.some((r) => r.id === 4) && liste.some((r) => r.id === 5), "4 und 5 stehen in der Agentenliste", liste.map((r) => r.id));
ok((await dateiRoute(5)).length === 1, "PDF von 5 ist abrufbar");

titel("B2 · Lauf ohne Schlüssel");
const vorher = await zeilen();
let e = await L.leitfaedenEinspielen({ schluessel: null });
ok(JSON.stringify(e.abgeschaltet) === "[4,5]", "abgeschaltet: 4 und 5", e);
ok(e.angelegt.length === 0 && e.wartetAufSchluessel.length === 2 && e.fehler.length === 0, "nichts angelegt, wartet auf den Schlüssel, kein Fehler", e);
let nachher = await zeilen();
const z = (id: number) => nachher.find((r) => r.id === id);
ok(z(4).active === false && z(4).deleted_at === null && z(5).active === false && z(5).deleted_at === null, "4/5: aus, NICHT gelöscht");
ok(vorher.filter((r) => r.id !== 4 && r.id !== 5).every((r) => JSON.stringify(r) === JSON.stringify(nachher.find((x) => x.id === r.id))),
  "1–3 und 6–10 byte-gleich unverändert");
liste = await agentenListe();
ok(!liste.some((r) => r.id === 4 || r.id === 5), "Agentenliste ohne 4 und 5", liste.map((r) => r.id));
ok(liste.some((r) => r.id === 6), "Nr. 6 bleibt (nur mit Justins Ja)");
ok((await dateiRoute(4)).length === 0 && (await dateiRoute(5)).length === 0, "PDF-Route liefert für 4/5 nichts mehr (404)");
ok(JSON.stringify(await merker()) === JSON.stringify(["leitfaden_aus_4", "leitfaden_aus_5"]), "Merker für 4 und 5 gesetzt", await merker());
const wert4 = ((await s`SELECT value FROM fiaon_settings WHERE key = 'leitfaden_aus_4'`) as any[])[0]?.value ?? "";
ok(/abgeschaltet \(E-472\)$/.test(wert4), "Merker sagt, was geschah", wert4);

titel("B3 · zweiter Lauf ohne Schlüssel");
e = await L.leitfaedenEinspielen({ schluessel: null });
ok(e.abgeschaltet.length === 0 && e.angelegt.length === 0 && e.fehler.length === 0, "tut nichts", e);

titel("B4 · die Leitung schaltet 4 bewusst wieder an");
await s`UPDATE fiaon_scripts SET active = TRUE WHERE id = 4`;
e = await L.leitfaedenEinspielen({ schluessel: null });
ok(z(4) && ((await zeilen()).find((r) => r.id === 4).active === true) && e.abgeschaltet.length === 0, "4 bleibt an (Merker)", e);
await s`UPDATE fiaon_scripts SET active = FALSE WHERE id = 4`;

titel("B5 · Lauf mit Prüf-Schlüssel und Prüf-PDFs");
const tmp = mkdtempSync(path.join(os.tmpdir(), "pruef-leitfaeden-"));
const pdfs: Record<string, Buffer> = {};
const neuPruef = L.LEITFAEDEN_NEU.map((x, i) => {
  const pdf = Buffer.from(`%PDF-1.4\n% ${x.titel} (Prüfung ${i})\n${"x".repeat(2000 + i)}\n%%EOF\n`, "utf8");
  pdfs[x.dateiname] = pdf;
  writeFileSync(path.join(tmp, x.datei), verschluesseln(pdf, pruefSchluessel, x.dateiname));
  return { ...x, sha256: sha(pdf) };
});
e = await L.leitfaedenEinspielen({ schluessel: pruefSchluessel, ordner: tmp, neu: neuPruef });
ok(e.angelegt.length === 2 && e.fehler.length === 0 && e.abgeschaltet.length === 0, "beide angelegt, kein Fehler", e);
const neu = (await s`SELECT id, title, category, file_data, file_name, file_mime, sort_order, active, deleted_at, content_html FROM fiaon_scripts WHERE id > 10 ORDER BY id`) as any[];
ok(neu.length === 2, "genau zwei neue Zeilen", neu.length);
for (const x of neuPruef) {
  const r = neu.find((y) => y.file_name === x.dateiname);
  ok(r && Buffer.from(r.file_data, "base64").equals(pdfs[x.dateiname]), `${x.dateiname}: Inhalt byte-gleich`);
  ok(r && r.title === x.titel && r.category === x.kategorie && r.file_mime === "application/pdf" && r.active === true && r.deleted_at === null
    && r.sort_order === 0 && r.content_html === null, `${x.dateiname}: Titel, Kategorie, aktiv, PDF, Reihenfolge 0`);
}
liste = await agentenListe();
ok(JSON.stringify(liste.map((r) => r.category)) === JSON.stringify(["FIAON", "FIAON", "FIAON", "FIAON", "Onboarding", "Onboarding", "Verkauf"]),
  "Agentenliste: FIAON · Onboarding (neu vor 6) · Verkauf", liste.map((r) => `${r.category}:${r.id}`));
ok(liste.find((r) => r.category === "Onboarding")?.title === L.LEITFAEDEN_NEU.find((x) => x.kategorie === "Onboarding")!.titel,
  "„Startgespräch“ steht in „Onboarding“ vor dem alten Leitfaden 6");
ok(!liste.some((r) => ["Willkommen", "SALES"].includes(r.category)), "die Kategorien der alten (Willkommen, SALES) sind leer und verschwinden");
for (const r of neu) ok((await dateiRoute(Number(r.id))).length === 1, `PDF-Route liefert den neuen Leitfaden #${r.id}`);

titel("B6 · dritter Lauf");
e = await L.leitfaedenEinspielen({ schluessel: pruefSchluessel, ordner: tmp, neu: neuPruef });
ok(e.angelegt.length === 0 && e.fehler.length === 0, "keine Doppelten", e);
ok(Number(((await s`SELECT count(*)::int AS n FROM fiaon_scripts`) as any[])[0].n) === 12, "weiter 12 Zeilen");

titel("B7 · neuer Leitfaden gelöscht → nicht neu anlegen");
await s`UPDATE fiaon_scripts SET deleted_at = NOW(), active = FALSE WHERE file_name = ${neuPruef[0].dateiname}`;
await s`DELETE FROM fiaon_settings WHERE key = ${L.leitfadenMerkerNeu(neuPruef[0].dateiname)}`; // selbst ohne Merker: die Zeile zählt
e = await L.leitfaedenEinspielen({ schluessel: pruefSchluessel, ordner: tmp, neu: neuPruef });
ok(e.angelegt.length === 0, "gelöschter Leitfaden kommt nicht wieder", e);

titel("B8 · falsche Prüfsumme");
// Eigene Datei: Die Prüf-PDFs von B5 müssen für B10 unverändert bleiben (der Dateiname ist als AAD gebunden).
const neuFalsch = [{ ...neuPruef[1], datei: "falsch.pdf.enc", dateiname: "PRUEF_FALSCH.pdf", sha256: "0".repeat(64) }];
writeFileSync(path.join(tmp, neuFalsch[0].datei), verschluesseln(pdfs[neuPruef[1].dateiname], pruefSchluessel, "PRUEF_FALSCH.pdf"));
e = await L.leitfaedenEinspielen({ schluessel: pruefSchluessel, ordner: tmp, alt: [], neu: neuFalsch });
ok(e.angelegt.length === 0 && e.fehler.length === 1 && /Prüfsumme/.test(e.fehler[0]), "nichts angelegt, Fehler „Prüfsumme“", e);
ok(!(await merker()).includes(L.leitfadenMerkerNeu("PRUEF_FALSCH.pdf")), "kein Merker (ein späterer Lauf darf es nach der Korrektur)");

titel("B9 · falscher Schlüssel");
e = await L.leitfaedenEinspielen({ schluessel: randomBytes(32), ordner: tmp, alt: [], neu: [{ ...neuPruef[1], dateiname: "PRUEF_SCHLUESSEL.pdf" }] });
ok(e.angelegt.length === 0 && e.fehler.length === 1, "nichts angelegt, Fehler gemeldet", e);

titel("B10 · zwei Läufe gleichzeitig");
await s`DELETE FROM fiaon_scripts WHERE id > 10`;
await s`DELETE FROM fiaon_settings WHERE key LIKE 'leitfaden\\_%'`;
await s`UPDATE fiaon_scripts SET active = TRUE WHERE id IN (4, 5)`;
const [e1, e2] = await Promise.all([
  L.leitfaedenEinspielen({ schluessel: pruefSchluessel, ordner: tmp, neu: neuPruef }),
  L.leitfaedenEinspielen({ schluessel: pruefSchluessel, ordner: tmp, neu: neuPruef }),
]);
const anzahl = ((await s`SELECT file_name, count(*)::int AS n FROM fiaon_scripts WHERE id > 10 GROUP BY file_name`) as any[]);
ok(anzahl.length === 2 && anzahl.every((r) => r.n === 1), "je Leitfaden genau eine Zeile", anzahl);
ok(e1.angelegt.length + e2.angelegt.length === 2 && e1.abgeschaltet.length + e2.abgeschaltet.length === 2 && !e1.fehler.length && !e2.fehler.length,
  "zusammen: 2 angelegt, 2 abgeschaltet, kein Fehler", { e1, e2 });
ok((await merker()).length === 4, "vier Merker", await merker());

// ═══ C — die echten Dateien ═══
const echt = L.leitfadenSchluessel(process.env.LEITFADEN_SCHLUESSEL);
const pdfOrdner = process.env.LEITFADEN_PDF_ORDNER;
if (echt && pdfOrdner) {
  titel("C · echte Dateien im Repo");
  for (const x of L.LEITFAEDEN_NEU) {
    const pdf = L.leitfadenEntschluesseln(readFileSync(path.join(ORDNER_REPO, x.datei)), echt, x.dateiname);
    ok(sha(pdf) === x.sha256, `${x.dateiname}: Prüfsumme wie in LEITFAEDEN_NEU`);
    ok(pdf.equals(readFileSync(path.join(pdfOrdner, x.dateiname))), `${x.dateiname}: byte-gleich mit der PDF im Ordner`);
    ok(pdf.subarray(0, 5).toString("latin1") === "%PDF-", `${x.dateiname}: ist eine PDF`);
  }
} else {
  console.log("\n── C · übersprungen (LEITFADEN_SCHLUESSEL / LEITFADEN_PDF_ORDNER nicht gesetzt)");
}

await (sqlPool as any).end({ timeout: 5 });
console.log(`\n${n - fehler} von ${n} Prüfungen bestanden${fehler ? ` — ${fehler} FEHLER` : ""}.`);
process.exit(fehler ? 1 : 0);
