// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-580 Punkt 2 (17.12.2026) — Termine verschieben (Meeting 16.12., Team: „Verschieben funktioniert nicht“)
//
//   CRONS=aus npx tsx scripts/pruef-termin-verschieben-e580.ts          Regel + Quelltext-Wache (ohne Datenbank)
//   CRONS=aus DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/<wegwerf-db>?sslmode=require \
//     npx tsx scripts/pruef-termin-verschieben-e580.ts --db             dazu privatTerminVerschieben gegen eine WEGWERF-DB
//
// Der DB-Teil läuft NUR gegen 127.0.0.1/localhost und legt eigene Zeilen an. Netz ist abgeklemmt (fetch wirft) — keine Mail,
// kein Google-Kalender. Der Klick-Teil (echter Dialog im Browser, alt gegen neu) steht in der Abnahme des Commits.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { terminVerschiebbar, berlinFeldWert, VERSCHIEBEN_SAETZE } from "../shared/fiaon-termin-verschieben";

// Netz abklemmen, bevor irgendein Server-Modul geladen wird.
(globalThis as any).fetch = async () => { throw new Error("Netz abgeklemmt (Prüfstand E-580)"); };

let gut = 0; let schlecht = 0;
function ok(name: string, bed: boolean, info?: unknown) {
  if (bed) { gut++; console.log(`  ✓ ${name}`); }
  else { schlecht++; console.log(`  ✗ ${name}${info !== undefined ? ` — ${JSON.stringify(info)}` : ""}`); }
}
const abschnitt = (t: string) => console.log(`\n${t}`);

abschnitt("A. Die Regel (shared/fiaon-termin-verschieben.ts)");
{
  const g = terminVerschiebbar({ status: "gebucht", quelle: "support" });
  ok("A1 gebucht → verschiebbar, bleibt gebucht", g.ok && !g.wiederOeffnen);
  const gg = terminVerschiebbar({ status: "gebucht", quelle: "global" });
  ok("A2 Global-Gespräch gebucht → verschiebbar", gg.ok);
  const v = terminVerschiebbar({ status: "verpasst", quelle: "support", erledigtAm: null });
  ok("A3 „nicht erschienen — offen“ (12-Stunden-Lauf) → verschiebbar, geht wieder auf gebucht", v.ok && v.wiederOeffnen);
  const ve = terminVerschiebbar({ status: "verpasst", quelle: "support", erledigtAm: "2026-12-16T10:00:00Z" });
  ok("A4 „nicht erschienen“ schon bearbeitet → nein, mit Satz", !ve.ok && ve.grund === VERSCHIEBEN_SAETZE.verpasstBearbeitet);
  const vg = terminVerschiebbar({ status: "verpasst", quelle: "global", erledigtAm: null });
  ok("A5 Global „nicht erreicht“ → nein (Global wird nie still verpasst)", !vg.ok && vg.grund === VERSCHIEBEN_SAETZE.globalVerpasst);
  const ab = terminVerschiebbar({ status: "abgesagt", quelle: "support" });
  ok("A6 abgesagt → nein", !ab.ok && ab.grund === VERSCHIEBEN_SAETZE.abgesagt);
  const ab2 = terminVerschiebbar({ status: "gebucht", quelle: "support", abgesagt: true });
  ok("A7 Marke abgesagt schlägt Status", !ab2.ok);
  ok("A8 erledigt → nein", !terminVerschiebbar({ status: "erledigt", quelle: "support" }).ok);
  ok("A9 unbekannter Status → nein", !terminVerschiebbar({ status: "", quelle: null }).ok);

  ok("A10 Feldwert Winterzeit: 22.12. 10:30 UTC → 11:30 Berlin", berlinFeldWert("2026-12-22T10:30:00.000Z") === "2026-12-22T11:30");
  ok("A11 Feldwert Sommerzeit: 15.07. 10:30 UTC → 12:30 Berlin", berlinFeldWert("2026-07-15T10:30:00.000Z") === "2026-07-15T12:30");
  ok("A12 Feldwert Mitternacht Berlin → 00:00 (nicht 24:00)", berlinFeldWert("2026-12-21T23:00:00.000Z") === "2026-12-22T00:00");
  ok("A13 Feldwert Zeitumstellung 29.03. 01:30 UTC → 03:30", berlinFeldWert("2026-03-29T01:30:00.000Z") === "2026-03-29T03:30");
  ok("A14 Feldwert leer / unlesbar → \"\"", berlinFeldWert(null) === "" && berlinFeldWert("quatsch") === "");
}

