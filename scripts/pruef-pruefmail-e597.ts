// ═════════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-597 (18.12.2026): „PRÜFUNG STATT ANGEBOT“ — PRÜF-MAIL MIT EINEM KNOPF + FOLGETERMIN (RAUM FIRMEN)
// NUR gegen das lokale Postgres 127.0.0.1:54329 (eigene Kopie fiaon_pruefstand_…). Fährt den ECHTEN Code (officeAngebotAnlegen,
// officeAngebotMailSenden, officeAngebotFolgetermin) mit erfundenen Daten (Marke Q597, Adressen *.invalid). Netz und Mail abgeklemmt.
//   A  rein: Prüf-Mail und Kopier-Sätze (Wortwand, kein Bank-Satz, kein „Angebot“, Ergebnis-Satz, Compliance, Hotline), Blindkopie im MIME
//   B  Datenbank: Sperren der Prüf-Mail (Ref, fremde Karte, Status, Anzahl, Abstand, Mail-Anbindung) — nichts geht raus, nichts im Verlauf
//   C  Folgetermin: Werktag + Uhrzeit → rueckruf_um (Berliner Zeit), Status, Zeile im Verlauf; Fehleingaben
//   D  Quelltext: Routen mit Rechten, Office-Knöpfe, Mail über welcome@ mit Antwort-an und Blindkopie
//
//   PGSSLMODE=require createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_e597
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> \
//     DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e597 scripts/pruef-pruefmail-e597.ts
// ═════════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";

const URL = String(process.env.DATABASE_URL || "");
if (!/@127\.0\.0\.1:54329\/fiaon_pruefstand_/.test(URL)) throw new Error("Nur gegen den lokalen Prüfstand 127.0.0.1:54329/fiaon_pruefstand_…!");
process.env.CRONS = "aus";
process.env.NODE_ENV = "development";
process.env.SESSION_SECRET = process.env.SESSION_SECRET || "pruefstand";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "TWILIO_AUTH_TOKEN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "META_CAPI_TOKEN", "AIRWALLEX_API_KEY", "WHATSAPP_TOKEN",
  "GOOGLE_SERVICE_ACCOUNT_JSON", "GOOGLE_SA_KEY"]) delete process.env[k];

const sql = postgres(URL, { ssl: "require", max: 2, onnotice: () => {} });
const M = "q597";
const AG = 99597;
const AGENT = { id: AG, name: "Prüf Daniel E597" };
const mail = (x: string) => `kunde-${x}@${M}.invalid`;

const netz: string[] = [];
globalThis.fetch = (async (url: any) => { netz.push(String(url).split("?")[0]); return new Response("blockiert", { status: 599 }); }) as any;
const logOrig = console.log.bind(console);
for (const k of ["log", "warn", "error"] as const) console[k] = (..._a: unknown[]) => {};

