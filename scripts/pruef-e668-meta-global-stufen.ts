/**
 * E-668 — Prüfstand: die Stufen der Global-Leads an Meta. Schickt nichts an Meta (Schein-Meta auf 127.0.0.1).
 * node_modules/.bin/tsx scripts/pruef-e668-meta-global-stufen.ts             Regeln, Riegel im Quelltext (ohne Datenbank)
 * PRUEF_DB=postgresql://…@127.0.0.1:5432/<leere Prüf-DB> … dasselbe          dazu Abfragen, Schalter, Einreihen, Senden in einem
 *                                                                            eigenen Schema, das am Ende wieder verschwindet
 */
process.env.DATABASE_URL ||= "postgres://pruefstand@127.0.0.1:9/ins-leere";
process.env.META_APP_ID = "1234567890"; process.env.META_APP_SECRET = "pruefstand-geheim"; process.env.META_SYSTEM_TOKEN = "pruefstand-token";
process.env.META_DATASET_ID = "999000111222333";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { CRM_EREIGNIS, EREIGNIS_TEXT, GLOBAL_STUFE, META_EREIGNIS } from "../shared/fiaon-meta-ereignisse";
import { globalMeldungen, type StufenLead, type StufenVertrag } from "../shared/fiaon-meta-global-stufen";

let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
const jetzt = new Date("2027-01-20T10:00:00Z");
const vor = (tage: number, std = 0) => new Date(jetzt.getTime() - tage * 86_400_000 - std * 3_600_000);
const L1 = "10000000000000017", L2 = "10000000000000029", L3 = "10000000000000031";

// ── 1. Die Regeln ──────────────────────────────────────────────────────────
const lead = (x: Partial<StufenLead> = {}): StufenLead => ({
  metaLeadId: L1, erstelltAm: vor(5), anfrageId: 1, firmaId: 11, personId: null, emails: ["a@beispiel.example"], selbstAngebotId: null, gesperrt: false, ...x,
});
const vertrag = (x: Partial<StufenVertrag> = {}): StufenVertrag => ({
  angebotId: 50, personId: null, email: "a@beispiel.example", pruefungAm: null, vertragAm: null, zahlungAm: null, ...x,
});
const lauf = (leads: StufenLead[], vertraege: StufenVertrag[] = [], gespraeche: any[] = []) =>
  globalMeldungen({ leads, vertraege, gespraeche, jetzt }).map((m) => `${m.stufe}.${m.metaLeadId}@${m.am.toISOString()}`);
const S = GLOBAL_STUFE;

{
  const voll = lauf([lead()], [vertrag({ pruefungAm: vor(3), vertragAm: vor(2), zahlungAm: vor(1) })], [{ firmaId: 11, anfrageId: null, am: vor(4) }]);
  ok(voll.join() === [[S.gespraech, 4], [S.pruefung, 3], [S.vertrag, 2], [S.zahlung, 1]].map(([s, t]) => `${s}.${L1}@${vor(t as number).toISOString()}`).join(),
    `der ganze Weg: vier Stufen, jede mit ihrer echten Zeit (${voll.join(" | ")})`);
}
ok(lauf([lead({ eingangAm: vor(4, 23) })]).join() === `${S.eingang}.${L1}@${vor(4, 23).toISOString()}`, "Eingang: mit der Zeit, zu der der Lead bei uns ankam");
ok(lauf([lead({ eingangAm: vor(4) }), lead({ metaLeadId: L2, erstelltAm: vor(2), eingangAm: vor(2), anfrageId: 2 })]).length === 2, "zwei Formulare: jeder Lead ist einmal eingegangen");
ok(lauf([lead({ eingangAm: vor(4), gesperrt: true }), lead({ metaLeadId: L2, erstelltAm: vor(9), eingangAm: vor(8) }), lead({ metaLeadId: L3, eingangAm: vor(5, 1) }), lead({ erstelltAm: null, eingangAm: vor(1) })]).length === 0,
  "Eingang: nichts bei Sperre, nach sechs Tagen, vor dem Formular oder ohne Formularzeit");
