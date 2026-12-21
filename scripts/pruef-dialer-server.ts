// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 (21.12.2026), TEIL TELEFON-SERVER — der Anruf zu einer Lead-Karte und die Reparaturen darunter
//
//   A  REIN (immer, ohne Datenbank, ohne Netz): dieselbe Nummer trotz anderer Schreibweise, nur Twilio-Adressen, der Protokolltext
//      ohne Rahmen, die Einteilung der Vertriebsliste bei einem Gespräch ohne Ergebnis; Quelltext-Wände (jeder Leser des
//      Firmenverlaufs, Optionen ohne Wirkung für die Mitarbeiter).
//   B  LOKALE DATENBANK — eine WEGWERF-KOPIE (DATABASE_URL auf 127.0.0.1:54329/fiaon_pruefstand…):
//      B1 Migration 145 (Altzeile wird umgeschrieben, zweimal gefahrlos)
//      B2 POST /telefon/ausweis mit Lead-Karte: die Karte gewinnt gegen eine fremde Person mit derselben Nummer, ref nur beim
//         Global-Mandat, falsche Nummer 400, Kontakt-Sperre 403, nationale Nummer nur mit bekanntem Land, Angebot ohne Karte —
//         und ohne Karte alles wie bisher
//      B3 früh aufgelegt → „abgebrochen“, und Twilio wählt nicht mehr
//      B4 Aufnahme: fremde Adresse abgewiesen, Zugangsdaten nur an api.twilio.com, Sprache der Abschrift, Protokoll als eigene Art mit
//         der Zeit des Gesprächs, Aufgaben (Inhaber → sein Brett, Mitarbeiter wie bisher, Anrufseite → keine)
//      B5 alle Leser: Zählung, letztes Ergebnis, Stand-Leiste, Kopf der Akte, Vertriebsliste, Nachfass-Stopp, Chefbüro-Lage
//      B6 firmaAnrufSpeichern: ohne Optionen wie bisher; mit Optionen Pflicht-Notiz, WhatsApp, Besitz; der Rückruf eines anderen bleibt
//      B7 Rückruf-Erinnerung an die Person, der er gehört
//
//   bash …/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-dialer-server.ts                                                   (nur A)
//   createdb -T fiaon_pruefstand fiaon_pruefstand_e611 …; dann
//   bash …/pruef-mit-sperre.sh <arbeitskopie> DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e611?sslmode=require' \
//     scripts/pruef-dialer-server.ts                                                                                (A + B), danach dropdb.
//
// Ruft niemanden an und verschickt nichts: Twilio und die KI sind Attrappen, jede andere Adresse im Netz bricht den Lauf ab. Repo
// öffentlich: nur erfundene Menschen, Nummern und Firmen.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "postgresql://pruef@127.0.0.1:9/keine";
const LOKAL_DB = /@(127\.0\.0\.1|localhost):54329\/fiaon_pruefstand[A-Za-z0-9_]*(\?|$)/.test(String(process.env.DATABASE_URL));
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "WHATSAPP_TOKEN", "DATABASE_URL_EXTERN", "GMAIL_SERVICE_ACCOUNT_JSON"]) {
  if (process.env[k]) { console.error(`ABBRUCH: ${k} ist gesetzt — dieser Prüfstand läuft nur ohne Schlüssel und nur gegen eine lokale Datenbank.`); process.exit(3); }
}
if (String(process.env.CRONS ?? "").toLowerCase() !== "aus") { console.error("ABBRUCH: bitte mit CRONS=aus starten."); process.exit(3); }

let geprueft = 0, fehler = 0;
const ok = (b: unknown, t: string, hinweis: unknown = "") => {
  geprueft++;
  if (!b) { fehler++; console.log(`  ✗ ${t}${hinweis !== "" ? `  → ${typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis)}` : ""}`); }
};
const gleich = (ist: unknown, soll: unknown, t: string) => ok(ist === soll, t, `ist: ${JSON.stringify(ist)}, soll: ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 78 - t.length))}`);
const lies = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ── Das Netz: Twilio und die KI sind Attrappen, alles andere ist verboten ────
const NETZ: { url: string; auth: string; form: Record<string, string> }[] = [];
const FREMD: string[] = [];
const ABSCHRIFT = `Guten Tag, hier spricht die Prüfperson. ${"Wir haben über die Gesellschaft in den Vereinigten Staaten gesprochen. ".repeat(6)}`;
const echtFetch = globalThis.fetch;
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const url = String(typeof eingabe === "string" ? eingabe : eingabe instanceof URL ? eingabe.href : eingabe?.url ?? eingabe);
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url)) return echtFetch(eingabe, init);
  const kopf = init?.headers ?? {};
  const form: Record<string, string> = {};
  if (init?.body instanceof FormData) init.body.forEach((v: any, k: string) => { form[k] = typeof v === "string" ? v : "(Datei)"; });
  NETZ.push({ url, auth: String(kopf.Authorization ?? kopf.authorization ?? ""), form });
  const json = (x: unknown) => new Response(JSON.stringify(x), { status: 200, headers: { "Content-Type": "application/json" } });
  if (url.startsWith("https://api.twilio.com/")) return new Response(new Uint8Array([1, 2, 3, 4]), { status: 200, headers: { "Content-Type": "audio/mpeg" } });
  if (url.endsWith("/audio/transcriptions")) return json({ text: ABSCHRIFT });
  if (url.endsWith("/chat/completions")) {
    return json({
      choices: [{ message: { content: JSON.stringify({ worum: "Es ging um die US-Gesellschaft.", punkte: ["Er startet im Januar"], zusagen: [], naechster_schritt: "Unterlagen schicken", aufgaben: [{ titel: "Unterlagen zur Gesellschaft schicken", faellig: "" }] }) } }],
      usage: { prompt_tokens: 10, completion_tokens: 10 },
    });
  }
  FREMD.push(url);
  throw new Error(`Prüfstand: ${url.slice(0, 80)} ist nicht erlaubt`);
}) as typeof fetch;

// ═══════════════════════════════════════════════════════════════════════════
// A — REIN
// ═══════════════════════════════════════════════════════════════════════════
const { gleicheNummer } = await import("../server/routes/fiaon-telefonie");
const T0 = await import("../server/lib/fiaon-transkript");
const GL = await import("../shared/fiaon-global-lead");
const GS = await import("../shared/fiaon-global-start");

abschnitt("A1 Dieselbe Nummer trotz anderer Schreibweise");
ok(gleicheNummer("+491701234567", "0170 1234567"), "international gegen national");
ok(gleicheNummer("+491701234567", "+49 (0)170 / 1234567") && gleicheNummer("00491701234567", "+49170 1234567"), "Klammer-Null und 00");
ok(gleicheNummer("+49301234", "030 1234") && gleicheNummer("030 1234", "+49301234"), "kurze Ortsnummer in beide Richtungen");
ok(!gleicheNummer("+491701234567", "+491701234568") && !gleicheNummer("+49170", "0170") && !gleicheNummer("", "") && !gleicheNummer(null, "+491701234567"), "andere, zu kurze und leere Nummern sind nie gleich");