let fehler = 0; let gut = 0;
const ok = (name: string, bed: unknown, info: unknown = "") => {
  if (bed) gut++; else fehler++;
  logOrig(`${bed ? "  ok  " : "  ROT "} ${name}${!bed && info !== "" ? `  — ${typeof info === "string" ? info : JSON.stringify(info).slice(0, 600)}` : ""}`);
};
const titel = (t: string) => logOrig(`\n── ${t} ${"─".repeat(Math.max(0, 96 - t.length))}`);
const berlinTag = (versatz = 0) => new Date(Date.now() + versatz * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
const lies = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

process.env.GLOBAL_VERKAUF = JSON.stringify({ an: true, buerginRegister: "PRUEF597X", buerginAktiv: true, buerginStandAm: berlinTag(), kursUsdJeEur: 1.0711, kursDatum: berlinTag(-1), team: [], tagesGrenze: 25, selbstMaxUsd: 950_000 });

async function aufraeumen() {
  const ang = (await sql`SELECT id FROM fiaon_global_angebote WHERE lower(kunde->>'email') LIKE ${`%@${M}.invalid`}`.catch(() => [])) as any[];
  const ids = ang.map((r) => Number(r.id));
  if (ids.length) {
    await sql`DELETE FROM fiaon_global_angebot_teile WHERE angebot_id = ANY(${ids})`.catch(() => {});
    await sql`DELETE FROM fiaon_global_angebote WHERE id = ANY(${ids})`;
  }
  const karten = ((await sql`SELECT id FROM fiaon_firmen_leads WHERE firma LIKE ${"Q597 %"}`) as any[]).map((r) => Number(r.id));
  if (karten.length) {
    await sql`DELETE FROM fiaon_firmen_log WHERE firma_id = ANY(${karten})`;
    await sql`DELETE FROM fiaon_firmen_leads WHERE id = ANY(${karten})`;
  }
  await sql`DELETE FROM fiaon_mail_log WHERE empfaenger LIKE ${`%@${M}.invalid`}`.catch(() => {});
}
async function karte(x: string): Promise<number> {
  const [r] = (await sql`
    INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, telefon, email, quelle, status)
    VALUES (${`Q597 Prüf ${x} GmbH`}, ${`Prüf ${x.toUpperCase()} Mustermann`}, '+49 30 5550597', ${mail(x)}, 'pruefstand', 'neu')
    RETURNING id`) as any[];
  return Number(r.id);
}
const eingabe = (x: string) => ({
  vonUsd: 100_000, bisUsd: 300_000, gewaehltUsd: 250_000, bundesstaat: "Delaware",
  anrede: "Herr", vorname: "Prüf", nachname: `Mustermann-${x.toUpperCase()}`, email: mail(x), telefon: "+49 30 5550597", land: "DE",
});

async function main() {
  const O = await import("../shared/fiaon-global-angebot-office");
  const { wandPruefen } = await import("../shared/fiaon-wortverbote");
  const { radarBankVorbehalt } = await import("../shared/fiaon-radar");
  const G = await import("../server/lib/fiaon-gmail");

  // ═════════════════════════════════════════════════════════════════════════
  titel("A  Rein: Prüf-Mail, Kopier-Sätze, Blindkopie");
  const link = "https://fiaon.com/business/angebot/X.1.y";
  const pm = O.officePruefMail({ anrede: "Herr", vorname: "Prüf", nachname: "Muster" },
    { ref: "FIAON-IA-CABCDEF", link, gueltigBis: "2026-12-24", rahmen: { vonUsd: 100_000, bisUsd: 300_000, gewaehltUsd: 250_000 }, bundesstaat: "Delaware" },
    { name: "Prüf Daniel", rolle: "Gesellschafter · Leitung Vertrieb", telefon: "+49 89 41434379" });
  const pmFrau = O.officePruefMail({ anrede: "Frau", vorname: "Prüf", nachname: "Muster" },
    { ref: "FIAON-IA-CABCDEF", link, gueltigBis: "2026-12-24", rahmen: null, bundesstaat: "" }, { name: "Prüf Flo", rolle: null, telefon: "+49 89 41434379" });
  ok("A1 Betreff und Titel: „Ihr Vorhaben zur Prüfung“", pm.betreff === "Ihr Vorhaben zur Prüfung — FIAON Global (FIAON-IA-CABCDEF)" && pm.titel === "Ihr Vorhaben zur Prüfung", pm.betreff);
  ok("A1 Anrede (Herr/Frau), Dank fürs Telefonat, schwarz auf weiß", pm.absaetze[0].startsWith("Sehr geehrter Herr Muster, vielen Dank für unser Telefonat") && pmFrau.absaetze[0].startsWith("Sehr geehrte Frau Muster,")
    && /schwarz auf weiß/.test(pm.absaetze[0]), pm.absaetze[0]);
  ok("A1 Weg: „Prüfung starten“, positiv → Vertrag steht, nichts weiter tun, vorher nichts zahlen", pm.text.includes("„Prüfung starten“") && /damit steht Ihr Vertrag/.test(pm.text) && /nichts weiter tun/.test(pm.text) && /vorher zahlen Sie nichts/.test(pm.text));
  ok("A1 Compliance mit Vorrang + Geschäftsführung, Ergebnis „meist … Stunden, sonst ein bis drei Werktage — persönlich von mir“",
    /mit Vorrang an unsere Compliance/.test(pm.text) && /Geschäftsführung/.test(pm.text) && /meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen — persönlich von mir/.test(pm.text));
  ok("A1 Eckdaten: Rahmen zur Wahl, vorgewählt, Bundesstaat, Ansprechpartner mit Rolle, reserviert bis", pm.daten.some((d) => d.wert === "100.000 US-$ bis 300.000 US-$")
    && pm.daten.some((d) => d.label === "Vorgewählt" && d.wert === "250.000 US-$") && pm.daten.some((d) => d.wert === "in Delaware")
    && pm.daten.some((d) => d.wert === "Prüf Daniel · Gesellschafter · Leitung Vertrieb") && pm.daten.some((d) => d.wert === "24.12.2026"), pm.daten);
  ok("A1 ohne Rahmen/Bundesstaat: keine leeren Zeilen", pmFrau.daten.every((d) => d.wert.trim() && !/^in $/.test(d.wert)) && pmFrau.daten.length === 2, pmFrau.daten);
  ok("A1 Text-Teil: Link, Hotline, Fußnote „persönlich“, Unterschrift", pm.text.includes(link) && pm.text.includes("+49 89 41434379") && /nur für Sie bestimmt/.test(pm.text) && pm.signaturText.startsWith("Prüf Daniel"));
  const kop = O.officeAngebotKopie({ anrede: "Herr", vorname: "Prüf", nachname: "Muster" }, { ref: "FIAON-IA-CABCDEF", link, gueltigBis: "2026-12-24" }, "Prüf Daniel");
  ok("A2 WhatsApp: Dank fürs Telefonat, Prüfungsseite, Compliance, Ergebnis-Satz, reserviert bis", kop.whatsapp.startsWith("Guten Tag Herr Muster,") && /vielen Dank für unser Telefonat/.test(kop.whatsapp)
    && /Prüfungsseite/.test(kop.whatsapp) && /Compliance/.test(kop.whatsapp) && /drei Werktagen/.test(kop.whatsapp) && /24\.12\.2026/.test(kop.whatsapp), kop.whatsapp);
  const alles = [pm.betreff, pm.preheader, pm.titel, pm.text, pmFrau.text, kop.whatsapp, kop.mailBetreff, kop.mailText].join("\n");
  const verboten: [RegExp, string][] = [[/\bbis zu\b/i, "„bis zu“"], [/garantiert|Garantie/i, "Garantie"], [/Festpreis|Einmalpreis/i, "Festpreis"], [/unverbindlich|keine Zusage/i, "Angst-Satz"],
    [/(Bank|Institut)\w* entscheidet|entscheidet (die|das) (Bank|Institut)/i, "Bank-Satz"], [/\bdu\b|\bdein/i, "Du-Form"], [/kostenlos|Beratung/i, "kostenlos/Beratung"],
    [/Angebot/, "„Angebot“ (E-597: Prüfung statt Angebot)"], [/zahlungspflichtig/i, "„zahlungspflichtig“"]];
  for (const [w, was] of verboten) ok(`A3 Kundentexte ohne ${was}`, !w.test(alles), alles.match(w)?.[0]);
  ok("A3 Wortwand leer, kein Bank-Vorbehalt", wandPruefen(alles).length === 0 && radarBankVorbehalt(alles) === null, { wand: wandPruefen(alles), bank: radarBankVorbehalt(alles) });
  ok("A3 Ergebnis-Satz neutral (Seite/Eingangsmail) ohne „von mir“", /persönlich von Ihrem Ansprechpartner\.$/.test(O.pruefErgebnisSatz("ansprech")));
  const roh = (b64: string) => Buffer.from(b64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
  const mitBcc = roh(G.mimeNeu({ von: "welcome@fiaon.com", an: mail("x"), betreff: "T", text: "t", html: "<p>t</p>", blindKopie: "daniel@fiaon.com" }));
  const ohneBcc = roh(G.mimeNeu({ von: "welcome@fiaon.com", an: mail("x"), betreff: "T", text: "t", html: "<p>t</p>" }));
  const boese = roh(G.mimeNeu({ von: "welcome@fiaon.com", an: mail("x"), betreff: "T", text: "t", html: "<p>t</p>", blindKopie: "a@b.de\r\nBcc: x@y.de" }));
  ok("A4 MIME: Blindkopie nur wenn gesetzt, nie mit Zeilenumbruch eingeschmuggelt", /\r\nBcc: daniel@fiaon\.com\r\n/.test(mitBcc) && !/Bcc:/.test(ohneBcc) && !/Bcc:/.test(boese), { mitBcc: mitBcc.slice(0, 200) });

  // ═════════════════════════════════════════════════════════════════════════
  titel("B  Datenbank: Sperren der Prüf-Mail (nichts geht raus)");
  const A = await import("../server/lib/fiaon-global-angebot");
  await A.ensureAngebotTabellen();
  await aufraeumen();
  const L = await import("../server/lib/fiaon-global-angebot-office");
  // Die Spalten legt ensureFirmen() der Route an (Produktion hat sie) — hier für die Kopie nachziehen.
  await sql`ALTER TABLE fiaon_firmen_leads ADD COLUMN IF NOT EXISTS rueckruf_um TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS rueckruf_erinnert_am TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS letzter_kontakt TIMESTAMPTZ`;
  const kA = await karte("a"); const kB = await karte("b");
  await sql`UPDATE fiaon_firmen_leads SET status = 'kein_interesse' WHERE id = ${kA}`; // E-669: geschlossene Karte
  const r1 = await L.officeAngebotAnlegen(kA, eingabe("a"), AGENT);
  { const [k] = (await sql`SELECT status FROM fiaon_firmen_leads WHERE id = ${kA}`) as any[]; ok("E-669: Prüfungsseite angelegt öffnet die Karte wieder", k.status === "in_arbeit", k.status); }
  ok("B0 Prüfungsseite angelegt (Hinweis nennt „Per E-Mail senden“)", r1.ok && /Per E-Mail senden/.test((r1 as any).hinweis), r1);
  const ref = (r1 as any).ref as string;
  const logZahl = async (k: number) => Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_firmen_log WHERE firma_id = ${k} AND ergebnis = 'pruefmail'`) as any[])[0].n);
  const e1 = await L.officeAngebotMailSenden(kA, "kein-ref", AGENT);
  const e2 = await L.officeAngebotMailSenden(kA, "FIAON-IA-CZZZZZZ", AGENT);
  const e3 = await L.officeAngebotMailSenden(kB, ref, AGENT);
  ok("B1 falsche Nummer 400, unbekannt 404, fremde Karte 409", !e1.ok && e1.status === 400 && !e2.ok && e2.status === 404 && !e3.ok && e3.status === 409 && /nicht zu dieser Karte/.test((e3 as any).error), { e1, e2, e3 });
  const e4 = await L.officeAngebotMailSenden(kA, ref, AGENT);
  ok("B2 ohne Mail-Anbindung: 502, ehrliche Meldung (WhatsApp als Weg), nichts im Verlauf", !e4.ok && e4.status === 502 && /WhatsApp/.test((e4 as any).error) && (await logZahl(kA)) === 0, e4);
  await sql`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz) VALUES (${kA}, ${AG}, ${AGENT.name}, 'mail', 'pruefmail', ${`Prüf-Mail ${ref} an x gesendet`})`;
  const e5 = await L.officeAngebotMailSenden(kA, ref, AGENT);
  ok("B3 Doppelklick: eben gesendet → 429 (zwei Minuten)", !e5.ok && e5.status === 429 && /zwei Minuten/.test((e5 as any).error), e5);
  await sql`UPDATE fiaon_firmen_log SET created_at = NOW() - INTERVAL '10 minutes' WHERE firma_id = ${kA} AND ergebnis = 'pruefmail'`;
  for (let i = 0; i < 2; i++) await sql`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz, created_at) VALUES (${kA}, ${AG}, ${AGENT.name}, 'mail', 'pruefmail', ${`Prüf-Mail ${ref} an x gesendet`}, NOW() - INTERVAL '5 minutes')`;
  const e6 = await L.officeAngebotMailSenden(kA, ref, AGENT);
  ok("B4 höchstens drei Sendungen je Prüfungsseite → 429 mit „anrufen oder WhatsApp“", !e6.ok && e6.status === 429 && /3-mal/.test((e6 as any).error), e6);
  await sql`DELETE FROM fiaon_firmen_log WHERE firma_id = ${kA} AND ergebnis = 'pruefmail'`;
  await sql`UPDATE fiaon_global_angebote SET status = 'abgelaufen' WHERE angebot_ref = ${ref}`;
  const e7 = await L.officeAngebotMailSenden(kA, ref, AGENT);
  ok("B5 nicht mehr offen → 409", !e7.ok && e7.status === 409 && /nur, solange es offen ist/.test((e7 as any).error), e7);
  await sql`UPDATE fiaon_global_angebote SET status = 'offen' WHERE angebot_ref = ${ref}`;
  const mailLog = Number(((await sql`SELECT COUNT(*)::int AS n FROM fiaon_mail_log WHERE empfaenger LIKE ${`%@${M}.invalid`}`) as any[])[0].n);
  ok("B6 keine Mail, kein Netzaufruf, kein Mailprotokoll bei gesperrtem Versand", mailLog === 0 && netz.filter((u) => /gmail|googleapis|brevo/.test(u)).length === 0, { mailLog, netz });

  // ═════════════════════════════════════════════════════════════════════════
  titel("C  Folgetermin");
  const werktag = (() => { for (let i = 1; i < 8; i++) { const t = berlinTag(i); const w = new Date(`${t}T12:00:00Z`).getUTCDay(); if (w !== 0 && w !== 6) return t; } return berlinTag(1); })();
  const f0 = await L.officeAngebotFolgetermin(kA, "", "10:00", AGENT);
  const f1 = await L.officeAngebotFolgetermin(kA, werktag, "", AGENT);
  const f2 = await L.officeAngebotFolgetermin(kA, berlinTag(-1), "10:00", AGENT);
  ok("C1 ohne Tag, ohne Uhrzeit, gestern → 400", !f0.ok && f0.status === 400 && !f1.ok && f1.status === 400 && !f2.ok && f2.status === 400, { f0, f1, f2 });
  const f3 = await L.officeAngebotFolgetermin(kA, werktag, "10:00", AGENT);
  const [k3] = (await sql`SELECT status, wiedervorlage::text AS wv, to_char(rueckruf_um AT TIME ZONE 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') AS um, rueckruf_erinnert_am FROM fiaon_firmen_leads WHERE id = ${kA}`) as any[];
  ok("C2 eingetragen: 10:00 Berliner Zeit am Werktag, Wiedervorlage, Erinnerung offen", f3.ok && k3.um === `${werktag} 10:00` && k3.wv === werktag && k3.status === "wiedervorlage" && k3.rueckruf_erinnert_am === null, { f3, k3 });
  const [z3] = (await sql`SELECT notiz FROM fiaon_firmen_log WHERE firma_id = ${kA} AND ergebnis = 'folgetermin' ORDER BY id DESC LIMIT 1`) as any[];
  ok("C3 Zeile im Verlauf der Karte („Folgetermin nach der Prüf-Mail — Rückruf vereinbart …“)", /^Folgetermin nach der Prüf-Mail — Rückruf vereinbart: .*10:00 Uhr$/.test(String(z3?.notiz ?? "")), z3);

  // ═════════════════════════════════════════════════════════════════════════
  titel("D  Quelltext");
  const route = lies("server/routes/fiaon-firmen.ts");
  const mailRoute = route.slice(route.indexOf('"/agent/firmen/:id/angebot/mail"'), route.indexOf('"/agent/firmen/:id/angebot/folgetermin"'));
  ok("D1 Route Prüf-Mail: angeboteDarf + Ansicht gesperrt + no-store", /angeboteDarf\(req\)/.test(mailRoute) && /req\.agent\?\.ansicht/.test(mailRoute) && /no-store/.test(mailRoute));
  ok("D1 Route Folgetermin: Ansicht gesperrt", /"\/agent\/firmen\/:id\/angebot\/folgetermin"[\s\S]{0,400}req\.agent\?\.ansicht/.test(route));
  const lib = lies("server/lib/fiaon-global-angebot-office.ts");
  ok("D2 Versand über welcome@ (Gmail), Absender = Gesprächsperson, Antwort-an + Blindkopie, Bank-Wand vor dem Versand",
    /neueMailSendenMitFaden\("welcome@fiaon\.com"/.test(lib) && /vonName/.test(lib) && /antwortAn: \{ email: antwortAdresse/.test(lib) && /blindKopie:/.test(lib)
    && lib.indexOf("radarBankVorbehalt(M.text)") < lib.indexOf('neueMailSendenMitFaden("welcome@fiaon.com"'));
  const seite = lies("client/src/pages/agent/firmen-angebot.tsx");
  ok("D3 Office: „Per E-Mail senden“, „Ist die Mail angekommen?“, „Folgetermin eintragen“, Kopieren nur als Zweitweg",
    /"Per E-Mail senden"/.test(seite) && /Ist die Mail angekommen\?/.test(seite) && /Folgetermin eintragen/.test(seite) && /Zweitweg: Link oder WhatsApp-Text kopieren/.test(seite));

  await aufraeumen();
  await sql.end();
  logOrig(`\n${fehler ? "ROT" : "GRÜN"} — ${gut} ok, ${fehler} rot`);
  process.exit(fehler ? 1 : 0);
}
main().catch(async (e) => { logOrig("ABBRUCH", e); try { await sql.end(); } catch { /* */ } process.exit(2); });