ok(lauf([lead()], [vertrag({ pruefungAm: vor(6, 1), vertragAm: vor(30) })]).length === 0, "älter als sechs Tage: nichts, statt umdatiert");
ok(lauf([lead({ erstelltAm: vor(1) })], [vertrag({ pruefungAm: vor(2) })]).length === 0, "Ereignis vor dem Formular: nichts");
ok(lauf([lead()], [vertrag({ pruefungAm: new Date(jetzt.getTime() + 60_000) })]).length === 0, "Prüfung in der Zukunft: nichts");
ok(lauf([lead()], [vertrag({ vertragAm: vor(0, 1), zahlungAm: new Date("2027-01-20T12:00:00Z") })])[1] === `${S.zahlung}.${L1}@${jetzt.toISOString()}`,
  "Zahlung heute, gebucht auf 12 Uhr UTC: gilt als jetzt");
ok(lauf([lead({ erstelltAm: new Date("2027-01-19T13:00:00Z") })], [vertrag({ vertragAm: new Date("2027-01-19T15:00:00Z"), zahlungAm: new Date("2027-01-19T12:00:00Z") })])
  .includes(`${S.zahlung}.${L1}@2027-01-19T15:00:00.000Z`), "Buchungstag vor der Unterschrift: Zahlung gilt ab der Unterschrift");
{
  const zwei = [lead(), lead({ metaLeadId: L2, erstelltAm: vor(2), anfrageId: 2 })];
  const m = lauf(zwei, [vertrag({ pruefungAm: vor(1) })], [{ firmaId: 11, anfrageId: 1, am: vor(1, 2) }, { firmaId: 11, anfrageId: null, am: vor(1, 1) }]);
  ok(m.length === 2 && m.every((x) => x.includes(L2)), `zwei Formulare eines Menschen: nur der jüngste Lead, je Stufe einmal (${m.join(" | ")})`);
  ok(lauf(zwei, [vertrag({ pruefungAm: vor(3) })])[0]?.includes(L1), "vor dem zweiten Formular zählt der erste Lead");
  ok(lauf([lead(), { ...zwei[1], gesperrt: true }], [vertrag({ pruefungAm: vor(1) })]).length === 0, "jüngster Lead gesperrt: auch der ältere wird nicht gemeldet");
}
ok(lauf([lead({ gesperrt: true })], [vertrag({ pruefungAm: vor(1) })], [{ firmaId: 11, anfrageId: 1, am: vor(1) }]).length === 0, "gesperrt oder abgemeldet: nichts");
ok(lauf([lead()], [vertrag({ email: "fremd@beispiel.example", pruefungAm: vor(1) })]).length === 0, "fremde E-Mail: keine Zuordnung");
ok(lauf([lead({ personId: 7 })], [vertrag({ personId: 8, pruefungAm: vor(1) })]).length === 0, "gleiche E-Mail, aber andere Person: keine Zuordnung");
ok(lauf([lead({ personId: 7, emails: [] })], [vertrag({ personId: 7, email: null, pruefungAm: vor(1) })]).length === 1, "gleiche Person: zugeordnet");
ok(lauf([lead({ emails: [null, "karte@beispiel.example"] })], [vertrag({ email: "KARTE@beispiel.example", pruefungAm: vor(1) })]).length === 1, "E-Mail der Karte zählt auch");
ok(lauf([lead({ selbstAngebotId: 50, emails: [] }), lead({ metaLeadId: L2, erstelltAm: vor(1, 5), anfrageId: 2 })], [vertrag({ pruefungAm: vor(1) })])[0]?.includes(L1),
  "eigene Prüfungsseite des Leads geht vor Person und E-Mail");
ok(lauf([lead({ firmaId: null })], [], [{ firmaId: null, anfrageId: 1, am: vor(1) }]).length === 1, "Gespräch ohne Karte: über die Anfrage");
ok(lauf([lead()], [], [{ firmaId: 12, anfrageId: null, am: vor(1) }, { firmaId: null, anfrageId: null, am: vor(1) }]).length === 0, "Gespräch einer anderen Karte: nichts");
ok(lauf([lead({ metaLeadId: "kein-lead" })], [vertrag({ pruefungAm: vor(1) })]).length === 0, "Kennung ohne Ziffern: nichts");