abschnitt("B. Quelltext-Wache (der Fehler darf nicht zurückkommen)");
{
  const calRoh = readFileSync("client/src/pages/agent/calendar.tsx", "utf8");
  // Ohne Kommentarzeilen — der Kommentar über dem entfernten Effekt zitiert ihn wörtlich.
  const cal = calRoh.split("\n").filter((z) => !/^\s*(\/\/|\*|\/\*)/.test(z)).join("\n");
  ok("B1 kein Zurücksetzen beim Öffnen (useEffect setModus(null); setWert(\"\") … [a])",
    !/useEffect\(\(\)\s*=>\s*\{\s*setModus\(null\);\s*setWert\(""\)/.test(cal));
  // E-567 (21.12.2026): neue Struktur des Kalenders — die Akte führt EIN Formular (AkteForm, darin „verschieben“), startet mit
  // startModus, und „Verschoben“ (Global-Gespräch, Ergebnis fehlt) öffnet das Feld direkt in der Akte.
  ok("B2 Startmodus „verschieben“ kommt an (useState<AkteForm>(startModus …), „Verschoben“ öffnet das Feld)",
    /type AkteForm = [^;\n]*"verschieben"/.test(cal) && /useState<AkteForm>\(startModus \?\? null\)/.test(cal)
    && /onClick=\{\(\) => setModus\("verschieben"\)\}>Verschoben<\/button>/.test(cal));
  ok("B3 Vorbelegung über berlinFeldWert", /useState\(\(\) => berlinFeldWert\(a\.scheduled_at/.test(cal));
  // E-567 (21.12.2026): neue Struktur des Kalenders — ein abgelehntes Verschieben landet über rueck(…, true) in fehlerAm
  // (je Termin), und die Seite reicht genau diesen Fehler in die Akte des Termins.
  ok("B4 die Seite reicht den Fehler in die Akte (fehler={fehlerAm … tKey(a) …})",
    /fehler=\{fehlerAm\?\.key === tKey\(a\) \? fehlerAm\.text : null\}/.test(cal)
    && /if \(warn\) \{[^\n]*setFehlerAm\(\{ key: tKey\(a\), text/.test(cal)
    && /const verschieben = async \(a: Termin, wert: string\)[\s\S]{0,900}rueck\(a, r\.json\?\.error \|\| "Das hat nicht geklappt\.", true\)/.test(cal));
  // E-567 (21.12.2026): neue Struktur des Kalenders — FehlerText (role=alert) steht als fehlerHier IM Verschieben-Formular.
  const teile = readFileSync("client/src/pages/agent/calendar-teile.tsx", "utf8");
  const verschForm = cal.split('{modus === "verschieben" && verschiebbar.ok && (')[1]?.split("onVerschieben(wert)")[0] ?? "";
  ok("B5 die Akte zeigt ihn im Verschieben-Formular (role=alert)",
    /<p className="on-fehlertext r-kalender-fehler" role="alert"/.test(teile)
    && /const fehlerHier = fehler \? <div[^\n]*<FehlerText text=\{fehler\} \/>/.test(cal)
    && /\{fehlerHier\}/.test(verschForm));
  ok("B6 „Verschieben“ nur, wo es der Server tut (terminVerschiebbar)", /\{verschiebbar\.ok && <button[^\n]*>Verschieben<\/button>\}/.test(cal));
  // E-567 (21.12.2026): neue Struktur des Kalenders — die Akte hat key = Termin (im Blatt und in der Liste dieselbe akteFuer).
  // Der Modus gehörte in den key, solange verschiebenOeffnen den Startmodus von außen setzte; tut das wieder jemand
  // (setDetailModus("verschieben")), muss der Modus zurück in den key.
  ok("B7 Akte hat key = Termin (frischer Zustand je Termin)",
    /<Akte key=\{tKey\(a\)\}/.test(cal) && /akteFuer\(detail, true\)/.test(cal) && /akteFuer\(gewaehlt, false\)/.test(cal)
    && (!/setDetailModus\("verschieben"\)/.test(cal) || /<Akte key=\{`[^`]*detailModus/.test(cal)));
  const route = readFileSync("server/routes/fiaon-termin.ts", "utf8");
  ok("B8 Route nutzt dieselbe Regel (terminVerschiebbar)", (route.match(/terminVerschiebbar\(/g) ?? []).length >= 2);
  ok("B9 kein altes „status !== gebucht“ mehr in der Verschieben-Route",
    !/router\.post\("\/agent\/termine\/:id\/verschieben"[\s\S]{0,1600}t\.status !== "gebucht"/.test(route));
  // E-567 (21.12.2026): neue Struktur des Kalenders — der Raum lädt office-raum-kalender.css, die Fehlerzeile ist .r-kalender-fehler.
  const css = readFileSync("client/src/styles/office-raum-kalender.css", "utf8");
  const zeile = css.split("\n").find((z) => z.startsWith(".r-kalender-fehler{")) ?? "";
  ok("B10 Fehlerzeile ohne Blau (E-567)", /import "@\/styles\/office-raum-kalender\.css";/.test(calRoh)
    && !!zeile && !/#93c5fd|#60a5fa|#3b82f6|rgba\(96, ?165, ?250|rgba\(59, ?130, ?246/i.test(zeile), zeile);
}

if (process.argv.includes("--db")) {
  const url = String(process.env.DATABASE_URL || "");
  if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
    console.log("\nC. übersprungen — DATABASE_URL zeigt nicht auf 127.0.0.1/localhost (nie gegen Produktion).");
    schlecht++;
  } else {
    abschnitt("C. privatTerminVerschieben gegen eine Wegwerf-DB");
    const { sqlPool: sql } = await import("../server/lib/db-pool");
    const { privatTerminVerschieben } = await import("../server/routes/fiaon-termin");
    // Wie in Produktion: der Trigger, der die Folgenummer der Kalenderdatei zählt (Migration 085, idempotent).
    await sql.unsafe(readFileSync("db/migrations/085_kalender_abo.sql", "utf8"));
    const stempel = Date.now().toString(36);
    const [ag] = (await sql`
      INSERT INTO fiaon_agents (name, first_name, email, rolle, active)
      VALUES ('Prüf Verschieben', 'Prüf', ${`verschieben-${stempel}@beispiel-e580.de`}, 'agent', TRUE) RETURNING id`) as any[];
    const A = Number(ag.id);
    const [pe] = (await sql`
      INSERT INTO fiaon_persons (person_ref, first_name, last_name, assigned_agent_id)
      VALUES (${`E580-V-${stempel}`}, 'Max', 'Muster', ${A}) RETURNING id`) as any[];
    const P = Number(pe.id);
    await sql`INSERT INTO fiaon_applications (ref, payment_reference, person_id, first_name, last_name, email, type, payment_status)
              VALUES (${`E580-V-${stempel}`}, ${`E580V${stempel}`}, ${P}, 'Max', 'Muster', ${`max-${stempel}@beispiel-e580.de`}, 'privat', 'pending')`;
    const morgen = new Date(Date.now() + 2 * 864e5); morgen.setUTCHours(9, 0, 0, 0);
    const plus = (min: number) => new Date(morgen.getTime() + min * 60_000);
    const termin = async (beginn: Date, status = "gebucht", quelle = "support", erledigt: Date | null = null) => Number(((await sql`
      INSERT INTO fiaon_termine (person_id, agent_id, beginn, dauer_min, quelle, status, storno_token, erledigt_am)
      VALUES (${P}, ${A}, ${beginn}, 30, ${quelle}, ${status}, ${`e580-${stempel}-${beginn.getTime()}-${Math.round(Math.random() * 1e9)}`}, ${erledigt})
      RETURNING id`) as any[])[0].id);
    const wer = { id: A, name: "Prüf Verschieben" };

    const t1 = await termin(plus(0));
    const e1 = await privatTerminVerschieben(t1, plus(24 * 60), wer);
    const [r1] = (await sql`SELECT beginn, status, kal_sequenz FROM fiaon_termine WHERE id = ${t1}`) as any[];
    ok("C1 gebucht → verschoben (neue Zeit in der DB)", e1.ok && new Date(r1.beginn).getTime() === plus(24 * 60).getTime(), e1);
    ok("C2 die Kalenderdatei zählt hoch (Trigger kal_sequenz)", Number(r1.kal_sequenz) >= 1, r1.kal_sequenz);
    const [log1] = (await sql`SELECT note FROM fiaon_contact_log WHERE person_id = ${P} AND note LIKE 'Termin verschoben:%' ORDER BY id DESC LIMIT 1`.catch(() => [])) as any[];
    ok("C3 Zeile im Kontaktverlauf", !!log1 && /→/.test(String(log1.note)), log1?.note ?? null);
    ok("C4 Mail ging nicht (Netz ab) → Hinweis sagt es ehrlich", e1.ok && /ging nicht raus/.test(e1.hinweis), e1.ok ? e1.hinweis : null);

    const t2 = await termin(new Date(Date.now() - 20 * 3600e3), "verpasst");
    const e2 = await privatTerminVerschieben(t2, plus(120), wer);
    const [r2] = (await sql`SELECT status, beginn FROM fiaon_termine WHERE id = ${t2}`) as any[];
    ok("C5 „nicht erschienen — offen“ → verschoben und wieder gebucht", e2.ok && e2.wiederOffen && r2.status === "gebucht", { e2, r2 });

    const t3 = await termin(new Date(Date.now() - 20 * 3600e3), "verpasst", "support", new Date());
    const e3 = await privatTerminVerschieben(t3, plus(180), wer);
    ok("C6 „nicht erschienen“ schon bearbeitet → 400 mit Satz", !e3.ok && e3.status === 400 && e3.error === VERSCHIEBEN_SAETZE.verpasstBearbeitet, e3);

    const t4 = await termin(plus(240), "abgesagt");
    await sql`UPDATE fiaon_termine SET abgesagt_am = NOW() WHERE id = ${t4}`;
    const e4 = await privatTerminVerschieben(t4, plus(300), wer);
    ok("C7 abgesagt → 400", !e4.ok && e4.status === 400, e4);

    const t5 = await termin(plus(360));
    const t6 = await termin(plus(480));
    const e5 = await privatTerminVerschieben(t6, plus(370), wer);
    ok("C8 Überschneidung mit eigenem Termin → 409 mit Satz (Datenbank verbietet es)", !e5.ok && e5.status === 409 && /läuft schon ein Termin/.test(e5.error), e5);
    const [r6] = (await sql`SELECT beginn FROM fiaon_termine WHERE id = ${t6}`) as any[];
    ok("C9 … und der Termin bleibt, wo er war", new Date(r6.beginn).getTime() === plus(480).getTime());

    const e6 = await privatTerminVerschieben(t5, new Date(Date.now() - 3600e3), wer);
    ok("C10 Zeit in der Vergangenheit → 400", !e6.ok && e6.status === 400, e6);
    const e7 = await privatTerminVerschieben(999999999, plus(600), wer);
    ok("C11 unbekannter Termin → 404", !e7.ok && e7.status === 404);

    // Aufräumen (eigene Zeilen)
    await sql`DELETE FROM fiaon_contact_log WHERE person_id = ${P}`.catch(() => {});
    await sql`DELETE FROM fiaon_mail_log WHERE person_id = ${P}`.catch(() => {});
    await sql`DELETE FROM fiaon_termine WHERE person_id = ${P}`;
    await sql`DELETE FROM fiaon_applications WHERE person_id = ${P}`.catch(() => {});
    await sql`DELETE FROM fiaon_persons WHERE id = ${P}`.catch(() => {});
    await sql`DELETE FROM fiaon_agents WHERE id = ${A}`.catch(() => {});
    await sql.end({ timeout: 2 }).catch(() => {});
  }
}

console.log(`\nE-580 Termin verschieben: ${gut} gut, ${schlecht} schlecht`);
process.exit(schlecht ? 1 : 0);
