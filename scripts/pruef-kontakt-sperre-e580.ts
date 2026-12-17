// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-580 Punkt 1 (17.12.2026) — Kontakt-Sperre „Nicht mehr kontaktieren“ mit Grund (Meeting 14.12., Konsens)
//
//   CRONS=aus npx tsx scripts/pruef-kontakt-sperre-e580.ts             Regeln, Quelltext-Wache, Honorarrechner-Weiche (ohne DB)
//   CRONS=aus DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/<wegwerf-db>?sslmode=require \
//     npx tsx scripts/pruef-kontakt-sperre-e580.ts --db                dazu Setzen/Finden/Tür/WhatsApp/Rückruf/Aufheben gegen eine WEGWERF-DB
//
// Netz abgeklemmt (fetch wirft): keine Mail, keine WhatsApp, kein Meta. Der DB-Teil läuft NUR gegen 127.0.0.1/localhost.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import * as KS from "../shared/fiaon-kontakt-sperre";

(globalThis as any).fetch = async () => { throw new Error("Netz abgeklemmt (Prüfstand E-580)"); };

let gut = 0; let schlecht = 0;
function ok(name: string, bed: boolean, info?: unknown) {
  if (bed) { gut++; console.log(`  ✓ ${name}`); }
  else { schlecht++; console.log(`  ✗ ${name}${info !== undefined ? ` — ${JSON.stringify(info)}` : ""}`); }
}
const abschnitt = (t: string) => console.log(`\n${t}`);
const lies = (p: string) => readFileSync(p, "utf8");
const ohneKommentar = (t: string) => t.split("\n").filter((z) => !/^\s*(\/\/|\*|\/\*)/.test(z)).join("\n");

abschnitt("A. Regeln (shared/fiaon-kontakt-sperre.ts)");
{
  ok("A1 ohne Grund → Fehler am Feld „grund“", (() => { const r = KS.sperreEingabePruefen({ grundText: "hat dreimal nicht zurückgerufen" }); return !r.ok && r.feld === "grund"; })());
  ok("A2 unbekannter Grund → Fehler", !KS.sperreEingabePruefen({ grundArt: "quatsch", grundText: "hat dreimal nicht zurückgerufen" }).ok);
  ok("A3 Freitext zu kurz → Fehler am Feld „text“", (() => { const r = KS.sperreEingabePruefen({ grundArt: "keine_rueckmeldung", grundText: "  kurz " }); return !r.ok && r.feld === "text"; })());
  const g = KS.sperreEingabePruefen({ grundArt: "psychische_belastung", grundText: "  Sehr  belastet am Telefon,\n bitte nicht mehr anrufen  " });
  ok("A4 gültig → Worte bereinigt (ein Leerzeichen, ohne Rand)", g.ok && g.grundText === "Sehr belastet am Telefon, bitte nicht mehr anrufen", g);
  ok("A5 Freitext höchstens 1000 Zeichen", (() => { const r = KS.sperreEingabePruefen({ grundArt: "sonstiges", grundText: "x".repeat(2000) }); return r.ok && r.grundText.length === 1000; })());
  ok("A6 Aufheben ohne Grund → Fehler", !KS.aufhebenEingabePruefen("  ok ").ok && KS.aufhebenEingabePruefen("Hat sich selbst gemeldet und will doch").ok);
  ok("A7 Aufheben nur Leitung (vertriebsleiter, admin)", KS.darfAufheben("vertriebsleiter") && KS.darfAufheben("admin") && !KS.darfAufheben("agent") && !KS.darfAufheben("onboarding") && !KS.darfAufheben(""));
  const sch = KS.sperreSchluessel({ email: " Max@Beispiel.DE ", telefon: "+49 (0)170 1234567" });
  ok("A8 Schlüssel: Mail klein, Telefon letzte neun Ziffern", sch.emailNorm === "max@beispiel.de" && sch.telefonNorm === "701234567", sch);
  ok("A9 Fantasienummer und Mail ohne @ verbinden nie", KS.sperreSchluessel({ email: "keine", telefon: "0123456789" }).emailNorm === null && KS.sperreSchluessel({ telefon: "0123456789" }).telefonNorm === null);
  const s = { personId: 7, firmaId: 3, emailNorm: "max@beispiel.de", telefonNorm: "701234567" };
  ok("A10 trifft über Person", KS.sperreTrifft(s, { personIds: [null, 7] }));
  ok("A11 trifft über Karte", KS.sperreTrifft(s, { firmaId: 3 }));
  ok("A12 trifft über Mail (Groß/Klein egal)", KS.sperreTrifft(s, { email: "MAX@beispiel.de" }));
  ok("A13 trifft über Telefon (andere Schreibweise)", KS.sperreTrifft(s, { telefon: "0170 / 123 45 67" }));
  ok("A14 trifft nicht: anderer Mensch", !KS.sperreTrifft(s, { personIds: [8], firmaId: 4, email: "eva@beispiel.de", telefon: "+49 171 7654321" }));
  ok("A15 leere Sperre trifft nie", !KS.sperreTrifft({}, { personIds: [7], firmaId: 3, email: "max@beispiel.de" }));
  const satz = KS.sperreSatz({ grundArt: "keine_rueckmeldung", grundText: "dreimal Mailbox, kein Rückruf", gesetztAm: "2026-12-17T08:30:00Z", gesetztVonName: "Erika Beispiel" });
  ok("A16 Satz: Grund, Worte, seit (Berliner Datum), von", satz === "Keine Rückmeldung — „dreimal Mailbox, kein Rückruf“ · seit 17.12.2026 · von Erika Beispiel", satz);
  ok("A17 Datum nach Berliner Zeit (31.12. 23:30 UTC → 01.01.)", KS.sperreSatz({ grundArt: "sonstiges", grundText: "x", gesetztAm: "2026-12-31T23:30:00Z", gesetztVonName: "A" }).includes("seit 01.01.2027"));
  ok("A18 neutraler Dank verspricht kein Angebot und nennt keine Sperre",
    !/angebot|sperr|kontakt|proposal|block/i.test(KS.HONORARRECHNER_DANKE_NEUTRAL.de + KS.HONORARRECHNER_DANKE_NEUTRAL.en));
  ok("A19 Satz für die Angebots-Anlage nennt den Weg (aufheben, dann anlegen)", /aufheben/.test(KS.angebotGesperrtSatz("x")) && /Kontakt-Sperren/.test(KS.angebotGesperrtSatz("x")));
  ok("A20 Gründe: die beiden aus dem Meeting sind dabei", KS.KONTAKT_SPERRE_GRUENDE.some((x) => x.key === "keine_rueckmeldung") && KS.KONTAKT_SPERRE_GRUENDE.some((x) => /psychisch/i.test(x.text)));
}