// ── 2. Namen und Riegel ────────────────────────────────────────────────────
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const andere = new Set<string>([...Object.values(META_EREIGNIS), ...Object.values(CRM_EREIGNIS)]);
ok(Object.values(S).every((n) => EREIGNIS_TEXT[n] && !andere.has(n)), "jede Global-Stufe hat einen deutschen Namen und einen eigenen für Meta");
const capiText = lies("server/lib/fiaon-meta-capi.ts"), laufText = lies("server/lib/fiaon-meta-global-stufen.ts");
ok(/anAus\(GLOBAL_SCHALTER, false, lauf\)/.test(capiText) && !/anAus\(GLOBAL_SCHALTER, true/.test(capiText), "Vorgabe des Global-Schalters ist AUS");
ok(!/\b(INSERT|UPDATE|DELETE|ALTER|CREATE)\b/.test(laufText), "der Lauf selbst schreibt nichts, er reiht nur über crmEreignis ein");
ok(/globalStufenEinreihen\(\)\.catch[\s\S]{0,200}capiLauf\(\)/.test(lies("server/routes.ts")), "der Takt meta_messung reiht erst ein, dann sendet er");
const ui = lies("client/src/components/admin/ChefLeadMotor.tsx");
ok(/messungSchalten\("global", !s\.messung\.global\)/.test(ui) && /gewuenscht === "global"/.test(lies("server/routes/fiaon-lead-motor.ts")), "bedienbar: Schalter im Chefbüro und Route dazu");

// ── 3. Mit Datenbank ───────────────────────────────────────────────────────
const DB = process.env.PRUEF_DB ?? "";
if (/@(127\.0\.0\.1|localhost)[:/]/.test(DB)) {
  const angekommen: any[] = []; let bruch = false;
  const meta = createServer((q, a) => {
    let t = ""; q.on("data", (d) => { t += d; }); q.on("end", () => {
      if (bruch) { a.statusCode = 500; a.end(JSON.stringify({ error: { message: "kaputt", code: 2 } })); return; }
      // Die Kennung kommt als nackte Ziffernfolge an. Zum Zerlegen kurz wieder Text, sonst verlöre JSON.parse die letzte Ziffer.
      const roh = new URLSearchParams(t).get("data") ?? "[]";
      angekommen.push(...(JSON.parse(roh.replace(/"lead_id":(\d+)/g, '"lead_id":"#$1"')) as any[]).map((e) => JSON.stringify(e).replace(/"#(\d+)"/g, "$1")));
      a.setHeader("content-type", "application/json"); a.end(JSON.stringify({ events_received: 1 }));
    });
  });
  await new Promise<void>((r) => meta.listen(0, "127.0.0.1", () => r()));
  process.env.META_GRAPH_URL = `http://127.0.0.1:${(meta.address() as any).port}`;
  const C = await import("../server/lib/fiaon-meta-capi");
  const G = await import("../server/lib/fiaon-meta-global-stufen");
  const schema = `pruef_e668_${process.pid}`;
  const sql = postgres(DB, { max: 1, onnotice: () => {}, connection: { search_path: schema } }) as any;
  try {
    await sql.unsafe(`CREATE SCHEMA ${schema};
      CREATE TABLE fiaon_settings (key varchar PRIMARY KEY, value text NOT NULL, updated_at timestamptz NOT NULL DEFAULT NOW());
      CREATE TABLE fiaon_meta_leads (meta_lead_id text PRIMARY KEY, erstellt_am timestamptz, weg text NOT NULL, global_anfrage_id int, gesehen_am timestamptz NOT NULL DEFAULT NOW());
      CREATE TABLE fiaon_anfragen (id int PRIMARY KEY, art varchar NOT NULL DEFAULT 'global', status varchar NOT NULL DEFAULT 'neu', email text, telefon text, person_id int, ist_test boolean NOT NULL DEFAULT false);
      CREATE TABLE fiaon_lead_weg (anfrage_id int PRIMARY KEY, firma_id int, abgemeldet_am timestamptz);
      CREATE TABLE fiaon_firmen_leads (id int PRIMARY KEY, person_id int, email text, telefon text);
      CREATE TABLE fiaon_lead_gespraech (termin_id int PRIMARY KEY, anfrage_id int, firma_id int);
      CREATE TABLE fiaon_termine (id int PRIMARY KEY, status varchar NOT NULL, erledigt_am timestamptz, updated_at timestamptz NOT NULL DEFAULT NOW());
      CREATE TABLE fiaon_firmen_log (id serial PRIMARY KEY, firma_id int NOT NULL, art text NOT NULL, ergebnis text, created_at timestamptz NOT NULL DEFAULT NOW());
      CREATE TABLE fiaon_global_angebote (id int PRIMARY KEY, person_id int, fassung varchar NOT NULL DEFAULT 'IA-KAPITAL-X-C', kunde jsonb NOT NULL, schalter jsonb, zurueckgezogen_am timestamptz, angenommen_am timestamptz, updated_at timestamptz NOT NULL DEFAULT NOW());
      CREATE TABLE fiaon_global_angebot_teile (id serial PRIMARY KEY, angebot_id int NOT NULL, bezahlt_am timestamptz, entfallen_am timestamptz);
      CREATE TABLE fiaon_global_auftraege (id serial PRIMARY KEY, angebot_id int, person_id int, email varchar, unterschrieben_am timestamptz, bezahlt_am timestamptz, storniert_am timestamptz, ist_test_am timestamptz);`);
    const h = (std: number) => new Date(Date.now() - std * 3_600_000);
    const werbesperre = async (m: string) => m === "nein@beispiel.example";
    const reihen = () => G.globalStufenEinreihen(sql, { werbesperre });
    const schlange = async () => ((await sql`SELECT name, meta_lead_id, status, ref, person_id, wert_cents, nutzlast FROM fiaon_meta_capi ORDER BY id`) as any[]);
    const neuerLead = async (id: number, meta: string, x: { std?: number; email?: string; weg?: string; status?: string; test?: boolean; firma?: number | null; ab?: boolean } = {}) => {
      const mail = x.email ?? `lead${id}@beispiel.example`, firma = x.firma === undefined ? id + 100 : x.firma;
      await sql`INSERT INTO fiaon_anfragen (id, email, telefon, status, ist_test) VALUES (${id}, ${mail}, '+49 151 0000000', ${x.status ?? "neu"}, ${x.test ?? false})`;
      await sql`INSERT INTO fiaon_meta_leads VALUES (${meta}, ${h(x.std ?? 20)}, ${x.weg ?? "meta_webhook"}, ${id}, ${h((x.std ?? 20) - 0.1)})`;
      if (firma) await sql`INSERT INTO fiaon_firmen_leads (id, email) VALUES (${firma}, ${mail}) ON CONFLICT DO NOTHING`;
      await sql`INSERT INTO fiaon_lead_weg VALUES (${id}, ${firma}, ${x.ab ? h(1) : null})`;
      return mail;
    };
    const angebot = async (id: number, email: string, x: { schalter?: unknown; text?: boolean; an?: Date | null; fassung?: string; zurueck?: boolean } = {}) => {
      const s = x.schalter ?? { pruefung: { eingereichtAm: h(5).toISOString(), bindungBis: "2099-01-01" } };
      await sql`INSERT INTO fiaon_global_angebote (id, kunde, schalter, angenommen_am, fassung, zurueckgezogen_am)
        VALUES (${id}, ${sql.json({ vorname: "Max", nachname: "Muster", email })}, ${x.text ? sql`to_jsonb(${JSON.stringify(s)}::text)` : sql.json(s)}, ${x.an ?? null}, ${x.fassung ?? "IA-KAPITAL-X-C"}, ${x.zurueck ? h(1) : null})`;
    };

    // Alles da, alles aus.
    const a = await neuerLead(1, L1); await angebot(1, a, { an: h(4) });
    await sql`INSERT INTO fiaon_global_angebot_teile (angebot_id, bezahlt_am) VALUES (1, ${h(3)}), (1, ${h(2)})`;
    await sql`INSERT INTO fiaon_termine VALUES (1, 'erledigt', ${h(6)}, NOW()), (2, 'geplant', NULL, NOW())`;
    await sql`INSERT INTO fiaon_lead_gespraech VALUES (1, 1, 101), (2, 1, 101)`;
    await sql`INSERT INTO fiaon_firmen_log (firma_id, art, ergebnis, created_at) VALUES (101, 'global', 'gespraech_gefuehrt', ${h(6)})`;
    ok((await reihen()).aus === true, "ohne Eintrag in den Einstellungen: aus, nichts eingereiht");
    ok((await C.crmEreignis(S.zahlung, { metaLeadId: L1 }, sql)) === "aus", "auch der direkte Weg ist zu");
    ok((await C.crmEreignis(CRM_EREIGNIS.antragFertig, { metaLeadId: "20000000000000011" }, sql)) === "eingereiht", "Privat-Leads laufen weiter wie bisher");
    await sql`DELETE FROM fiaon_meta_capi`;
    const z0 = await C.capiZahlen(sql); ok(z0.global === false && z0.crm === true && z0.globalAb === null, "Steuerpult zeigt Global: Aus");

    // Einschalten: der Stichtag schützt alle, die vorher kamen.
    await C.messungSchalten("global", true, sql);
    const ab1 = (await C.globalStufenAb(sql))!.getTime();
    ok(Math.abs(Date.now() - ab1) < 10_000 && (await reihen()).eingereiht === 0, "frisch eingeschaltet: Leads von vorher werden nicht gemeldet");
    await new Promise((r) => setTimeout(r, 15)); await C.messungSchalten("global", false, sql); await C.messungSchalten("global", true, sql);
    ok((await C.globalStufenAb(sql))!.getTime() === ab1, "aus und wieder an: der Stichtag bleibt");
    await C.messungSchalten("crm", false, sql); ok((await reihen()).aus === true, "Stufenmeldung aus: Global ruht auch"); await C.messungSchalten("crm", true, sql);

    // Stichtag für den Prüfstand zurückgesetzt: jetzt zählt der ganze Weg.
    await sql`UPDATE fiaon_settings SET value = ${h(40).toISOString()} WHERE key = ${C.GLOBAL_AB}`;
    ok((await reihen()).eingereiht === 5, "ein Lead mit Eingang, Gespräch, Prüfung, Vertrag, Zahlung: fünf Stufen");
    ok((await reihen()).eingereiht === 0, "der nächste Lauf legt nichts doppelt an");
    const r1 = await schlange();
    ok(r1.map((z) => z.name).join() === [S.eingang, S.gespraech, S.pruefung, S.vertrag, S.zahlung].join(), "in der Reihenfolge des Kundenwegs");
    ok(Math.abs(r1[4].nutzlast.event_time * 1000 - h(3).getTime()) < 5_000, "erste Zahlung: Zeit der ersten bezahlten Rechnung");
    ok(r1.every((z) => z.ref === null && z.person_id === null && z.wert_cents === null), "auch die Warteschlange trägt weder Person noch Betrag noch Auftragsnummer");
    ok(r1.every((z) => Object.keys(z.nutzlast).sort().join() === "action_source,custom_data,event_id,event_name,event_time,user_data"
      && JSON.stringify(z.nutzlast.user_data) === JSON.stringify({ lead_id: L1 })
      && JSON.stringify(Object.keys(z.nutzlast.custom_data).sort()) === JSON.stringify(["event_source", "lead_event_source"])), "Nutzlast: nur Lead-Kennung, Stufe, Zeit, Herkunft");

    // Wer nie gemeldet wird.
    const nurEingang = new Set(["zurückgezogenes Angebot", "Kooperation", "Testauftrag", "stornierter Auftrag", "offenes Angebot ohne Einreichung"]);
    const nie: [string, () => Promise<void>][] = [
      ["Testanfrage", async () => angebot(10, await neuerLead(10, "30000000000000010", { test: true }))],
      ["Test-Lead von Meta", async () => angebot(11, await neuerLead(11, "30000000000000011", { weg: "meta_test" }))],
      ["als privat aussortiert", async () => angebot(12, await neuerLead(12, "30000000000000012", { status: "privat" }))],
      ["abgemeldet", async () => angebot(13, await neuerLead(13, "30000000000000013", { ab: true }))],
      ["zurückgezogenes Angebot", async () => angebot(14, await neuerLead(14, "30000000000000014"), { zurueck: true })],
      ["Kooperation", async () => angebot(15, await neuerLead(15, "30000000000000015"), { fassung: "IA-KOOP-1", an: h(1) })],
      ["Testauftrag", async () => { await angebot(16, await neuerLead(16, "30000000000000016"), { an: h(1) }); await sql`INSERT INTO fiaon_global_auftraege (angebot_id, ist_test_am) VALUES (16, NOW())`; }],
      ["stornierter Auftrag", async () => { await angebot(17, await neuerLead(17, "30000000000000017"), { an: h(1) }); await sql`INSERT INTO fiaon_global_auftraege (angebot_id, storniert_am) VALUES (17, NOW())`; }],
      ["Werbesperre an der Adresse", async () => angebot(18, await neuerLead(18, "30000000000000018", { email: "nein@beispiel.example" }))],
      ["Kontakt-Sperre", async () => {
        const m = await neuerLead(19, "30000000000000019"); await angebot(19, m);
        await sql`INSERT INTO fiaon_kontakt_sperren (email_norm, grund_art, grund_text, quelle, gesetzt_von_name) VALUES (${m}, 'sonstiges', 'Prüfstand: Widerspruch', 'chef', 'Prüfstand')`;
      }],
      ["offenes Angebot ohne Einreichung", async () => angebot(20, await neuerLead(20, "30000000000000020"), { schalter: {} })],
      ["Angebot ohne passenden Lead", async () => angebot(21, "niemand@beispiel.example", { an: h(1) })],
    ];
    for (const [name, bauen] of nie) { await bauen(); const e = await reihen(), soll = nurEingang.has(name) ? 1 : 0;
      ok(e.eingereiht === soll && (!soll || (await schlange()).at(-1).name === S.eingang), `${name}: ${soll ? "nur der Eingang" : "nichts"} gemeldet (${e.eingereiht})`); }

    // Andere Wege zum selben Ziel.
    await angebot(30, await neuerLead(30, "30000000000000030"), { schalter: { pruefAnfrage: { am: h(2).toISOString() } }, text: true });
    ok((await reihen()).eingereiht === 2, "Prüfung vor dem Auftrag, Schalterfeld als JSON-Text verpackt: Eingang und Prüfung gemeldet");
    const w = await neuerLead(31, "30000000000000031", { firma: null });
    await sql`INSERT INTO fiaon_global_auftraege (email, unterschrieben_am, bezahlt_am) VALUES (${w.toUpperCase()}, ${h(3)}, ${h(1)})`;
    ok((await reihen()).eingereiht === 3, "Auftrag direkt von der Website: Eingang, Vertrag und Zahlung gemeldet");
    await sql`ALTER TABLE fiaon_lead_weg ADD COLUMN selbst_angebot_id int`;
    await neuerLead(32, "30000000000000032", { email: "" }); await sql`UPDATE fiaon_lead_weg SET selbst_angebot_id = 32 WHERE anfrage_id = 32`; await angebot(32, "ganz.anders@beispiel.example");
    ok((await reihen()).eingereiht === 2, "eigene Prüfungsseite des Leads: Eingang, und Prüfung über den gespeicherten Verweis");
    let geworfen = false; await angebot(33, await neuerLead(33, "30000000000000033"));
    await G.globalStufenEinreihen(sql, { werbesperre: async () => { throw new Error("nicht lesbar"); } }).catch(() => { geworfen = true; });
    ok(geworfen && !(await schlange()).some((z) => z.meta_lead_id === "30000000000000033"), "Werbesperre nicht lesbar: nichts gemeldet"); await reihen();

    // Senden — und aus heißt sofort aus.
    await C.crmEreignis(CRM_EREIGNIS.zahlung, { metaLeadId: "20000000000000011" }, sql);
    await C.messungSchalten("global", false, sql); await C.capiLauf(50, sql);
    ok(angekommen.length === 1 && angekommen[0].includes(CRM_EREIGNIS.zahlung), `ausgeschaltet: wartende Global-Stufen bleiben liegen, Privat geht raus (${angekommen.length})`);
    await C.messungSchalten("global", true, sql); bruch = true; await C.capiLauf(50, sql); bruch = false;
    ok((await schlange()).filter((z) => z.status === "fehler").length === 19, "Meta gestört: alles bleibt für den nächsten Lauf stehen");
    await C.capiLauf(50, sql);
    ok(angekommen.length === 20 && angekommen.slice(1).every((t) => /"event_name":"global_/.test(t)), `wieder an: 19 Global-Stufen kommen an (zehn Eingänge, neun weitere) (${angekommen.length - 1})`);
    ok(angekommen.some((t) => t.includes(`"lead_id":${L1}`)) && !angekommen.some((t) => /@|beispiel|Muster|\+49|value/.test(t)), "bei Meta: exakte Lead-Kennung, keine Mail, kein Name, kein Telefon, kein Betrag");
    await C.capiLauf(50, sql); ok(angekommen.length === 20, "nichts geht zweimal raus");
  } finally {
    await sql.unsafe(`DROP SCHEMA IF EXISTS ${schema} CASCADE`).catch(() => {}); await sql.end(); meta.close();
  }
} else console.log("Hinweis: ohne PRUEF_DB (127.0.0.1) nur die Regeln.");
console.log(`E-668 Global-Stufen: ${gut} bestanden, ${schlecht} fehlen`); process.exit(schlecht ? 1 : 0);