abschnitt("A2 Zugangsdaten nur an Twilio");
ok(T0.istTwilioAufnahme("https://api.twilio.com/2010-04-01/Accounts/AC1/Recordings/RE1.mp3"), "die echte Adresse");
for (const boese of ["http://api.twilio.com/x", "https://api.twilio.com.boese.example/x", "https://api.twilio.com@boese.example/x", "https://boese.example/api.twilio.com", "https://nutzer:wort@api.twilio.com/x", "https://api.twilio.com:8443/x", "file:///etc/passwd", "", null, "kein Link"]) {
  ok(!T0.istTwilioAufnahme(boese), `abgewiesen: ${String(boese)}`);
}

abschnitt("A3 Das Protokoll ohne Rahmen");
{
  const roh = "Telefonat — automatisch protokolliert:\nEs ging um die Firma (GmbH).\n\nWichtige Punkte:\n• Start im Januar\n\n(Anruf #77 · 21.12.2026, 10:15 · ausgehend · 4:05 Min.)";
  gleich(GL.protokollOhneRahmen(roh), "Es ging um die Firma (GmbH).\n\nWichtige Punkte:\n• Start im Januar", "Kopfzeile und Anruf-Marke weg, der Text bleibt (auch Klammern darin)");
  gleich(GL.protokollOhneRahmen(null), "", "leer bleibt leer");
}