abschnitt("B. Quelltext-Wache (Wirkung an jeder Tür)");
{
  const firmenRoute = lies("server/routes/fiaon-firmen.ts");
  ok("B1 Raum Firmen: „Jetzt dran“ ohne Gesperrte", /AND NOT \$\{gesperrtSql\}\s*\n\s*\)/.test(firmenRoute));
  ok("B2 Raum Firmen: Liste trägt kontakt_gesperrt (Marke in „Meine“/„Alle“)", /\$\{gesperrtSql\} AS kontakt_gesperrt/.test(firmenRoute));
  ok("B3 Info-Mail an gesperrte Karte → 409", /kontaktSperreZurKarte\(id\)[\s\S]{0,120}status\(409\)/.test(firmenRoute));
  const tuer = ohneKommentar(lies("server/lib/fiaon-mail-frequenz.ts"));
  ok("B4 Mail-Tür: Kontakt-Sperre wie Werbesperre (nicht Zahlungspost, von Hand nur Werbung)",
    /if \(!ZAHLUNGSPOST\.has\(event\) && \(!opts\.manuell \|\| istWerbungImmer\(event\)\)\) \{[\s\S]{0,200}kontaktSperreFinden\(\{ email: adresse \}\)/.test(tuer));
  ok("B5 Mail-Tür: Prüfung nach den Pflichtmails", tuer.indexOf("if (PFLICHTMAILS.has(event)) return") < tuer.indexOf("kontaktSperreFinden({ email: adresse })"));
  const wa = ohneKommentar(lies("server/lib/fiaon-whatsapp.ts"));
  const waS = wa.indexOf("export async function waSenden(");
  ok("B6 WhatsApp-Tür: Kontakt-Sperre vor der Vorlagen-Sperre und vor jeder Meta-Anfrage",
    waS > 0 && wa.indexOf("kontaktSperreFinden({ telefon: nummer", waS) > waS && wa.indexOf("kontaktSperreFinden({ telefon: nummer", waS) < wa.indexOf("waVorlagenSperre(inhalt.vorlage", waS));
  ok("B7 WhatsApp-Tür: nur Handschrift (Text eines Menschen) geht durch", /if \(inhalt\.vorlage \|\| zusatz\.handschrift !== true\)/.test(wa));
  ok("B8 WhatsApp-Raum gibt handschrift nur bei Text (nicht bei Vorlage)", /handschrift: !vorlage/.test(lies("server/routes/fiaon-whatsapp-postfach.ts")));
  const takt = lies("server/lib/fiaon-lead-takt.ts");
  ok("B9 Lead-Takt: Lead-Meldung (T1) und Erinnerungsleiter prüfen die Sperre", (takt.match(/await kontaktGesperrt\(l, lauf\)/g) ?? []).length === 2);
  ok("B10 Lead-Takt: Rückruf-Erinnerung ohne Gesperrte", /AND NOT \$\{lauf\.unsafe\(sperreSql\)\}/.test(takt));
  const verkauf = ohneKommentar(lies("server/lib/fiaon-global-verkauf.ts"));
  ok("B11 Honorarrechner: Sperre vor jeder Weiche (Angebot UND Anfrage)", verkauf.indexOf("werk.gesperrt(e)") > 0 && verkauf.indexOf("werk.gesperrt(e)") < verkauf.indexOf("const weg = verkaufWeg(e);"));
  for (const [datei, wo] of [["server/lib/fiaon-global-angebot-kapital-c.ts", "kapitalCAnlegen"], ["server/lib/fiaon-global-angebot-kapital.ts", "kapitalAnlegen"], ["server/lib/fiaon-global-angebot.ts", "angebotAnlegen"]] as const) {
    const t = lies(datei); const a = t.indexOf(`export async function ${wo}(`);
    ok(`B12 ${wo}: prüft die Sperre vor dem INSERT`, a > 0 && t.indexOf("angebotAnlageSperre(", a) > a && t.indexOf("angebotAnlageSperre(", a) < t.indexOf("INSERT INTO fiaon_global_angebote", a));
  }
  const off = lies("server/lib/fiaon-global-angebot-office.ts");
  const oa = off.indexOf("export async function officeAngebotAnlegen(");
  ok("B12b Office-Knopf „Persönliches Angebot erstellen“ (E-578): Sperre vor der Adress-Suche und vor kapitalCAnlegen",
    oa > 0 && off.indexOf("kontaktSperreFinden({ firmaId", oa) > oa && off.indexOf("kontaktSperreFinden({ firmaId", oa) < off.indexOf("verkaufAdresseLage(e.email", oa)
    && /if \(ks\) return nein\(409, `Nicht mehr kontaktieren: /.test(off));
  const kc = lies("server/lib/fiaon-global-angebot-kapital-c.ts");
  const ab = kc.indexOf("export async function kapitalCAuftragAblehnen(");
  ok("B13 Prüfvorbehalt: Grund der Sperre VOR der Ablehnung geprüft", ab > 0 && kc.indexOf("sperreEingabePruefen(ksEin)", ab) < kc.indexOf("UPDATE fiaon_global_angebote", ab));
  ok("B14 Prüfvorbehalt: Sperre NACH der Mitteilung gesetzt (die Ablehnungs-Mail geht noch raus)", kc.indexOf("kapitalCAblehnungMitteilen(id", ab) < kc.indexOf("kontaktSperreSetzen(", ab));
  const chef = lies("client/src/components/admin/ChefGlobalAngebote.tsx");
  ok("B15 Chefbüro: Ablehnen schlägt die Sperre vor (Haken an, Grund „Auftrag nach Prüfung abgelehnt“)", /sperre: true, sperreArt: "abgelehnt_pruefung"/.test(chef) && /kontaktSperre: \{ grundArt: abl\.sperreArt/.test(chef));
  const leiste = lies("client/src/components/agent/KontaktSperre.tsx");
  ok("B16 Office-Leiste: kein Browser-Fenster (alert/confirm/prompt)", !/window\.(alert|confirm|prompt)\(/.test(leiste));
  ok("B17 Leiste an Firmen-Karte und Akte", /<KontaktSperreLeiste firmaId=/.test(lies("client/src/pages/agent/firmen.tsx")) && /<KontaktSperreLeiste personId=\{k\.personId\}/.test(lies("client/src/pages/agent/pipeline.tsx")));
  const css = lies("client/src/styles/office-kontakt-sperre.css");
  ok("B18 Office-Stil ohne Blau (E-567)", !/#93c5fd|#60a5fa|#3b82f6|#2563eb|rgba\(\s*(37|59|96)\s*,\s*(99|130|165)\s*,\s*(235|246|250)/i.test(css));
  const route = lies("server/routes/fiaon-kontakt-sperre.ts");
  const auf = route.indexOf('router.post("/agent/kontakt-sperre/:id/aufheben"');
  ok("B19 Office: Aufheben nur Leitung (darfAufheben vor der Funktion)", auf > 0
    && route.indexOf("if (!darfAufheben(await rolle(req.agent!.id))) return res.status(403)", auf) > auf
    && route.indexOf("if (!darfAufheben(await rolle(req.agent!.id))) return res.status(403)", auf) < route.indexOf("kontaktSperreAufheben(", auf));
  ok("B20 Chefbüro-Routen mit Stufe „leitung“", (route.match(/requireChef\("leitung"\)/g) ?? []).length === 3);
  const lib = lies("server/lib/fiaon-kontakt-sperre.ts");
  ok("B21 Werbesperre nur über werbesperreSetzen (kein eigenes UPDATE auf werbung_gesperrt_am)", !/werbung_gesperrt_am\s*=(?!=)/.test(lib) && /werbesperreSetzen\(z\.personId/.test(lib));
  ok("B22 Vertriebssperre nie bei Zahlern (istZahlenderKunde)", /istZahlenderKunde\(z\.personId\)/.test(lib));
  ok("B23 kein DELETE (die Zeile bleibt als Protokoll)", !/DELETE FROM fiaon_kontakt_sperren/i.test(lib));
  // Migration und Laufzeit-DDL: dieselben Spalten.
  const spalten = (t: string) => Array.from(t.matchAll(/^\s+([a-z_]+)\s+(?:SERIAL|INTEGER|TEXT|TIMESTAMPTZ|BOOLEAN)/gm)).map((m) => m[1]).sort().join(",");
  const mig = lies("db/migrations/139_kontakt_sperre.sql");
  ok("B24 Migration 139 = Laufzeit-DDL (Spalten)", spalten(mig) === spalten(lib.slice(lib.indexOf("CREATE TABLE IF NOT EXISTS fiaon_kontakt_sperren"), lib.indexOf(")`;", lib.indexOf("CREATE TABLE IF NOT EXISTS fiaon_kontakt_sperren")))), { mig: spalten(mig) });
  ok("B25 Migration additiv (nur CREATE … IF NOT EXISTS)", !/\b(DROP|ALTER TABLE .* DROP|DELETE|UPDATE)\b/i.test(mig.replace(/--.*$/gm, "")) && /CREATE TABLE IF NOT EXISTS/.test(mig));
}

abschnitt("C. Honorarrechner-Weiche mit Werkbank (ohne DB, ohne Mail)");
{
  const S = await import("../server/lib/fiaon-global-verkauf");
  const V = await import("../shared/fiaon-global-verkauf");
  const est = S.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000" }), "2026-12-17");
  const basis = { sprache: "de", interessen: ["kapital", "karten"], usd: 150_000, land: "DE", bestand: false, anrede: "Herr", vorname: "Max", nachname: "Muster", email: "max@beispiel.example", telefon: "+49 170 1234567", nachricht: "" };
  let lauf = 0;
  async function starten(gesperrt: boolean, extra: Record<string, unknown> = {}) {
    const rufe: string[] = [];
    const werk: import("../server/lib/fiaon-global-verkauf").VerkaufWerk = {
      einstellung: () => est,
      heuteAngelegt: async () => { rufe.push("zaehlen"); return 0; },
      vorhanden: async () => { rufe.push("vorhanden"); return null; },
      angebot: async () => { rufe.push("angebot"); return { status: 200, body: { ok: true, art: "angebot" } }; },
      anfrage: async () => { rufe.push("anfrage"); return { status: 200, body: { ok: true, art: "anfrage", danke: "x" } }; },
      gesperrt: async () => { rufe.push("gesperrt?"); return gesperrt ? { id: 41, satz: "Keine Rückmeldung — „x“ · seit 17.12.2026 · von A" } : null; },
      gesperrtMelden: async () => { rufe.push("hinweis"); },
    };
    lauf++; S.verkaufBremsenLeeren();
    const a = await S.verkaufStarten({ ...basis, ...extra, email: `probe${lauf}@beispiel.example`, siegel: S.verkaufSiegel(Date.now() - S.SIEGEL_MIN_MS - 1_000) }, { ip: `198.51.100.${lauf}`, userAgent: "pruefstand" }, werk);
    await new Promise((r) => setTimeout(r, 10));
    return { a, rufe };
  }
  const g = await starten(true);
  ok("C1 gesperrt: kein Angebot, keine Anfrage, keine Suche — Hinweis an Justin", JSON.stringify(g.rufe) === JSON.stringify(["gesperrt?", "hinweis"]), g.rufe);
  ok("C2 gesperrt: neutraler Dank, Titel wie sonst, nichts über die Sperre", g.a.status === 200 && g.a.body.danke === KS.HONORARRECHNER_DANKE_NEUTRAL.de && g.a.body.titel === V.VERKAUF_TEXTE.de.konfig.persoenlich.titel && !/sperr|kontakt/i.test(JSON.stringify(g.a.body)), g.a.body);
  const ge = await starten(true, { sprache: "en" });
  ok("C3 gesperrt, Englisch: englischer Dank", ge.a.body.danke === KS.HONORARRECHNER_DANKE_NEUTRAL.en);
  const gv = await starten(true, { interessen: ["karten"], usd: undefined });
  ok("C4 gesperrt auch ohne Kapital (Weg „Anfrage“): keine Anfrage", !gv.rufe.includes("anfrage"), gv.rufe);
  const f = await starten(false);
  ok("C5 nicht gesperrt: wie bisher (Suche, Zählen, Angebot)", JSON.stringify(f.rufe) === JSON.stringify(["gesperrt?", "vorhanden", "zaehlen", "angebot"]), f.rufe);
  const werkAlt: any = { einstellung: () => est, heuteAngelegt: async () => 0, vorhanden: async () => null, angebot: async () => ({ status: 200, body: { ok: true, art: "angebot" } }), anfrage: async () => ({ status: 200, body: { ok: true } }) };
  S.verkaufBremsenLeeren();
  const alt = await S.verkaufStarten({ ...basis, email: "alt@beispiel.example", siegel: S.verkaufSiegel(Date.now() - S.SIEGEL_MIN_MS - 1_000) }, { ip: "198.51.100.200", userAgent: "pruefstand" }, werkAlt);
  ok("C6 ältere Werkbank ohne gesperrt (andere Prüfstände) läuft wie bisher", alt.body.art === "angebot");
}

if (process.argv.includes("--db")) {
  const url = String(process.env.DATABASE_URL || "");
  if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
    console.log("\nD. übersprungen — DATABASE_URL zeigt nicht auf 127.0.0.1/localhost (nie gegen Produktion).");
    schlecht++;
  } else {
    abschnitt("D. Setzen, Finden, Türen, Aufheben (Wegwerf-DB)");
    const { sqlPool: sql } = await import("../server/lib/db-pool");
    const L = await import("../server/lib/fiaon-kontakt-sperre");
    // Wie in Produktion: die Herkunft der Werbesperre (Migration 106, idempotent).
    await sql.unsafe(readFileSync("db/migrations/106_werbesperre_quelle.sql", "utf8"));
    const { ensureSperrProtokoll } = await import("../server/lib/fiaon-kunde-aktiv").catch(() => ({ ensureSperrProtokoll: null as any }));
    if (ensureSperrProtokoll) await ensureSperrProtokoll().catch(() => {});
    const st = Date.now().toString(36);
    // Nummern je Lauf verschieden (sonst träfe eine Sperre aus einem abgebrochenen Lauf über das Telefon).
    const n7 = String(Date.now()).slice(-7);
    const nr = (vorwahl: string, plus: number) => `+49 ${vorwahl} ${String((Number(n7) + plus) % 10_000_000).padStart(7, "3")}`;
    const mail = (n: string) => `${n}-${st}@beispiel-e580.de`;
    const leitung = { id: null, name: "Leitung (Prüfstand)" };
    // Personen: P1 Interessent (nicht zahlend), P2 zahlender Kunde.
    const person = async (vn: string, email: string, tel: string) => Number(((await sql`
      INSERT INTO fiaon_persons (person_ref, first_name, last_name, primary_email, primary_phone)
      VALUES (${`E580-K-${vn}-${st}`}, ${vn}, 'Muster', ${email}, ${tel}) RETURNING id`) as any[])[0].id);
    const P1 = await person("Ina", mail("ina"), nr("151", 11));
    const P2 = await person("Zora", mail("zora"), nr("152", 22));
    await sql`INSERT INTO fiaon_applications (ref, payment_reference, person_id, first_name, last_name, email, type, payment_status)
              VALUES (${`E580-K1-${st}`}, ${`E580K1${st}`}, ${P1}, 'Ina', 'Muster', ${mail("ina")}, 'privat', 'pending'),
                     (${`E580-K2-${st}`}, ${`E580K2${st}`}, ${P2}, 'Zora', 'Muster', ${mail("zora")}, 'privat', 'paid')`;
    // Karten: F1 ohne Person (nur Mail/Telefon), F2 an P1.
    await sql`CREATE TABLE IF NOT EXISTS fiaon_firmen_leads (id SERIAL PRIMARY KEY, firma TEXT NOT NULL, ansprechpartner TEXT, telefon TEXT, email TEXT, website TEXT, ort TEXT, branche TEXT, notiz TEXT, quelle TEXT, status TEXT NOT NULL DEFAULT 'neu', zustaendig_agent_id INTEGER, wiedervorlage DATE, letzter_kontakt TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`ALTER TABLE fiaon_firmen_leads ADD COLUMN IF NOT EXISTS person_id INTEGER, ADD COLUMN IF NOT EXISTS rueckruf_um TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS rueckruf_erinnert_am TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS global_am TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS paketwunsch TEXT`;
    await sql`CREATE TABLE IF NOT EXISTS fiaon_firmen_log (id SERIAL PRIMARY KEY, firma_id INTEGER NOT NULL, agent_id INTEGER, agent_name TEXT, art TEXT NOT NULL, ergebnis TEXT, notiz TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    const karte = async (firma: string, email: string | null, tel: string | null, pid: number | null) => Number(((await sql`
      INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, email, telefon, person_id, status) VALUES (${firma}, 'Probe', ${email}, ${tel}, ${pid}, 'neu') RETURNING id`) as any[])[0].id);
    const telBau = nr("160", 33);
    const F1 = await karte(`Muster Bau ${st}`, mail("bau"), telBau, null);
    const F2 = await karte(`Ina Muster ${st}`, null, null, P1);
    const F3 = await karte(`Frei GmbH ${st}`, mail("frei"), nr("162", 44), null);

    const e1 = await L.kontaktSperreSetzen({ firmaId: F1, grundArt: "keine_rueckmeldung", grundText: "Dreimal Mailbox, nie zurückgerufen", quelle: "office" }, { id: null, name: "Erika Beispiel" });
    ok("D1 Karte ohne Person sperren → neu, Mail + Telefon als Schlüssel", e1.ok && e1.neu && e1.sperre.emailNorm === mail("bau") && e1.sperre.telefonNorm === telBau.replace(/\D/g, "").slice(-9), e1);
    const e1b = await L.kontaktSperreSetzen({ firmaId: F1, grundArt: "sonstiges", grundText: "noch einmal gesperrt", quelle: "office" }, { id: null, name: "Erika Beispiel" });
    ok("D2 zweites Setzen → keine zweite Zeile (neu: false)", e1b.ok && !e1b.neu && e1.ok && e1b.sperre.id === e1.sperre.id);
    ok("D3 Finden über Karte / Mail / Telefon", !!(await L.kontaktSperreZurKarte(F1)) && !!(await L.kontaktSperreFinden({ email: mail("bau").toUpperCase() })) && !!(await L.kontaktSperreFinden({ telefon: `0${telBau.replace(/^\+49 /, "").replace(/ /g, "-")}` })));
    ok("D4 eine andere Karte bleibt frei", !(await L.kontaktSperreZurKarte(F3)));
    const [log1] = (await sql`SELECT notiz FROM fiaon_firmen_log WHERE firma_id = ${F1} AND art = 'sperre' ORDER BY id DESC LIMIT 1`) as any[];
    ok("D5 Verlauf der Karte: Zeile mit Grund", !!log1 && /Nicht mehr kontaktieren: Keine Rückmeldung/.test(String(log1.notiz)), log1?.notiz);
    // Die Liste „Jetzt dran“: dieselbe EXISTS-Bedingung wie die Route.
    const sqlP = L.kontaktSperreSql({ firma: "f.id", person: "f.person_id", email: "f.email", telefon: "f.telefon" });
    const zeilen = (await sql.unsafe(`SELECT f.id, ${sqlP} AS g FROM fiaon_firmen_leads f WHERE f.id = ANY($1::int[])`, [[F1, F2, F3]])) as any[];
    const g = (id: number) => zeilen.find((z) => Number(z.id) === id)?.g === true;
    ok("D6 Listen-SQL: gesperrte Karte erkannt, freie nicht", g(F1) && !g(F3), zeilen);

    const e2 = await L.kontaktSperreSetzen({ personId: P1, grundArt: "psychische_belastung", grundText: "Sehr belastet, bitte keinen Anruf mehr", quelle: "office" }, { id: null, name: "Erika Beispiel" });
    const [p1] = (await sql`SELECT werbung_gesperrt_am, werbesperre_quelle, is_blocked FROM fiaon_persons WHERE id = ${P1}`) as any[];
    ok("D7 Person sperren → Werbesperre (Herkunft „mensch“) und Vertriebssperre", e2.ok && !!p1.werbung_gesperrt_am && p1.werbesperre_quelle === "mensch" && p1.is_blocked === true && e2.sperre.werbesperreGesetzt && e2.sperre.vertriebssperreGesetzt, p1);
    ok("D8 Karte der Person zeigt die Sperre (über person_id)", g(F2) || (((await sql.unsafe(`SELECT ${sqlP} AS g FROM fiaon_firmen_leads f WHERE f.id = $1`, [F2])) as any[])[0]?.g === true));
    const e3 = await L.kontaktSperreSetzen({ personId: P2, grundArt: "will_keinen_kontakt", grundText: "Will keine Anrufe mehr, nur noch schriftlich", quelle: "chef" }, leitung);
    const [p2] = (await sql`SELECT werbung_gesperrt_am, is_blocked FROM fiaon_persons WHERE id = ${P2}`) as any[];
    ok("D9 zahlender Kunde: Werbesperre ja, Vertriebssperre NIE (Regel 06.09.)", e3.ok && !!p2.werbung_gesperrt_am && p2.is_blocked !== true && e3.ok && !e3.sperre.vertriebssperreGesetzt, p2);
    const e4 = await L.kontaktSperreSetzen({ grundArt: "sonstiges", grundText: "ohne jedes Ziel gesperrt", quelle: "chef" }, leitung);
    ok("D10 ohne Ziel → 400", !e4.ok && e4.status === 400);
    const e5 = await L.kontaktSperreSetzen({ email: mail("bau"), grundArt: "x", grundText: "ungültiger Grund", quelle: "chef" }, leitung);
    ok("D11 ungültiger Grund → 400 am Feld grund", !e5.ok && e5.feld === "grund");

    // Die Mail-Tür
    const { darfAnEmpfaenger } = await import("../server/lib/fiaon-mail-frequenz");
    const t1 = await darfAnEmpfaenger(mail("bau"), "lead_followup");
    ok("D12 Mail-Tür: automatische Mail an gesperrte Adresse → nein (Kontakt-Sperre)", !t1.ok && /Kontakt-Sperre/.test(String(t1.grund)), t1);
    const t2 = await darfAnEmpfaenger(mail("bau"), "payment_confirmed");
    ok("D13 Mail-Tür: Pflichtmail geht durch", t2.ok);
    const t3 = await darfAnEmpfaenger(mail("bau"), "abo_payment_reminder");
    ok("D14 Mail-Tür: Zahlungspost aus laufendem Vertrag geht durch", t3.ok || !/Kontakt-Sperre/.test(String(t3.grund)), t3);
    const t4 = await darfAnEmpfaenger(mail("frei"), "lead_followup");
    ok("D15 Mail-Tür: freie Adresse nicht wegen einer Sperre abgelehnt", !/Kontakt-Sperre/.test(String(t4.grund ?? "")), t4);

    // Die WhatsApp-Tür (Netz ab: es geht ohnehin nichts an Meta)
    process.env.WHATSAPP_WABA_ID = "pruefstand"; process.env.WHATSAPP_PHONE_ID = "pruefstand";
    const { waSenden } = await import("../server/lib/fiaon-whatsapp");
    const waNr = telBau.replace(/ /g, "");
    const w1 = await waSenden(waNr, { vorlage: "fiaon_gl_nicht_erreicht", werte: ["Herr Muster"] }, { personId: null, von: "Mara" });
    ok("D16 WhatsApp-Tür: Vorlage an gesperrte Nummer → nein (Kontakt-Sperre)", !w1.ok && /Nicht mehr kontaktieren/.test(String(w1.grund)), w1);
    const w2 = await waSenden(waNr, { text: "Guten Tag" }, { personId: null, von: "Mara" });
    ok("D17 WhatsApp-Tür: automatischer Text → nein", !w2.ok && /Nicht mehr kontaktieren/.test(String(w2.grund)), w2);
    const w3 = await waSenden(waNr, { text: "Guten Tag" }, { personId: null, von: "Erika", handschrift: true });
    ok("D18 WhatsApp-Tür: Text eines Menschen hält die Sperre nicht an (scheitert danach an anderem)", !/Nicht mehr kontaktieren/.test(String(w3.grund ?? "")), w3);
    delete process.env.WHATSAPP_WABA_ID; delete process.env.WHATSAPP_PHONE_ID;

    // Rückruf-Erinnerung: gesperrte Karte bekommt keine, freie schon
    const bald = new Date(Date.now() + 5 * 60_000);
    await sql`UPDATE fiaon_firmen_leads SET rueckruf_um = ${bald}, rueckruf_erinnert_am = NULL WHERE id = ANY(${[F1, F3]}::int[])`;
    const { rueckrufErinnern, leadTaktVersandSetzen } = await import("../server/lib/fiaon-lead-takt");
    // Die Prüfstand-Attrappe des Lead-Takts statt Brevo: merkt die Betreffs (sonst setzt ein gescheiterter Versand die Marke zurück).
    const betreffs: string[] = [];
    leadTaktVersandSetzen(async (m) => { betreffs.push(String(m.betreff)); return { ok: true, messageId: "pruefstand" }; });
    await rueckrufErinnern(new Date()).catch(() => 0);
    leadTaktVersandSetzen(null);
    const rr = (await sql`SELECT id, rueckruf_erinnert_am FROM fiaon_firmen_leads WHERE id = ANY(${[F1, F3]}::int[])`) as any[];
    ok("D19 Rückruf-Erinnerung: gesperrte Karte nicht genommen", !rr.find((z) => Number(z.id) === F1)?.rueckruf_erinnert_am, rr);
    ok("D20 Rückruf-Erinnerung: freie Karte genommen (Mail an die Attrappe)", !!rr.find((z) => Number(z.id) === F3)?.rueckruf_erinnert_am && betreffs.some((b) => b.includes(`Frei GmbH ${st}`)), { rr, betreffs });
    ok("D20b … und keine Mail zur gesperrten Karte", !betreffs.some((b) => b.includes(`Muster Bau ${st}`)), betreffs);

    // Angebots-Anlage
    ok("D21 Angebots-Anlage: gesperrte Adresse → Satz statt Angebot", /Kein Angebot angelegt/.test(String(await L.angebotAnlageSperre({ email: mail("bau") }))));
    ok("D22 Angebots-Anlage: freie Adresse → null", (await L.angebotAnlageSperre({ email: mail("frei") })) === null);

    // Der Office-Knopf „Persönliches Angebot erstellen“ (E-578) an der gesperrten Karte: 409, kein Angebot.
    {
      const OA = await import("../server/lib/fiaon-global-angebot-office");
      const SV = await import("../server/lib/fiaon-global-verkauf");
      const est = SV.verkaufEinstellungAus(JSON.stringify({ an: true, buerginRegister: "L00000000000" }));
      const r = await OA.officeAngebotAnlegen(F1, { vonUsd: 100_000, bisUsd: 300_000, gewaehltUsd: 250_000, bundesstaat: "Delaware", anrede: "Herr",
        vorname: "Prüf", nachname: "Muster", email: mail("bau"), telefon: telBau, land: "DE" }, { id: 0, name: "Prüfstand" }, est);
      const [n] = (await sql`SELECT COUNT(*)::int AS n FROM fiaon_global_angebote WHERE lower(kunde->>'email') = ${mail("bau")}`.catch(() => [{ n: 0 }])) as any[];
      ok("D21b Office-Knopf an gesperrter Karte → 409 „Nicht mehr kontaktieren“, kein Angebot", !r.ok && r.status === 409 && /Nicht mehr kontaktieren/.test(r.error) && Number(n?.n ?? 0) === 0, r);
    }

    // Aufheben
    const a0 = await L.kontaktSperreAufheben(e2.ok ? e2.sperre.id : 0, "kurz", leitung);
    ok("D23 Aufheben ohne Grund in Worten → 400", !a0.ok && a0.status === 400);
    const a1 = await L.kontaktSperreAufheben(e2.ok ? e2.sperre.id : 0, "Hat sich selbst gemeldet und möchte wieder angerufen werden", leitung);
    const [p1b] = (await sql`SELECT werbung_gesperrt_am, is_blocked FROM fiaon_persons WHERE id = ${P1}`) as any[];
    ok("D24 Aufheben: Vertriebssperre zurück, Werbesperre bleibt (nur ein Mensch hebt sie auf)", a1.ok && p1b.is_blocked === false && !!p1b.werbung_gesperrt_am, { a1, p1b });
    const [z1] = (await sql`SELECT aufgehoben_am, aufgehoben_von_name, aufhebe_grund FROM fiaon_kontakt_sperren WHERE id = ${e2.ok ? e2.sperre.id : 0}`) as any[];
    ok("D25 Protokoll: Zeile bleibt mit aufgehoben am/von/Grund", !!z1?.aufgehoben_am && z1.aufgehoben_von_name === leitung.name && /selbst gemeldet/.test(z1.aufhebe_grund));
    const a2 = await L.kontaktSperreAufheben(e2.ok ? e2.sperre.id : 0, "noch einmal aufheben bitte", leitung);
    ok("D26 zweites Aufheben → „schon aufgehoben“", a2.ok && a2.schon === true);
    ok("D27 nach dem Aufheben findet die Person keine Sperre", !(await L.kontaktSperreFinden({ personId: P1 })));
    const liste = await L.kontaktSperrenListe({ mitAufgehobenen: true });
    ok("D28 Liste: aktive und aufgehobene getrennt", liste.aktiv.some((s) => e1.ok && s.id === e1.sperre.id) && liste.aufgehoben.some((s) => e2.ok && s.id === e2.sperre.id));

    // Aufräumen der eigenen Zeilen
    await sql`DELETE FROM fiaon_kontakt_sperren WHERE email_norm LIKE ${`%-${st}@beispiel-e580.de`} OR person_id = ANY(${[P1, P2]}::int[]) OR firma_id = ANY(${[F1, F2, F3]}::int[])`;
    await sql`DELETE FROM fiaon_firmen_log WHERE firma_id = ANY(${[F1, F2, F3]}::int[])`;
    await sql`DELETE FROM fiaon_firmen_leads WHERE id = ANY(${[F1, F2, F3]}::int[])`;
    await sql`DELETE FROM fiaon_contact_log WHERE person_id = ANY(${[P1, P2]}::int[])`.catch(() => {});
    await sql`DELETE FROM fiaon_applications WHERE person_id = ANY(${[P1, P2]}::int[])`;
    await sql`DELETE FROM fiaon_sperr_protokoll WHERE person_id = ANY(${[P1, P2]}::int[])`.catch(() => {});
    await sql`DELETE FROM fiaon_persons WHERE id = ANY(${[P1, P2]}::int[])`;
    await sql.end({ timeout: 2 }).catch(() => {});
  }
}

console.log(`\nE-580 Kontakt-Sperre: ${gut} gut, ${schlecht} schlecht`);
process.exit(schlecht ? 1 : 0);