abschnitt("A4 Vertriebsliste: Gespräch ohne eingetragenes Ergebnis");
{
  const lage = (x: Partial<Parameters<typeof GS.leadEinordnen>[0]>) => ({
    firmaId: 1, status: "wiedervorlage", anrufe: 0, erreicht: false, letzterAnruf: null, wiedervorlage: null, rueckrufUm: null, nachricht: null, reaktionAm: null,
    termin: null, hatAngebot: false, hatAuftrag: false, wunsch: null, abgesagt: false, selbst: false, eingangAm: "2026-12-20T09:00:00Z", ...x,
  }) as Parameters<typeof GS.leadEinordnen>[0];
  const jetzt = new Date("2026-12-21T12:00:00Z");
  gleich(GS.leadEinordnen(lage({}), jetzt, "2026-12-21").block, "neu", "nie angerufen bleibt „neu“");
  const p = GS.leadEinordnen(lage({ anrufe: 1, letzterAnruf: { ergebnis: "protokoll", am: "2026-12-21T09:00:00Z" } }), jetzt, "2026-12-21");
  ok(p.block === "nachfassen" && /Gespräch protokolliert/.test(p.grund) && !/_|protokoll\b(?!iert)/.test(p.grund), "ein protokolliertes Gespräch ist nicht „noch nie angerufen“ und zeigt kein rohes Wort", p.grund);
  const r = GS.leadEinordnen(lage({ anrufe: 1, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-20T09:00:00Z" }, rueckrufUm: "2026-12-21T13:00:00Z", rueckrufVon: "Prüfchef" }), jetzt, "2026-12-21");
  ok(r.block === "rueckruf" && /Prüfchef ruft selbst an\.$/.test(r.grund), "der Rückruf eines anderen sagt, wer anruft", r.grund);
  const o = GS.leadEinordnen(lage({ anrufe: 1, letzterAnruf: { ergebnis: "erreicht_interesse", am: "2026-12-20T09:00:00Z" }, rueckrufUm: "2026-12-21T13:00:00Z" }), jetzt, "2026-12-21");
  gleich(o.grund, "Rückruf vereinbart: heute 14:00 Uhr.", "ohne Eintrag steht der Satz wie bisher");
}

abschnitt("A5 Quelltext-Wände");
{
  const transkript = lies("server/lib/fiaon-transkript.ts");
  const telefon = lies("server/routes/fiaon-telefonie.ts");
  const firmen = lies("server/routes/fiaon-firmen.ts");
  ok(!/'anruf',\s*'protokoll'/.test(transkript), "das Protokoll wird nirgends mehr als Anruf geschrieben");
  ok(/if \(!istTwilioAufnahme\(quelle\)\)[\s\S]{0,160}return[\s\S]{0,2200}Authorization = `Basic/.test(transkript), "die Prüfung steht VOR den Zugangsdaten");
  ok(/firmenAnrufAuswerten\(callId\)/.test(transkript) && /if \(!liegt\) dialerAnstossen/.test(transkript), "jeder entschiedene Anruf stößt die Anrufseite an, ein liegender nicht");
  ok(/dialerAnrufAnlegen\(\{/.test(telefon) && /Promise\.race\(\[anlegen/.test(telefon), "die Zeile der Anrufseite entsteht vor dem Wählen und hält es nie auf");
  ok(/firmaAnrufSpeichern\(Number\(req\.params\.id\), req\.body \?\? \{\}, \{ id: req\.agent!\.id, name: req\.agent!\.name \}\)/.test(firmen), "der Raum Firmen ruft ohne Optionen — für die Mitarbeiter ändert sich nichts");
  ok(/angebotKontaktSpeichern\(Number\(req\.params\.id\), \{[^}]*\}, \{[^}]*\}\)/.test(lies("server/routes/fiaon-global-bereich.ts")), "ebenso die Seite „Offene Angebote“");
  ok(/v\.art === "protokoll" \? "Gesprächsprotokoll"/.test(lies("client/src/pages/agent/firmen.tsx")), "die Office-Karte zeigt das Wort „Gesprächsprotokoll“");
  // Wer neue Leser des Firmenverlaufs baut und „die letzte Zeile egal welcher Art“ nimmt, soll an das Protokoll denken.
  const sql145 = lies("db/migrations/145_global_dialer.sql");
  ok(!/`/.test(sql145) && /IF to_regclass\('fiaon_firmen_leads'\)/.test(sql145) && !/\b(DROP|TRUNCATE)\b/i.test(sql145), "Migration 145: ohne Backticks, läuft auf einer frischen Datenbank, löscht nichts");
}

// ═══════════════════════════════════════════════════════════════════════════
// B — LOKALE WEGWERF-DATENBANK
// ═══════════════════════════════════════════════════════════════════════════
if (LOKAL_DB) {
  // Erfundene Zugangsdaten: Das Telefon hält sich für eingerichtet, erreicht aber nur die Attrappen oben.
  Object.assign(process.env, {
    TWILIO_ACCOUNT_SID: "AC" + "0".repeat(32), TWILIO_AUTH_TOKEN: "pruefstand-geheim", TWILIO_API_KEY_SID: "SK" + "0".repeat(32),
    TWILIO_API_KEY_SECRET: "pruefstand-schluessel", TWILIO_TWIML_APP_SID: "AP" + "0".repeat(32), TWILIO_CALLER_ID: "+4989000000",
    OPENAI_API_KEY: "pruefstand-ki", KI_ANBIETER: "openai", NODE_ENV: "test",
  });
  const { sqlPool: sql } = await import("../server/lib/db-pool");
  const einspielen = async (datei: string) => { await sql.unsafe(lies(`db/migrations/${datei}`)); };
  const L = randomBytes(3).toString("hex");
  const N = parseInt(L, 16) % 100000;
  const nummer = (n: number) => `+49152${String(N).padStart(5, "0")}${String(n).padStart(3, "0")}`;
  const mail = (n: number) => `gd-${L}-${n}@gd-${L}.example`;

  abschnitt("B1 Migration 145");
  for (const f of ["139_kontakt_sperre.sql", "141_telefon_hotline_qualitaet.sql", "142_telefon_hotline_warteschleife.sql", "143_anruf_firma.sql", "144_anruf_weiterleitung.sql"]) await einspielen(f);
  const F = await import("../server/routes/fiaon-firmen");
  await F.firmaAnrufSpeichern(0, { ergebnis: "mailbox" }, { id: 0, name: "Prüfstand" }).catch(() => null); // legt die Firmen-Tabellen an
  const [alt] = (await sql`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz) VALUES (999999, 1, 'Alt', 'anruf', 'protokoll', 'Altzeile') RETURNING id`) as any[];
  await einspielen("145_global_dialer.sql");
  await einspielen("145_global_dialer.sql");
  const [altNeu] = (await sql`SELECT art, ergebnis FROM fiaon_firmen_log WHERE id = ${alt.id}`) as any[];
  ok(altNeu.art === "protokoll" && altNeu.ergebnis === null, "die alte Schreibweise wird umgeschrieben, zweimal gefahrlos", altNeu);
  const spalten = (await sql`SELECT column_name AS n FROM information_schema.columns WHERE table_name = 'fiaon_dialer_anruf'`) as any[];
  ok(["call_id", "firma_id", "angebot_id", "agent_id", "gruppe", "ergebnis", "ergebnis_von", "ergebnis_am", "ki_status", "ki_versuche", "ki_naechster_am", "ki_grund", "ki", "ki_am", "erledigt", "uebernommen_am", "log_id"].every((s) => spalten.some((z) => z.n === s)), "fiaon_dialer_anruf hat alle Spalten des Bauplans", spalten.map((z) => z.n).join(","));

  // Die Lead-Tabellen wie in echt (jede legt ihr Modul selbst an).
  const TK = await import("../server/lib/fiaon-lead-takt");
  await TK.leadTaktBereit();
  await (await import("../server/lib/fiaon-meta-leads")).metaTabellen();

  // ── Menschen ──────────────────────────────────────────────────────────────
  const agent = async (name: string, rolle: string, x: { test?: boolean; stufe?: string | null; mail?: string } = {}) => Number(((await sql`
    INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, pruefkonto, rolle, admin_stufe, session_epoch)
    VALUES (${name}, ${name.split(" ")[0]}, ${x.mail ?? `${name.replace(/\W/g, "").toLowerCase()}-${L}@example.com`}, TRUE, ${!!x.test}, ${!!x.test}, ${rolle}, ${x.stufe ?? null}, 1) RETURNING id`) as any[])[0].id);
  // Der Inhaber wie in echt: Testkonto UND Prüfkonto, Stufe „inhaber“.
  const CHEF = await agent("Prüfchef Eins", "vertriebsleiter", { test: true, stufe: "inhaber" });
  const VERTRIEB = await agent("Vera Vertrieb", "vertriebsleiter", { stufe: "geschaeftsfuehrung" });
  const AGENT = await agent("Anton Anruf", "agent");
  const setze = (k: string, v: string) => sql`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${k}, ${v}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  await setze("gruender_termin_agent_id", String(CHEF));
  await setze("global_zustaendig_agent_id", String(VERTRIEB));
  await setze("global_lead_meldung_an", `team-${L}@fiaon.com`);
  await sql`DELETE FROM fiaon_settings WHERE key IN ('ki_pause', 'telefon_freiliste')`;
  const Z = await import("../server/lib/fiaon-vertrieb-zusage");
  const { TELEFON_ZUSAGE_VERSION } = await import("../server/lib/fiaon-telefon-zusage");
  await Z.zusageStand(CHEF, "telefon", TELEFON_ZUSAGE_VERSION);
  for (const id of [CHEF, VERTRIEB, AGENT]) await sql`INSERT INTO fiaon_vertrieb_zusagen (agent_id, bereich, version, text_hash, name_getippt) VALUES (${id}, 'telefon', ${TELEFON_ZUSAGE_VERSION}, 'pruefstand', 'Prüfstand')`;

  const person = async (n: number, name: string, x: { tel?: string | null; land?: string | null } = {}) => Number(((await sql`
    INSERT INTO fiaon_persons (person_ref, first_name, last_name, primary_email, primary_phone, phone_key9, country)
    VALUES (${`GD-${L}-${n}`}, ${name}, ${`Prüf${L}`}, ${mail(n)}, ${x.tel ?? null}, ${x.tel ? x.tel.replace(/\D/g, "").slice(-9) : null}, ${x.land ?? null}) RETURNING id`) as any[])[0].id);
  const karte = async (n: number, x: { tel?: string | null; person?: number | null; ort?: string | null; status?: string; zustaendig?: number | null } = {}) => Number(((await sql`
    INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, telefon, email, ort, quelle, status, zustaendig_agent_id, wiedervorlage, person_id, global_am)
    VALUES (${`Beispiel ${L} ${n} GmbH`}, ${`Lead Nummer${n}`}, ${x.tel === undefined ? nummer(n) : x.tel}, ${mail(n)}, ${x.ort ?? null}, 'global', ${x.status ?? "wiedervorlage"},
            ${x.zustaendig === undefined ? VERTRIEB : x.zustaendig}, (NOW() AT TIME ZONE 'Europe/Berlin')::date, ${x.person ?? null}, NOW()) RETURNING id`) as any[])[0].id);
  const bestellung = async (ref: string, personId: number, tel: string) => { await sql`INSERT INTO fiaon_applications (ref, person_id, phone, payment_reference) VALUES (${ref}, ${personId}, ${tel}, ${ref})`; };
  const akteZeilen = async (id: number) => (await sql`SELECT * FROM fiaon_firmen_log WHERE firma_id = ${id} ORDER BY id`) as any[];
  const karteLesen = async (id: number) => ((await sql`SELECT *, wiedervorlage::text AS wv, to_char(rueckruf_um AT TIME ZONE 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') AS rum FROM fiaon_firmen_leads WHERE id = ${id}`) as any[])[0];
  const anrufLesen = async (id: number) => ((await sql`SELECT * FROM fiaon_calls WHERE id = ${id}`) as any[])[0];
  const dialerZeile = async (id: number) => ((await sql`SELECT * FROM fiaon_dialer_anruf WHERE call_id = ${id}`) as any[])[0] ?? null;

  // ── Der Server: die echten Routen, mit der echten Anmeldung ───────────────
  const express = (await import("express")).default;
  const cookieParser = (await import("cookie-parser")).default;
  const { signAgentToken, AGENT_COOKIE_NAME } = await import("../server/routes/fiaon-agent");
  const app = express();
  app.use(express.urlencoded({ extended: false })); app.use(express.json()); app.use(cookieParser());
  app.use("/api/fiaon", (await import("../server/routes/fiaon-telefonie")).default);
  app.use("/api/fiaon", F.default);
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", () => r()));
  const basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/fiaon`;
  process.env.APP_BASE_URL = basis.replace("/api/fiaon", "");
  const ruf = async (wer: number, pfad: string, body: unknown = {}, methode = "POST"): Promise<{ status: number; j: any }> => {
    const r = await fetch(`${basis}${pfad}`, { method: methode, headers: { "Content-Type": "application/json", Cookie: `${AGENT_COOKIE_NAME}=${signAgentToken(wer, 1)}` }, ...(methode === "GET" ? {} : { body: JSON.stringify(body) }) });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const twilio = async (pfad: string, body: Record<string, string>): Promise<{ status: number; text: string }> => {
    const r = await fetch(`${basis}${pfad}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body).toString() });
    return { status: r.status, text: await r.text() };
  };
  const D = { quelle: "global-dialer" };

  abschnitt("B2 Der Ausweis zu einer Lead-Karte");
  // 1: Lead ohne Person — aber die Nummer gehört einem Privatkunden mit Bestellung.
  const pPrivat = await person(101, "Paula", { tel: nummer(1), land: "DE" });
  await bestellung(`FIAON-GD${L}A`, pPrivat, nummer(1));
  const k1 = await karte(1);
  const a1 = await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(1), firmaId: k1, ...D });
  const c1 = await anrufLesen(Number(a1.j?.callId));
  ok(a1.status === 200 && c1?.firma_id === k1 && c1.person_id === null && c1.ref === null, "Lead ohne Person: der Anruf hängt an der Karte, NIE an der fremden Person mit derselben Nummer", { status: a1.status, j: a1.j, c1 });
  ok(a1.j?.anruftFirma?.id === k1 && a1.j.anruftPerson === null && a1.j.zuordnungPflicht === false && a1.j.anzeige === "Du rufst Lead Nummer1 an.", "die Antwort nennt die Karte und verlangt keine Zuordnung", a1.j);
  const d1 = await dialerZeile(Number(a1.j?.callId));
  ok(d1 && d1.firma_id === k1 && d1.agent_id === CHEF && d1.ki_status === "wartet", "die Zeile der Anrufseite entsteht mit", d1);
  gleich(c1?.zuordnung_herkunft, "karte", "vermerkt: die Karte hat entschieden");
  ok(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_person_aliases WHERE person_id = ${pPrivat}`) as any[])[0].n === 0, "der fremden Person wird nichts angehängt");

  // 2: Lead mit Person ohne jede Akte · 3: mit Privatbestellung · 4: mit Global-Mandat
  const p2 = await person(2, "Ole"), p3 = await person(3, "Ida"), p4 = await person(4, "Uwe");
  await bestellung(`FIAON-GD${L}B`, p3, nummer(3));
  await sql`INSERT INTO fiaon_global_auftraege (ref, person_id, status, paket_key, land, firma, ansprechpartner, bestaetigungen, vertrag_version)
    VALUES (${`FIAON-GD${L}M`}, ${p4}, 'gestartet', 'pruefstand', 'DE', '{}'::jsonb, '{}'::jsonb, '{}'::jsonb, 'pruefstand')`;
  const k2 = await karte(2, { person: p2 }), k3 = await karte(3, { person: p3 }), k4 = await karte(4, { person: p4 });
  const [a2, a3, a4] = [await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(2), firmaId: k2, ...D }), await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(3), firmaId: k3, ...D }), await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(4), firmaId: k4, ...D })];
  const [c2, c3, c4] = [await anrufLesen(Number(a2.j?.callId)), await anrufLesen(Number(a3.j?.callId)), await anrufLesen(Number(a4.j?.callId))];
  ok(c2?.firma_id === k2 && c2.person_id === p2 && c2.ref === null, "Person ohne Akte: Karte UND Person stehen am Anruf (vorher in keinem Verlauf)", c2);
  ok(c3?.firma_id === k3 && c3.person_id === p3 && c3.ref === null, "Person mit Privatbestellung: das Global-Gespräch geht NICHT in die Privatakte", c3);
  ok(c4?.firma_id === k4 && c4.person_id === p4 && c4.ref === `FIAON-GD${L}M`, "Person mit Global-Mandat: das Mandat ist die Akte", c4);
  ok(a4.j?.anruftPerson?.id === p4 && /^Du rufst Lead Nummer4 an\.$/.test(a4.j?.anzeige), "Antwort mit Person und Name der Karte", a4.j);

  // Wände
  const vorher = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_calls`) as any[])[0].n);
  const falsch = await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(2), firmaId: k1, ...D });
  ok(falsch.status === 400 && /steht nicht bei Lead Nummer1/.test(falsch.j?.error), "Nummer einer anderen Karte → 400 mit klarem Satz", falsch);
  gleich((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(1), firmaId: 99999999, ...D })).status, 404, "unbekannter Lead → 404");
  const kLeer = await karte(5, { tel: null });
  ok(/keine Telefonnummer/.test((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(5), firmaId: kLeer, ...D })).j?.error ?? ""), "Karte ohne Nummer sagt es");
  const kSperre = await karte(6);
  const KS = await import("../server/lib/fiaon-kontakt-sperre");
  await KS.kontaktSperreBereit();
  await sql`INSERT INTO fiaon_kontakt_sperren (telefon_norm, grund_art, grund_text, quelle, gesetzt_von_name) VALUES (${nummer(6).slice(-9)}, 'will_keinen_kontakt', 'Prüfstand: möchte keinen Kontakt mehr', 'chef', 'Vera Vertrieb')`;
  const gesperrt = await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(6), firmaId: kSperre, ...D });
  ok(gesperrt.status === 403 && /^Nicht mehr kontaktieren: /.test(gesperrt.j?.error), "Kontakt-Sperre → 403", gesperrt);
  gleich(Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_calls`) as any[])[0].n), vorher, "kein abgelehnter Versuch hinterlässt eine Anruf-Zeile");

  // Nationale Nummern
  const national = `0152 ${String(N).padStart(5, "0")}007`;
  const kNat = await karte(7, { tel: national, ort: "DE" });
  const nat = await ruf(CHEF, "/telefon/ausweis", { nummer: national, firmaId: kNat, ...D });
  gleich(nat.j?.nummer, nummer(7), "national geschrieben, Land steht an der Karte → wählbar");
  const kOhne = await karte(8, { tel: `0152 ${String(N).padStart(5, "0")}008` });
  const ohne = await ruf(CHEF, "/telefon/ausweis", { nummer: `0152 ${String(N).padStart(5, "0")}008`, firmaId: kOhne, ...D });
  ok(ohne.status === 400 && /Ländervorwahl/.test(ohne.j?.error), "ohne Land wird nicht geraten", ohne);
  gleich((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(8), firmaId: kOhne, ...D })).j?.nummer, nummer(8), "schickt die Seite die Nummer mit Vorwahl, geht sie");
  const kNull = await karte(9, { tel: `0049 (0)152 ${String(N).padStart(5, "0")}009` });
  gleich((await ruf(CHEF, "/telefon/ausweis", { nummer: `0049 (0)152 ${String(N).padStart(5, "0")}009`, firmaId: kNull, ...D })).j?.nummer, nummer(9), "0049 und (0) werden bereinigt");

  // Angebot ohne Karte
  const pA = await person(10, "Arne");
  const [ang] = (await sql`INSERT INTO fiaon_global_angebote (angebot_ref, person_id, fassung, kunde, parameter, buergin, status, gueltig_bis, erstellt_von)
    VALUES (${`GD-${L}`}, ${pA}, 'IA-KAPITAL-PRUEF', ${sql.json({ vorname: "Arne", nachname: "Angebot", firma: `Angebot ${L} UG`, email: mail(10), telefon: nummer(10) } as any)}, '{}'::jsonb, '{}'::jsonb, 'offen', CURRENT_DATE + 7, 'Prüfstand') RETURNING id`) as any[];
  const aA = await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(10), angebotId: Number(ang.id), ...D });
  const cA = await anrufLesen(Number(aA.j?.callId));
  const dA = await dialerZeile(Number(aA.j?.callId));
  ok(aA.status === 200 && cA?.person_id === pA && cA.firma_id === null && dA?.angebot_id === Number(ang.id) && dA.firma_id === null && aA.j.anruftFirma === null, "Angebot ohne Karte: Person des Angebots, Zeile mit angebot_id", { a: aA.j, cA, dA });
  gleich((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(1), angebotId: Number(ang.id), ...D })).status, 400, "… nur mit der Nummer aus dem Angebot");

  // Ohne Karte: wie bisher
  const w1 = await ruf(VERTRIEB, "/telefon/ausweis", { nummer: nummer(3) });
  const cw1 = await anrufLesen(Number(w1.j?.callId));
  ok(cw1?.person_id === p3 && cw1.ref === `FIAON-GD${L}B` && cw1.firma_id === null && cw1.zuordnung_herkunft === "gewaehlt" && w1.j.zuordnungPflicht === false && (await dialerZeile(Number(w1.j?.callId))) === null, "ohne Karte folgt der Anruf weiter der Nummer (Person mit Bestellung, keine Firma, keine Anrufseite)", { j: w1.j, cw1 });
  const w2 = await ruf(VERTRIEB, "/telefon/ausweis", { nummer: nummer(2) });
  const cw2 = await anrufLesen(Number(w2.j?.callId));
  ok(cw2?.person_id === p2 && cw2.ref === null && cw2.firma_id === k2 && w2.j.anruftFirma?.id === k2, "Person ohne Akte: jetzt steht auch die Karte am Anruf", { j: w2.j, cw2 });
  const w3 = await ruf(VERTRIEB, "/telefon/ausweis", { nummer: nummer(777) });
  ok(w3.status === 200 && w3.j.zuordnungPflicht === true && w3.j.anruftPerson === null && w3.j.anruftFirma === null, "unbekannte Nummer: Zuordnung bleibt Pflicht", w3.j);
  const w4 = await ruf(AGENT, "/telefon/ausweis", { nummer: nummer(1), firmaId: k1, ...D });
  ok(w4.status === 200 && (await dialerZeile(Number(w4.j?.callId))) === null, "ein Mitarbeiter ohne Leitung bekommt keine Zeile auf Justins Anrufseite", w4.j);

  abschnitt("B3 Früh aufgelegt — kein Geister-Anruf");
  const g = Number((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(1), firmaId: k1, ...D })).j?.callId);
  gleich((await ruf(VERTRIEB, `/telefon/${g}/auflegen`)).status, 404, "nur der eigene Anruf");
  gleich((await ruf(CHEF, `/telefon/${g}/auflegen`)).status, 200, "verworfen");
  const cg = await anrufLesen(g);
  ok(cg.status === "abgebrochen" && cg.ende, "die Zeile steht nicht für immer auf „gewaehlt“", cg);
  const tw = await twilio("/telefon/twiml", { An: nummer(1), Anruf: String(g), CallSid: `CAgeist${L}`, From: `client:agent-${CHEF}` });
  ok(/<Hangup\/>/.test(tw.text) && !/<Dial/.test(tw.text), "kommt der Ruf doch noch bei Twilio an, wird aufgelegt", tw.text);
  const lebt = Number((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(1), firmaId: k1, ...D })).j?.callId);
  const tw2 = await twilio("/telefon/twiml", { An: nummer(1), Anruf: String(lebt), CallSid: `CAlebt${L}`, From: `client:agent-${CHEF}` });
  ok(/<Dial/.test(tw2.text) && tw2.text.includes(nummer(1)) && (await anrufLesen(lebt)).twilio_sid === `CAlebt${L}`, "ein echter Anruf wählt wie bisher", tw2.text.slice(0, 200));

  const p11 = await person(11, "Eva");
  const k11 = await karte(11, { person: p11 });
  const g11 = Number((await ruf(CHEF, "/telefon/ausweis", { nummer: nummer(11), firmaId: k11, ...D })).j?.callId);
  const { anrufversucheCte } = await import("../server/lib/fiaon-anrufversuche");
  const versuche = async () => Number(((await sql.unsafe(`WITH ${anrufversucheCte({ personId: p11 })} SELECT versuche FROM vz`)) as any[])[0]?.versuche ?? 0);
  gleich(await versuche(), 1, "solange gewählt wird, zählt der Versuch");
  await ruf(CHEF, `/telefon/${g11}/auflegen`);
  gleich(await versuche(), 0, "verworfen, bevor er bei Twilio war → kein Anrufversuch in den Listen");

  abschnitt("B4 Aufnahme, Abschrift, Protokoll, Aufgaben");
  const { anrufNachbereiten, anrufInDieAkte, anrufAufgabenAnlegen } = T0;
  const fremd = await twilio(`/telefon/aufnahme?anruf=${lebt}`, { CallSid: `CAlebt${L}`, RecordingSid: "REfremd", RecordingUrl: "https://boese.example/aufnahme" });
  ok(fremd.status === 400 && (await anrufLesen(lebt)).recording_url === null, "fremde Aufnahme-Adresse: abgewiesen, nichts gespeichert", fremd);
  const direkt = await T0.transkribiere("https://boese.example/aufnahme.mp3");
  ok(!direkt.ok && NETZ.length === 0, "auch direkt: die Abschrift holt dort nichts ab", { direkt, NETZ });

  /** Ein geführtes Gespräch, wie es nach dem Auflegen dasteht. */
  const gespraech = async (x: { wer: number; firma?: number | null; person?: number | null; ref?: string | null; minuten: number; dialer?: boolean }) => {
    const beginn = new Date(Date.now() - x.minuten * 60_000);
    const [c] = (await sql`
      INSERT INTO fiaon_calls (agent_id, nummer, richtung, status, beginn, ende, dauer_sek, recording_url, recording_sid, transkript_status, firma_id, person_id, ref)
      VALUES (${x.wer}, ${nummer(1)}, 'raus', 'beendet', ${beginn}, ${new Date(beginn.getTime() + 120_000)}, 120, ${`https://api.twilio.com/2010-04-01/Accounts/AC0/Recordings/RE${randomBytes(6).toString("hex")}.mp3`}, 'RE0', 'offen', ${x.firma ?? null}, ${x.person ?? null}, ${x.ref ?? null}) RETURNING id, beginn`) as any[];
    if (x.dialer) await sql`INSERT INTO fiaon_dialer_anruf (call_id, firma_id, agent_id, ki_status) VALUES (${c.id}, ${x.firma ?? null}, ${x.wer}, 'entfaellt')`;
    return { id: Number(c.id), beginn: new Date(c.beginn) };
  };
  const auftraege = async (callId: number) => (await sql`SELECT schluessel, zustaendig_art, zustaendig_agent_id, link, titel FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`anruf:${callId}:%`}`) as any[];

  const kInh = await karte(20);
  const gInh = await gespraech({ wer: CHEF, firma: kInh, minuten: 180 });
  NETZ.length = 0;
  const erg = await anrufNachbereiten(gInh.id);
  ok(erg.ok && !("liegt" in erg), "die Nachbereitung antwortet wie bisher", erg);
  const abholen = NETZ.find((x) => x.url.startsWith("https://api.twilio.com/"));
  ok(/^Basic /.test(abholen?.auth ?? ""), "die Aufnahme kommt mit Zugangsdaten von Twilio", abholen);
  gleich(NETZ.find((x) => x.url.endsWith("/audio/transcriptions"))?.form.language, "de", "Sprache: Deutsch wie bisher");
  const [prot] = await akteZeilen(kInh);
  ok(prot?.art === "protokoll" && prot.ergebnis === null && /automatisch protokolliert/.test(prot.notiz), "das Protokoll ist eine eigene Art ohne Ergebnis", prot);
  ok(prot && Math.abs(new Date(prot.created_at).getTime() - gInh.beginn.getTime()) < 1000, "seine Zeit ist der Beginn des Gesprächs, nicht „jetzt“", prot?.created_at);
  await anrufInDieAkte(gInh.id);
  gleich((await akteZeilen(kInh)).length, 1, "genau einmal");
  const [auf] = await auftraege(gInh.id);
  ok(auf?.zustaendig_art === "betreiber" && auf.zustaendig_agent_id === null, "Aufgabe aus dem Gespräch des Inhabers: auf SEIN Brett, nicht zum ersten Vertriebsleiter", auf);
  gleich(auf?.link, `/chef/s/global-anrufen?lead=k${kInh}`, "… mit dem Weg zu seiner Anrufseite");

  const kMit = await karte(21);
  const gMit = await gespraech({ wer: VERTRIEB, firma: kMit, minuten: 60 });
  await anrufNachbereiten(gMit.id);
  const [aufM] = await auftraege(gMit.id);
  ok(aufM?.zustaendig_art === "agent" && aufM.zustaendig_agent_id === VERTRIEB && aufM.link === `/agent/firmen?firma=${kMit}`, "Mitarbeiter: die Aufgabe bleibt bei ihm, der Link führt zur Karte", aufM);

  const kDia = await karte(22);
  const gDia = await gespraech({ wer: CHEF, firma: kDia, minuten: 60, dialer: true });
  await anrufNachbereiten(gDia.id);
  ok((await auftraege(gDia.id)).length === 0 && (await anrufAufgabenAnlegen(gDia.id, [{ titel: "Etwas tun", faellig: null }])) === 0, "Anrufseite: diese Kette legt keine Aufgaben an (das tut die Seite selbst)");

  const kEng = await karte(23);
  const [anfE] = (await sql`INSERT INTO fiaon_anfragen (name, email, telefon, text, art, firma, status) VALUES ('Lead Nummer23', ${mail(23)}, ${nummer(23)}, ${"FIAON Global\nSprache: Englisch\n\nHello"}, 'global', 'Example', 'neu') RETURNING id`) as any[];
  await sql`INSERT INTO fiaon_lead_weg (anfrage_id, firma_id, code, code_bis) VALUES (${anfE.id}, ${kEng}, ${`gd${L}e`}, NOW() + INTERVAL '30 days')`;
  const gEng = await gespraech({ wer: CHEF, firma: kEng, minuten: 30 });
  NETZ.length = 0;
  await anrufNachbereiten(gEng.id);
  const whisper = NETZ.find((x) => x.url.endsWith("/audio/transcriptions"));
  ok(!!whisper && !("language" in whisper.form), "englischer Lead: die Sprache wird erkannt statt auf Deutsch festgelegt", whisper?.form);

  abschnitt("B5 Alle Leser des Firmenverlaufs");
  const D2 = await import("../server/lib/fiaon-lead-dossier");
  TK.leadTaktVersandSetzen(async () => ({ ok: true, messageId: null }));
  D2.dossierVersandSetzen(async () => ({ ok: true, messageId: null }));
  const lead = async (n: number) => {
    const id = await karte(n);
    const [a] = (await sql`INSERT INTO fiaon_anfragen (name, email, telefon, text, art, firma, status, created_at) VALUES (${`Lead Nummer${n}`}, ${mail(n)}, ${nummer(n)}, 'FIAON Global', 'global', 'Beispiel', 'neu', NOW() - INTERVAL '5 hours') RETURNING id`) as any[];
    await sql`INSERT INTO fiaon_lead_weg (anfrage_id, firma_id, code, code_bis) VALUES (${a.id}, ${id}, ${`gd${L}${n}`}, NOW() + INTERVAL '30 days')`;
    await sql`INSERT INTO fiaon_lead_takt (anfrage_id, firma_id, eingang_am) VALUES (${a.id}, ${id}, NOW() - INTERVAL '5 hours') ON CONFLICT DO NOTHING`;
    return { id, anfrageId: Number(a.id) };
  };
  const { akteKopfFuerKarte } = await import("../server/lib/fiaon-akte-kopf");
  const { leadsLesen } = await import("../server/lib/fiaon-global-start");
  const { leadLageLesen } = await import("../server/lib/fiaon-global-lead-post");
  const vertrieb = async (id: number) => (await leadsLesen()).find((l) => l.firmaId === id)!;

  // Gespräch → Ergebnis-Klick → das Protokoll kommt danach.
  const l1 = await lead(30);
  const s1 = await gespraech({ wer: VERTRIEB, firma: l1.id, minuten: 10 });
  const klick = await F.firmaAnrufSpeichern(l1.id, { ergebnis: "erreicht_interesse", notiz: "Er führt eine kleine Firma und möchte im Januar in den Vereinigten Staaten starten." }, { id: VERTRIEB, name: "Vera Vertrieb" });
  ok(klick.ok, "Ergebnis eingetragen", klick);
  await anrufNachbereiten(s1.id);
  const zeilen = await akteZeilen(l1.id);
  ok(zeilen.filter((z) => z.art === "anruf").length === 1 && zeilen.filter((z) => z.art === "protokoll").length === 1, "ein Gespräch = ein Anruf und ein Protokoll", zeilen.map((z) => `${z.art}/${z.ergebnis}`));
  const takt = (await TK.taktLageLesen(l1.anfrageId))!;
  ok(takt.anrufeN === 1 && takt.letzterAnruf?.ergebnis === "erreicht_interesse", "Takt: ein Anruf, letztes Ergebnis „Interesse“ (vorher „protokoll“)", { n: takt.anrufeN, l: takt.letzterAnruf });
  const leiste = await TK.leadStandAnsicht(l1.id);
  ok(leiste?.schritte.some((x) => x.key === "anruf" && x.text === "1 Anruf · zuletzt erreicht, Interesse"), "Stand-Leiste stimmt", leiste?.schritte);
  const post = await leadLageLesen(l1.anfrageId);
  gleich(post?.stopp.anrufErgebnis, "erreicht_interesse", "der Nachfass sieht „Interesse“ und stoppt");
  const v1 = await vertrieb(l1.id);
  ok(v1.lage.anrufe === 1 && v1.lage.letzterAnruf?.ergebnis === "erreicht_interesse", "Vertriebsliste: ein Versuch, letztes Ergebnis „Interesse“", v1.lage);
  const kopf1 = await akteKopfFuerKarte(await karteLesen(l1.id), { darfAngebote: false });
  ok(/^Anruf: erreicht, Interesse/.test(kopf1.gespraech?.zeile ?? "") && kopf1.luecken.length === 0, "Kopf der Akte: das Ergebnis, nicht das Protokoll", kopf1);
  const liste = await ruf(VERTRIEB, `/agent/firmen/liste?filter=alle&q=${encodeURIComponent(mail(30))}`, {}, "GET");
  ok(liste.j?.firmen?.length === 1 && liste.j.firmen[0].anrufe === 1, "Raum Firmen zählt einen Anruf", liste.j?.firmen?.[0]?.anrufe ?? liste);
  const heute = Number(liste.j?.zahlen?.anrufe_heute);
  gleich(heute, 1, "der Ring zählt das Gespräch einmal");
  const detail = await ruf(VERTRIEB, `/agent/firmen/${l1.id}`, {}, "GET");
  ok(detail.j?.verlauf?.some((v: any) => v.art === "protokoll") && detail.j.firma.rueckruf_von === null, "die Karte liefert das Protokoll im Verlauf", detail.j?.verlauf?.map((v: any) => v.art));

  // Nur das Protokoll, noch kein Ergebnis.
  const l2 = await lead(31);
  const s2 = await gespraech({ wer: CHEF, firma: l2.id, minuten: 90 });
  await anrufNachbereiten(s2.id);
  const takt2 = (await TK.taktLageLesen(l2.anfrageId))!;
  ok(takt2.anrufeN === 1 && TK.hatAngerufen(takt2), "nur Protokoll: gilt als angerufen — die Erinnerungsleiter mahnt nicht", { n: takt2.anrufeN, l: takt2.letzterAnruf });
  const leiste2 = await TK.leadStandAnsicht(l2.id);
  ok(/das Ergebnis fehlt noch/.test(leiste2?.jetzt ?? "") && !leiste2?.schritte.some((x) => /protokoll$/.test(x.text)), "die Stand-Leiste sagt, was fehlt", leiste2);
  const v2 = await vertrieb(l2.id);
  ok(v2.urteil.block !== "neu" && v2.lage.anrufe === 1, "Vertriebsliste: nicht „noch nie angerufen“", v2.urteil);
  const kopf2 = await akteKopfFuerKarte(await karteLesen(l2.id), { darfAngebote: false });
  ok(/^Gesprächsprotokoll · (heute|gestern) · Prüfchef/.test(kopf2.gespraech?.zeile ?? "") && /^Es ging um die US-Gesellschaft/.test(kopf2.gespraech?.notiz ?? ""), "Kopf der Akte zeigt das Protokoll als letztes Gespräch, ohne Rahmen", kopf2.gespraech);

  // Eine Nachricht des Leads NACH dem Gespräch bleibt offen, auch wenn das Protokoll erst später fertig wird.
  const l3 = await lead(32);
  const s3 = await gespraech({ wer: CHEF, firma: l3.id, minuten: 240 });
  await sql`INSERT INTO fiaon_betreiber_todos (schluessel, titel, status, created_at) VALUES (${`global-antwort:${l3.anfrageId}`}, 'Prüf-Antwort', 'offen', NOW() - INTERVAL '1 hour')`;
  await anrufNachbereiten(s3.id);
  ok((await vertrieb(l3.id)).nachrichtOffen === true, "ein spätes Protokoll sieht nicht aus wie eine Antwort auf eine neuere Nachricht");

  // Chefbüro-Lage: „was wurde gesprochen“.
  const CL = await import("../server/lib/fiaon-chef-global-lage");
  const cl = (await CL.globalLageLesen({ stufe: "inhaber" as any })) as any;
  const feed = (cl?.woche?.tage ?? []).flatMap((t: any) => t.eintraege) as any[];
  const pz = feed.filter((e) => /^Gesprächsprotokoll \((Vera|Prüfchef)\)/.test(e.titel));
  ok(pz.length >= 2 && pz.every((e) => e.art === "gespraech" && e.laut === false && /^Es ging um/.test(e.text)) && !feed.some((e) => /(^|[\s„])protokoll/.test(e.titel) || /ohne Gespräch/.test(e.titel)),
    "die Chefbüro-Lage zeigt das Protokoll als Gespräch (vorher „Anruf ohne Gespräch“), leise und ohne rohes Wort", { n: pz.length, erste: pz[0], alle: feed.map((e) => e.titel) });

  abschnitt("B6 Das Ergebnis — mit und ohne Optionen");
  const wer = { chef: { id: CHEF, name: "Prüfchef Eins" }, vera: { id: VERTRIEB, name: "Vera Vertrieb" } };
  const OPT = { ohneWhatsApp: true, ohneBesitz: true, notizPflicht: false, rueckrufAgentId: CHEF };
  const { berlinPlusTage } = await import("../server/lib/fiaon-time");
  const inTagen = (n: number) => berlinPlusTage(n);

  const k40 = await karte(40);
  const kurz = await F.firmaAnrufSpeichern(k40, { ergebnis: "erreicht_interesse", notiz: "Klingt gut." }, wer.vera);
  ok(!kurz.ok && kurz.status === 400 && kurz.feld === "notiz", "Mitarbeiter: die Pflicht-Notiz bleibt", kurz);
  const chefKurz = await F.firmaAnrufSpeichern(k40, { ergebnis: "erreicht_interesse", notiz: "Klingt gut." }, wer.chef, OPT);
  ok(chefKurz.ok && Number(chefKurz.logId) > 0 && chefKurz.waNichtErreicht === null, "Anrufseite: geht sofort, nennt die Anruf-Zeile", chefKurz);
  ok(!(await akteZeilen(k40)).some((z) => z.ergebnis === "erzaehlt"), "ein kurzer Vermerk ist nicht „was er selbst erzählt hat“");
  const chefTermin = await F.firmaAnrufSpeichern(k40, { ergebnis: "erreicht_termin", notiz: "Freitag" }, wer.chef, OPT);
  ok(!chefTermin.ok && chefTermin.ohneTermin === true, "„Termin“ braucht auch von dort einen Termin im Kalender", chefTermin);

  const kFrei = await karte(41, { zustaendig: null });
  await F.firmaAnrufSpeichern(kFrei, { ergebnis: "nicht_erreicht" }, wer.chef, OPT);
  gleich((await karteLesen(kFrei)).zustaendig_agent_id, null, "ein freier Lead wird nicht dem Inhaber zugeschrieben");
  await F.firmaAnrufSpeichern(kFrei, { ergebnis: "nicht_erreicht" }, wer.vera);
  gleich((await karteLesen(kFrei)).zustaendig_agent_id, VERTRIEB, "dem Mitarbeiter wie bisher schon");

  // Der Rückruf des Mitarbeiters überlebt Justins „nicht erreicht“.
  const k42 = await karte(42);
  await F.firmaAnrufSpeichern(k42, { ergebnis: "nicht_erreicht", wiedervorlage: inTagen(4), rueckrufZeit: "10:00" }, wer.vera);
  const vorherR = await karteLesen(k42);
  ok(vorherR.rum === `${inTagen(4)} 10:00` && vorherR.rueckruf_agent_id === null && vorherR.status === "wiedervorlage", "Rückruf eines Mitarbeiters: wie bisher, ohne Eintrag, wem er gehört", vorherR);
  const bleibt = await F.firmaAnrufSpeichern(k42, { ergebnis: "nicht_erreicht" }, wer.chef, OPT);
  const nachR = await karteLesen(k42);
  ok(nachR.rum === vorherR.rum && nachR.wv === inTagen(4) && nachR.status === "wiedervorlage" && (bleibt as any).fremderRueckruf?.bleibt === true, "Justins „nicht erreicht“ löscht ihn nicht und schiebt den Lead nicht vor", { nachR, bleibt });
  await F.firmaAnrufSpeichern(k42, { ergebnis: "erreicht_interesse", notiz: "Kurz" }, wer.chef, OPT);
  gleich((await karteLesen(k42)).rum, vorherR.rum, "auch „Interesse“ nicht");
  const eigen = await F.firmaAnrufSpeichern(k42, { ergebnis: "nicht_erreicht" }, wer.vera);
  const nachE = await karteLesen(k42);
  ok(eigen.ok && nachE.rueckruf_um === null && nachE.wv === inTagen(2) && !("fremderRueckruf" in eigen), "der Mitarbeiter selbst räumt ihn auf wie bisher", nachE);

  // Justins Rückruf überlebt das Ergebnis eines Mitarbeiters.
  const k43 = await karte(43);
  await F.firmaAnrufSpeichern(k43, { ergebnis: "erreicht_interesse", notiz: "Ich rufe wieder an.", wiedervorlage: inTagen(3), rueckrufZeit: "14:00" }, wer.chef, OPT);
  const jr = await karteLesen(k43);
  ok(jr.rueckruf_agent_id === CHEF && jr.rum === `${inTagen(3)} 14:00`, "Justins Rückruf trägt seinen Namen", jr);
  await F.firmaAnrufSpeichern(k43, { ergebnis: "nicht_erreicht" }, wer.vera);
  const jr2 = await karteLesen(k43);
  ok(jr2.rueckruf_agent_id === CHEF && jr2.rum === jr.rum && jr2.wv === inTagen(3), "ein Ergebnis des Teams löscht ihn nicht", jr2);
  const kopf3 = await akteKopfFuerKarte(jr2, { darfAngebote: false });
  ok(/\(Prüfchef\)/.test(kopf3.rueckruf?.zeile ?? ""), "der Kopf der Akte nennt ihn, nicht den letzten Anrufer", kopf3.rueckruf);
  const l43 = await ruf(VERTRIEB, `/agent/firmen/liste?filter=alle&q=${encodeURIComponent(mail(43))}`, {}, "GET");
  gleich(l43.j?.firmen?.[0]?.rueckruf_von, "Prüfchef", "der Raum Firmen zeigt, wem der Rückruf gehört");
  await F.firmaAnrufSpeichern(k43, { ergebnis: "nicht_erreicht" }, wer.chef, OPT);
  const jr3 = await karteLesen(k43);
  ok(jr3.rueckruf_um === null && jr3.rueckruf_agent_id === null, "er selbst räumt ihn mit dem nächsten Ergebnis auf", jr3);
  await F.firmaAnrufSpeichern(k43, { ergebnis: "mailbox", wiedervorlage: inTagen(5), rueckrufZeit: "09:00" }, wer.vera);
  gleich((await karteLesen(k43)).rueckruf_agent_id, null, "ein neuer Rückruf des Teams gehört wieder der zuständigen Person");

  // Nur mit Tag vereinbart.
  const k44 = await karte(44);
  await F.firmaAnrufSpeichern(k44, { ergebnis: "nicht_erreicht", wiedervorlage: inTagen(6) }, wer.vera);
  await F.firmaAnrufSpeichern(k44, { ergebnis: "nicht_erreicht" }, wer.chef, OPT);
  await F.firmaAnrufSpeichern(k44, { ergebnis: "mailbox" }, wer.chef, OPT);
  const nurTag = await karteLesen(k44);
  ok(nurTag.wv === inTagen(6) && nurTag.status === "wiedervorlage", "auch ein Rückruf nur mit Tag bleibt — nach zwei weiteren Versuchen", nurTag);
  const k45 = await karte(45);
  await F.firmaAnrufSpeichern(k45, { ergebnis: "nicht_erreicht" }, wer.vera);
  await F.firmaAnrufSpeichern(k45, { ergebnis: "mailbox" }, wer.chef, OPT);
  gleich((await karteLesen(k45)).wv, inTagen(1), "eine bloße Wiedervorlage ist kein Rückruf und hält nichts fest");
  // Abschluss: „kein Interesse“ beendet die Karte.
  const k46 = await karte(46);
  await F.firmaAnrufSpeichern(k46, { ergebnis: "nicht_erreicht", wiedervorlage: inTagen(4), rueckrufZeit: "10:00" }, wer.vera);
  await F.firmaAnrufSpeichern(k46, { ergebnis: "erreicht_kein_interesse" }, wer.chef, OPT);
  const zu = await karteLesen(k46);
  const kopfZu = await akteKopfFuerKarte(zu, { darfAngebote: false });
  ok(zu.status === "kein_interesse" && zu.wv === null && kopfZu.rueckruf === null, "„kein Interesse“ schließt die Karte, der Kopf zeigt keinen Rückruf mehr", { zu, k: kopfZu.rueckruf });

  abschnitt("B7 Die Erinnerung geht an die Person, der der Rückruf gehört");
  const bald = new Date(Date.now() + 9 * 60_000);
  await sql`UPDATE fiaon_firmen_leads SET rueckruf_um = NULL WHERE rueckruf_um IS NOT NULL`;
  await sql`UPDATE fiaon_firmen_leads SET rueckruf_um = ${bald}, rueckruf_erinnert_am = NULL, rueckruf_agent_id = ${CHEF}, status = 'wiedervorlage' WHERE id = ${k43}`;
  await sql`UPDATE fiaon_firmen_leads SET rueckruf_um = ${bald}, rueckruf_erinnert_am = NULL, rueckruf_agent_id = NULL, status = 'wiedervorlage' WHERE id = ${k44}`;
  const mails: any[] = [];
  TK.leadTaktVersandSetzen(async (m: any) => { mails.push(m); return { ok: true, messageId: "pruefstand" }; });
  gleich(await TK.rueckrufErinnern(), 2, "zwei Rückrufe, zwei Erinnerungen");
  const anChef = mails.find((m) => String(m.betreff).includes("Nummer43")), anTeam = mails.find((m) => String(m.betreff).includes("Nummer44"));
  const { dossierEinstellungen } = await import("../server/lib/fiaon-lead-dossier");
  ok(anChef?.an === (await dossierEinstellungen()).anAdresse && anChef.text.startsWith("Hallo Justin,") && anChef.knoepfe[0].url.endsWith(`/chef/s/global-anrufen?lead=k${k43}`), "Justins Rückruf → Justins Adresse, mit dem Knopf zu seiner Anrufseite", anChef);
  ok(anTeam && anTeam.an !== anChef?.an && anTeam.knoepfe[0].url.endsWith(`/agent/firmen?firma=${k44}`) && /im Cockpit/.test(anTeam.text), "alle anderen wie bisher", anTeam);
  gleich(await TK.rueckrufErinnern(), 0, "jede genau einmal");

  // Der Auftrag am Angebot ohne Karte: Justins Rückruf auf sein Brett.
  const { angebotKontaktSpeichern } = await import("../server/lib/fiaon-global-backoffice");
  const rk = await angebotKontaktSpeichern(Number(ang.id), { ergebnis: "rueckruf", tag: inTagen(2), zeit: "11:00" }, wer.chef, OPT);
  const [rkA] = (await sql`SELECT zustaendig_art, zustaendig_agent_id FROM fiaon_betreiber_todos WHERE schluessel = ${`global-angebot-rueckruf:${Number(ang.id)}:${inTagen(2)}`}`) as any[];
  ok(rk.ok && rkA?.zustaendig_art === "betreiber", "Rückruf an einem Angebot ohne Karte: die Aufgabe liegt beim Inhaber", { rk, rkA });

  await warte(400); // angestoßene Nebenläufe zu Ende kommen lassen
  ok(FREMD.length === 0, "kein Aufruf ins Netz außer den Attrappen", FREMD);
  server.close();
  await sql.end({ timeout: 3 }).catch(() => {});
} else {
  console.log("\n(Teil B übersprungen — DATABASE_URL zeigt nicht auf eine lokale Wegwerf-Kopie.)");
}

console.log(fehler ? `\nROT: ${fehler} von ${geprueft} Prüfungen gescheitert.` : `\nGRÜN: ${geprueft} Prüfungen.`);
process.exit(fehler ? 1 : 0);
