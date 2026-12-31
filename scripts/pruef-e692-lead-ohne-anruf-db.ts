// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-692 (31.12.2026), Teil 2: LEADS NUR NOCH ÜBER E-MAIL UND WHATSAPP — der ganze Weg mit Datenbank
//
// Je Regel ein echter Durchlauf und die Gegenprobe: der Eingang (keine Anruf-Aufgabe, keine Lead-Meldung, keine Leiter), Hilfe-Wunsch
// → Aufgabe, keine eigene Prüfungsseite → Aufgabe, das Sicherheitsnetz, die Absage, Dialer/Startseite/Raum Firmen, Übersicht und Wächter,
// der Schalter in beiden Stellungen, das Aufräumen der alten Aufgaben (trocken und echt).
//
// Nur gegen eine örtliche Prüf-Datenbank (127.0.0.1), nur mit CRONS=aus; jeder Versand ist eine Attrappe. Nur erfundene Menschen.
//   CRONS=aus DATABASE_URL=postgresql://…@127.0.0.1:…/…pruefstand… node_modules/.bin/tsx scripts/pruef-e692-lead-ohne-anruf-db.ts
// Die reinen Regeln und Sätze prüft scripts/pruef-e692-lead-ohne-anruf.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";

if (!/@127\.0\.0\.1[:/].*pruefstand/.test(process.env.DATABASE_URL ?? "") || String(process.env.CRONS).toLowerCase() !== "aus") {
  console.error("ABBRUCH: nur mit der örtlichen Prüf-Datenbank (127.0.0.1, …pruefstand…) und CRONS=aus."); process.exit(3);
}
// Erfundene Angaben, damit eine Prüfungsseite entstehen kann (wie pruef-pruefmail-e597). Vor den Importen: Der Motor liest sie beim Start.
process.env.GLOBAL_VERKAUF = JSON.stringify({ an: true, buerginRegister: "PRUEF692X", buerginAktiv: true, kursUsdJeEur: 1.0711, kursDatum: "2026-12-29", team: [], tagesGrenze: 200, selbstMaxUsd: 950000 });

let gut = 0, rot = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else rot++; console.log(`${b ? "✓" : "✗ ROT"} ${t}`); };
const gleich = (ist: unknown, soll: unknown, t: string) => ok(JSON.stringify(ist) === JSON.stringify(soll), JSON.stringify(ist) === JSON.stringify(soll) ? t : `${t} — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`);
const abschnitt = (t: string) => console.log(`\n── ${t} ──`);

const { sqlPool: q } = await import("../server/lib/db-pool");
const G = await import("../server/lib/fiaon-global-termin"), T = await import("../server/lib/fiaon-lead-takt"), O = await import("../server/lib/fiaon-lead-ohne-anruf");
const LP = await import("../server/lib/fiaon-global-lead-post"), LW = await import("../server/lib/fiaon-lead-weg"), SP = await import("../server/lib/fiaon-lead-selbst-pruefung");
const E = await import("../server/lib/fiaon-pruef-erinnerung"), D = await import("../server/lib/fiaon-lead-dossier"), MB = await import("../server/lib/fiaon-mara-business");
const DI = await import("../server/lib/fiaon-global-dialer"), ST = await import("../server/lib/fiaon-global-start");
const { OHNE_ANRUF_GRUND, OHNE_ANRUF_GRUND_WA } = await import("../shared/fiaon-lead-ohne-anruf");
const { LEAD_TAKT_SCHLUESSEL: TS } = await import("../shared/fiaon-lead-takt");
const { isoPlus, istWerktag } = await import("../shared/fiaon-global-lead-texte"), { berlinZeit } = await import("../shared/fiaon-global-lead");
const { feiertagDE } = await import("../server/lib/fiaon-lead-takt-regeln"), { berlinZeitpunkt } = await import("../server/lib/fiaon-time");

// ═══════════════════════════════════════════════════════════════════════════
// 0. Aufbau: Testkonten, Schalter, Attrappen
// ═══════════════════════════════════════════════════════════════════════════
const K = randomBytes(3).toString("hex"), DOM = `e692-${K}.example`, MELDE = `e692-${K}@fiaon.com`;
const mail = (n: number) => `lead${n}@${DOM}`, nummer = (n: number) => `+49152${String(parseInt(K, 16) % 100000).padStart(5, "0")}${String(n).padStart(3, "0")}`;
const setze = (k: string, v: string | null) => v === null ? q`DELETE FROM fiaon_settings WHERE key = ${k}` : q`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${k}, ${v}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Was hinausginge: Lead-Meldungen, Erinnerungen und Übersichten (team), Mails aus js@ an Leads (post). */
const team: any[] = [], post: any[] = []; let zustandBeimVersand: ((an: string) => Promise<void>) | null = null;
T.leadTaktVersandSetzen(async (m: any) => { team.push(m); return { ok: true, messageId: `<e692-${K}-${team.length}@example.com>` }; });
LW.leadWegVersandSetzen(async () => ({ ok: true, messageId: null })); D.dossierVersandSetzen(async () => ({ ok: true, messageId: null }));
LP.leadPostGmailSetzen({
  senden: async (p: string, i: any) => { await zustandBeimVersand?.(i.an); post.push({ p, ...i }); return { id: `n${Date.now()}${post.length}`, threadId: `t${Date.now()}${post.length}` }; },
  schonGeschrieben: async () => false, gesendetSuchen: async () => null, suchen: async () => [], absender: async () => ({ name: "Justin Schwarzott", signaturHtml: "<p>Justin</p>", signaturText: "Justin" }),
} as any);

const konto = async (wer: string, rolle: string) => Number(((await q`INSERT INTO fiaon_agents (name, first_name, email, active, is_test_account, rolle) VALUES (${`Pruef ${wer}`}, ${wer}, ${`${wer.toLowerCase()}-${K}@example.com`}, TRUE, FALSE, ${rolle}) RETURNING id`) as any[])[0].id);
const KAL = await konto("Kalender", "agent"), VERTRIEB = await konto("Vertrieb", "agent"), VERTRETUNG = await konto("Vertretung", "vertriebsleiter"), LEITUNG = await konto("Leitung", "admin");
for (const wt of [1, 2, 3, 4, 5]) await q`INSERT INTO fiaon_agent_verfuegbarkeit (agent_id, wochentag, von, bis, aktiv) VALUES (${KAL}, ${wt}, '07:00', '20:00', TRUE)`;
for (const [k, v] of Object.entries({
  gruender_termin_agent_id: String(KAL), global_zustaendig_agent_id: String(VERTRIEB), global_vertretung_agent_id: String(VERTRETUNG), global_termin_pro_tag: "8", global_lead_meldung_an: MELDE, lead_mail_karte_an: "aus",
  lead_dossier_an: "0", mara_business_an: "1", global_kalender_agent_id: null, global_lead_pro_tag: null, global_kalender_gesamt_pro_tag: null, lead_uebersicht_tag: null, [TS.taktAn]: null, [TS.meldungT1An]: null, [TS.uebersichtAn]: null, [TS.anrufNeuAn]: null,
})) await setze(k, v);
await (await import("../server/lib/fiaon-meta-leads")).metaTabellen(); await D.leadDossierSchema(); await LW.leadWegSchema(); await LP.leadPostSchema();
await (await import("../server/lib/fiaon-global-gespraech")).ensureGlobalGespraechSpalten(); await (await import("../server/lib/fiaon-meta-kosten")).kostenTabelle(); await T.leadTaktBereit();
await E.erinnerungSchema(); await E.erinnerungSchalten(true); await SP.selbstPruefungSchalten(true); await LP.leadPostSchalten("willkommen", true); await LP.leadPostSchalten("nachfass", false);
await q.unsafe(readFileSync(new URL("../db/migrations/134_global_notizen.sql", import.meta.url), "utf8")); // steht im Betrieb längst, fehlt in älteren Vorlagen
await setze(TS.ab, new Date(Date.now() - 3_600_000).toISOString()); await setze("lead_global_mails_ab", new Date(Date.now() - 3_600_000).toISOString());
/** Alles, was die Vorlage an Altbestand mitbringt, aus dem Blick: Hier zählen nur die eigenen Leads. */
await q`UPDATE fiaon_anfragen SET ist_test = TRUE`; await q`DELETE FROM fiaon_pruef_erinnerung`; await q`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen' WHERE status IN ('offen', 'abgelaufen')`;

const ANTW = [
  { schluessel: "vorhaben", frage: "Was planen Sie?", antwort: "Weg zum Kapital", code: "vorhaben_1" },
  { schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen möchten Sie erreichen?", antwort: "100.000 $ – 250.000 $", code: "kapitalrahmen_ziel_2" },
  { schluessel: "wann_starten", frage: "Wann möchten Sie starten?", antwort: "Sofort", code: "wann_starten_1" },
];
type Weg = "meta" | "website" | "whatsapp";
/** Ein Nachname ohne Ziffern — mit Ziffer taugt er nicht für den Vertrag, dann gibt es keine Prüfungsseite. */
const nach = (n: number) => `Muster${[...String(n)].map((z) => "abcdefghij"[Number(z)]).join("")}`;
const kontakt = (n: number, x: { sprache?: "de" | "en"; land?: string; telefon?: string } = {}) => ({ name: `Lea ${nach(n)}`, vorname: "Lea", nachname: nach(n), firma: `Prüfwerk ${K} ${n} GmbH`, email: mail(n), telefon: x.telefon ?? nummer(n), paket: null, paketText: null, land: x.land ?? "DE", sprache: x.sprache ?? "de" });
/** Ein neuer Lead über den echten Eingang. */
const eingang = async (n: number, weg: Weg = "meta", x: { sprache?: "de" | "en"; land?: string; telefon?: string; wunschzeit?: string; text?: string; empfehlung?: boolean } = {}) => {
  const r = await G.globalAnfrageAnnehmen({
    kontakt: kontakt(n, x) as any, wunschzeit: x.wunschzeit ?? null, text: x.text ?? "Anfrage über das Formular", ip: weg === "meta" ? "meta-sofortformular" : `198.51.100.${n % 250}`, empfehlung: x.empfehlung,
    ...(weg === "meta" ? { herkunft: { wo: "das Meta-Sofortformular (Instagram/Facebook)", quelle: "meta", autor: "Meta-Sofortformular" }, lead: { kanal: "meta" as const, antworten: ANTW as any, weg: "meta_webhook", metaErstellt: new Date().toISOString() } }
      : weg === "whatsapp" ? { herkunft: { wo: "WhatsApp", quelle: "whatsapp", autor: "Mara (WhatsApp)" } } : {}),
  });
  if (weg === "meta") await q`INSERT INTO fiaon_lead_dossier (anlass, anlass_id, anfrage_id, antworten) VALUES ('anfrage', ${r.anfrageId}, ${r.anfrageId}, ${q.json(ANTW as any)}) ON CONFLICT DO NOTHING`;
  await warte(250); // der angestoßene Vermerk (nie abgewartet)
  return r.anfrageId;
};
const aufgabe = async (id: number, art = "anfrage") => ((await q`SELECT id, titel, text, status, ergebnis, zustaendig_agent_id, faellig_am::text AS faellig, link FROM fiaon_betreiber_todos WHERE schluessel = ${`global-${art}:${id}`}`) as any[])[0] ?? null;
const karte = async (n: number) => ((await q`SELECT id, status, wiedervorlage::text AS wv, rueckruf_um FROM fiaon_firmen_leads WHERE LOWER(email) = ${mail(n)} ORDER BY id LIMIT 1`) as any[])[0] ?? null;
const verlauf = async (n: number): Promise<any[]> => (await q`SELECT ergebnis, notiz FROM fiaon_firmen_log WHERE firma_id = ${(await karte(n))?.id ?? 0} ORDER BY id`) as any[];
const takt = async (id: number) => ((await q`SELECT * FROM fiaon_lead_takt WHERE anfrage_id = ${id}`) as any[])[0] ?? null;
/** Der Lead ist vor `h` Stunden gekommen (Anfrage und Takt-Zeile) — gerechnet ab `bezug`. */
const vorStunden = async (id: number, h: number, bezug: Date = new Date()) => { const am = new Date(bezug.getTime() - h * 3_600_000); await q`UPDATE fiaon_anfragen SET created_at = ${am} WHERE id = ${id}`; await q`UPDATE fiaon_lead_takt SET eingang_am = ${am}, ohne_anruf_am = CASE WHEN ohne_anruf_am IS NULL THEN NULL ELSE ${am}::timestamptz END WHERE anfrage_id = ${id}`; };
/** Seine Prüf-Mail geht hinaus und der Erinnerungsplan beginnt — derselbe Weg wie im Betrieb (lead_post, dann pruef_erinnerung), 21 Minuten nach dem Eingang. */
const pruefMail = async (id: number) => { const r = await LP.willkommenSenden(id, { jetzt: new Date(Date.now() + 21 * 60_000) }); await E.erinnerungAufnehmen(new Date(Date.now() - 3_600_000).toISOString()); return r; };
const anrufNeu = (an: boolean | null) => setze(TS.anrufNeuAn, an === null ? null : an ? "1" : "0");

// Ein Werktag nach heute — für alles, was nur in der Dienstzeit läuft.
let TAG = isoPlus(berlinZeit(new Date()).iso, 1); while (!istWerktag(TAG, feiertagDE)) TAG = isoPlus(TAG, 1);
const um = (std: number, min = 0) => berlinZeitpunkt(TAG, std * 60 + min);

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 2: Neuer Lead mit eigener Prüfung → keine Anruf-Aufgabe, keine Lead-Meldung, keine Leiter");
const L1 = await eingang(1);
{
  const k = await karte(1), v = await verlauf(1), t = await takt(L1);
  gleich(await aufgabe(L1), null, "keine Aufgabe „bittet um einen Anruf“");
  ok(k && k.status === "in_arbeit" && k.wv === null, `die Karte im Raum Firmen entsteht, ohne Wiedervorlage (${k?.status}, ${k?.wv})`);
  ok(v.some((z) => z.ergebnis === "anfrage" && /Zuerst die Prüfung/.test(z.notiz) && /Du musst nicht anrufen/.test(z.notiz)) && !v.some((z) => /Bittet um einen Anruf/.test(z.notiz)), "der Verlauf sagt verständlich: zuerst die Prüfung, kein Anruf nötig");
  ok(t?.t1_status === "nicht_noetig" && t.t1_grund === OHNE_ANRUF_GRUND && !!t.ohne_anruf_am && !t.anruf_ab, `der Vermerk steht an der Takt-Zeile („${t?.t1_grund}“)`);
  { const r = await T.t1Senden(L1); ok(r.ergebnis !== "gesendet" && !team.length, `keine Lead-Meldung „bitte in 15 Minuten anrufen“ (${r.ergebnis})`); }
  await vorStunden(L1, 2.5, um(12)); gleich([await T.eskalationenPruefen(um(12)), team.length, await aufgabe(L1, "rueckruf")], [0, 0, null], "nach 2,5 Dienststunden: keine Erinnerung, kein Rückruf für die Vertretung, keine Mail ans Team");
  await vorStunden(L1, 0);
}
{
  const r = await pruefMail(L1), m = post.find((x) => x.an === mail(1));
  ok(r.ergebnis === "gesendet" && /Prüfung/.test(m?.betreff ?? ""), `die Prüf-Mail geht hinaus („${m?.betreff}“, ${r.ergebnis}${r.grund ? `, ${r.grund}` : ""})`);
  gleich(await aufgabe(L1), null, "auch danach keine Anruf-Aufgabe");
  const p = await O.pruefungZuLead({ anfrageId: L1 }); ok(p?.laeuft === true && /^\d{4}-\d{2}-\d{2}$/.test(p.bis ?? ""), `die Prüfung läuft (bis ${p?.bis})`);
}
{ // Meldet er sich noch einmal, bleibt es dabei.
  const id = await eingang(1); const t = await takt(id);
  ok(!(await aufgabe(id)) && t?.t1_status === "nicht_noetig" && (await verlauf(1)).some((z) => /noch einmal gemeldet/.test(z.notiz)), "dieselbe Person schickt das Formular noch einmal: weiter keine Aufgabe");
  await q`UPDATE fiaon_anfragen SET ist_test = TRUE WHERE id = ${id}`;
}

abschnitt("Regel 9: Schalter „Anruf bei neuen Leads“ AN → alles wie bis 31.12.2026");
await anrufNeu(true); team.length = 0;
const L2 = await eingang(2);
{
  const a = await aufgabe(L2), k = await karte(2);
  ok(a && /bittet um einen Anruf$/.test(a.titel) && Number(a.zustaendig_agent_id) === VERTRIEB, `die Aufgabe entsteht („${a?.titel}“)`);
  ok(k?.status === "wiedervorlage" && !!k.wv && (await verlauf(2)).some((z) => /Bittet um einen Anruf/.test(z.notiz)), "die Karte steht auf Wiedervorlage heute, der Verlauf sagt „Bittet um einen Anruf“");
  gleich([(await T.t1Senden(L2)).ergebnis, team.length], ["gesendet", 1], "die Lead-Meldung geht hinaus");
  await q`UPDATE fiaon_lead_takt SET eingang_am = ${um(9)} WHERE anfrage_id = ${L2}`; await q`UPDATE fiaon_anfragen SET created_at = ${um(9)} WHERE id = ${L2}`;
  gleich([await T.eskalationenPruefen(um(9, 15)), /LEAD WARTET SEIT 15 MIN/.test(String(team[1]?.text))], [1, true], "nach 15 Minuten die erste Erinnerung");
  await q`UPDATE fiaon_anfragen SET created_at = NOW() WHERE id = ${L2}`; await q`UPDATE fiaon_lead_takt SET eingang_am = NOW() WHERE anfrage_id = ${L2}`;
}
gleich((await O.pruefungenLesen()).jeFirma.size, 0, "mit dem Schalter AN gibt es keine ruhige Gruppe");
await anrufNeu(false);
gleich([await O.anrufNeuAn(), (await T.taktEinstellungen()).anrufNeuAn], [false, false], "wieder AUS — Weiche und Lead-Motor lesen dasselbe");
{ const e = await T.taktSchalten("anruf", true); const an = await O.anrufNeuAn(); await T.taktSchalten("anruf", false); await anrufNeu(null); ok(e.anrufNeuAn && an && !(await O.anrufNeuAn()), "der Knopf im Lead-Motor legt genau diesen Schalter um; ohne Wert gilt AUS"); }
{ // Noch hat niemand die Anrufseite geöffnet, ihre Tabelle fehlt. Vorher → nachher: das Aufräumen lehnte ab („ließ sich nicht ganz lesen“) → es legt sie an.
  const da = async () => !!((await q`SELECT to_regclass('public.fiaon_dialer_anruf')::text AS t`) as any[])[0]?.t;
  const vorher = await da(), r = await (await import("../server/lib/fiaon-lead-anruf-aufraeumen")).leadAnrufAufraeumen({ trocken: true }).catch((e) => String(e));
  ok(typeof r !== "string" && r.trocken && r.geprueft > 0 && await da(), `das Aufräumen liest auch, bevor jemand die Anrufseite geöffnet hat (Tabelle vorher ${vorher ? "da" : "nicht da"}${typeof r === "string" ? `, ${r.slice(0, 160)}` : ""})`);
}

abschnitt("Regel 3: Will der Lead Hilfe, gibt es eine Aufgabe");
{ // Rückruf-Bitte über seinen persönlichen Link
  const id = await eingang(3); await pruefMail(id); gleich(await aufgabe(id), null, "vorher: keine Aufgabe");
  const r = await LP.leadRueckrufWunsch(id, { wunschzeit: "morgen 16 Uhr", text: "Bitte rufen Sie mich an.", firma: `Prüfwerk ${K} 3 GmbH`, name: `Lea ${nach(3)}`, telefon: nummer(3), email: mail(3) });
  const a = await aufgabe(id), t = await takt(id);
  ok(r.ok && a?.status !== "erledigt" && /bittet um einen Rückruf — morgen 16 Uhr/.test(a?.titel ?? "") && t?.t1_status === "auftrag" && !!t.anruf_ab, `Rückruf-Bitte → Aufgabe („${a?.titel}“)`);
  ok(new Date(t.anruf_ab).getTime() > Date.now(), "die Erinnerungen zählen ab seiner Wunschzeit, nicht ab dem Eingang");
  { const s = await T.leadStandAnsicht((await karte(3)).id), leer = await T.leadStandAnsicht((await karte(2)).id);
    ok(/^Jetzt: anrufen \(Wunschzeit: morgen 16 Uhr, gesagt \S+ \d\d\.\d\d\., \d\d:\d\d\)/.test(s?.jetzt ?? "") && /^Jetzt: anrufen(\.| —)/.test(leer?.jetzt ?? ""), `die Karte im Raum Firmen nennt seine Wunschzeit („${s?.jetzt}“), ohne Bitte steht dort keine („${leer?.jetzt}“)`); }
}
{ const id = await eingang(4, "website", { wunschzeit: "Donnerstag 10 Uhr" }); ok(/bittet um einen Anruf/.test((await aufgabe(id))?.titel ?? "") && (await karte(4))?.status === "wiedervorlage", "Formular der Website mit Wunschzeit → Aufgabe wie bisher"); }
{ const id = await eingang(5, "website"); ok(!!(await aufgabe(id)), "Formular der Website ohne Wunschzeit → Aufgabe (dort steht „wir melden uns persönlich“)"); }
{ // WhatsApp: Mara führt in die Prüfung — sagt er „lieber telefonieren“, gibt es die Aufgabe.
  await MB.mbSchema?.(); const id = await eingang(6, "whatsapp"), nr = nummer(6).replace(/\D/g, ""), t = await takt(id);
  ok(!(await aufgabe(id)) && t?.t1_grund === OHNE_ANRUF_GRUND_WA, "schreibt er zuerst auf WhatsApp: keine Aufgabe, Mara führt ihn in die Prüfung");
  await q`INSERT INTO fiaon_wa_global (nummer, anfrage_id, firma_id) VALUES (${nr}, ${id}, ${(await karte(6)).id}) ON CONFLICT (nummer) DO UPDATE SET anfrage_id = EXCLUDED.anfrage_id, firma_id = EXCLUDED.firma_id`;
  await MB.wegSetzen(nr, "whatsapp", "pruefstand"); gleich(await aufgabe(id), null, "wählt er „WhatsApp“: weiter keine Aufgabe");
  await MB.wegSetzen(nr, "telefon", "pruefstand"); ok(/möchte telefonieren/.test((await aufgabe(id))?.titel ?? ""), "wählt er „telefonieren“ → Aufgabe");
  await MB.wegSetzen(nr, "whatsapp", "pruefstand"); await MB.wegSetzen(nr, "telefon", "pruefstand"); gleich(Number(((await q`SELECT COUNT(*)::int AS n FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${id}`}`) as any[])[0].n), 1, "zweimal gewählt: trotzdem nur eine Aufgabe");
}
{ const id = await eingang(7, "website", { empfehlung: true, text: "Notiz des Partners" }); ok(!!(await aufgabe(id)), "Empfehlung eines Partners → Aufgabe (die Einladung kündigt einen Anruf an)"); }
{ const id = await eingang(8, "website", { text: "Ich bin Kundin und wurde ignoriert, man hat mir etwas versprochen, ich will mein Geld zurück, sonst Anwalt." }); const [a] = (await q`SELECT status FROM fiaon_anfragen WHERE id = ${id}`) as any[], t = await aufgabe(id); ok(a.status !== "privat" ? !!t : /^Beschwerde/.test(t?.titel ?? "") && !(await karte(8)), `Beschwerde: unverändert an die Leitung („${t?.titel}“)`); }

abschnitt("Regel 4: Keine eigene Prüfungsseite möglich → Aufgabe wie bisher");
{ const id = await eingang(10, "meta", { sprache: "en" }); ok(!!(await aufgabe(id)) && (await karte(10))?.status === "wiedervorlage", "Englisch → Aufgabe"); }
{ const id = await eingang(11, "meta", { land: "US", telefon: "+12125550111" }); ok(!!(await aufgabe(id)), "anderes Land → Aufgabe"); }
{ await SP.selbstPruefungSchalten(false); const id = await eingang(12); ok(!!(await aufgabe(id)), "„Leads starten ihre Prüfung selbst“ ist aus → Aufgabe"); await SP.selbstPruefungSchalten(true); }
{ const alt = process.env.GLOBAL_VERKAUF; process.env.GLOBAL_VERKAUF = JSON.stringify({ ...JSON.parse(alt!), an: false }); const id = await eingang(13); ok(!!(await aufgabe(id)), "der Notschalter für neue Seiten ist zu → Aufgabe"); process.env.GLOBAL_VERKAUF = alt; }
{ // Beim Eingang möglich, beim Versand nicht mehr: Die Willkommens-Mail geht hinaus — und VORHER steht die Aufgabe.
  const id = await eingang(14); gleich(await aufgabe(id), null, "beim Eingang ist die Seite möglich: keine Aufgabe");
  const alt = process.env.GLOBAL_VERKAUF; process.env.GLOBAL_VERKAUF = JSON.stringify({ ...JSON.parse(alt!), an: false });
  let schonDa = false; zustandBeimVersand = async (an) => { if (an === mail(14)) schonDa = !!(await aufgabe(id)); };
  const r = await pruefMail(id); zustandBeimVersand = null; process.env.GLOBAL_VERKAUF = alt;
  const a = await aufgabe(id), t = await takt(id);
  ok(r.ergebnis === "gesendet" && schonDa && /bittet um einen Anruf/.test(a?.titel ?? ""), `scheitert die Seite erst beim Versand, steht die Aufgabe schon, bevor die Willkommens-Mail hinausgeht (${r.ergebnis})`);
  ok(!!t?.anruf_ab && t.t1_status === null && (await verlauf(14)).some((z) => z.ergebnis === "anruf_noetig"), "die Lead-Meldung folgt, der Verlauf sagt „Doch ein Anruf“");
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 5: Sicherheitsnetz — kein Lead geht verloren");
{
  const id = await eingang(20); gleich(await aufgabe(id), null, "ein Lead, der seine Prüf-Mail nie bekommt: zuerst keine Aufgabe");
  await vorStunden(id, 2.9, um(12)); await O.leadNetzLauf(um(12)); gleich(await aufgabe(id), null, "nach 2 Stunden 54 Minuten: noch nichts");
  await vorStunden(id, 3.1, um(12));
  await vorStunden(id, 14, um(8)); await T.leadTaktLauf(um(8)); gleich(await aufgabe(id), null, "um 8 Uhr früh ruft das Netz niemanden");
  await vorStunden(id, 3.1, um(12)); await O.leadNetzLauf(um(12)); const a = await aufgabe(id), t = await takt(id);
  ok(/: Kontaktweg klären, bitte anrufen$/.test(a?.titel ?? "") && /^Seit 3 Stunden hat er weder seine Prüfung noch eine E-Mail oder WhatsApp/.test(a?.text ?? ""), `nach 3 Stunden: „${a?.titel}“ · ${String(a?.text ?? "").split("\n")[0]}`);
  ok(!!t.netz_am && !!t.netz_grund && (await verlauf(20)).some((z) => z.ergebnis === "anruf_noetig" && /Kontaktweg klären/.test(z.notiz)), "der Grund steht an der Karte");
  await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE id = ${a.id}`; await O.leadNetzLauf(um(15)); await O.leadNetzLauf(um(16)); const n = (await q`SELECT status FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${id}`}`) as any[];
  gleich(n.map((x) => x.status), ["erledigt"], "einmalig: Ist sie erledigt, kommt sie nicht wieder und nicht doppelt");
}
{ const id = await eingang(21); await vorStunden(id, 3.1, um(12)); await q`INSERT INTO fiaon_whatsapp (nummer, richtung, text, created_at) VALUES (${nummer(21).replace(/\D/g, "")}, 'raus', 'Ihre Prüfung liegt bereit.', ${um(11)})`; await O.leadNetzLauf(um(12)); gleich(await aufgabe(id), null, "Gegenprobe: WhatsApp hat ihn erreicht → keine Aufgabe"); }
{ const id = await eingang(22); await pruefMail(id); await vorStunden(id, 5, um(12)); await O.leadNetzLauf(um(12)); gleich(await aufgabe(id), null, "Gegenprobe: die Prüf-Mail ist hinaus → keine Aufgabe");
  await q`UPDATE fiaon_mail_log SET zustellung = 'gebounct' WHERE LOWER(empfaenger) = ${mail(22)}`; await O.leadNetzLauf(um(12)); ok(/unzustellbar zurück/.test((await aufgabe(id))?.text ?? ""), "kommt sie unzustellbar zurück und gibt es kein WhatsApp → Aufgabe"); }
{ const id = await eingang(23); await vorStunden(id, 4, um(12)); await q`UPDATE fiaon_anfragen SET ist_test = TRUE WHERE id = ${id}`; await O.leadNetzLauf(um(12)); gleich(await aufgabe(id), null, "ein Test-Lead löst nichts aus"); }
{ const id = await eingang(24); await vorStunden(id, 3.5, um(12)); await T.leadTaktLauf(um(12)); ok(/Kontaktweg klären/.test((await aufgabe(id))?.titel ?? ""), "das Netz läuft im vorhandenen Lauf lead_takt mit (werktags 12 Uhr)"); }

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("E-695: Wer sofort auf „Prüfung starten“ tippt, bekommt trotzdem seine Mail und seine Erinnerungen");
const { selbstPruefungEignung } = await import("../shared/fiaon-lead-selbst-pruefung"), { firmaKundinAdresse } = await import("../server/lib/fiaon-global-firma-post");
/** Der Danke-Knopf: dieselben Schritte wie GET /selbst-pruefung/bereit, dann ein Besuch auf der Seite. */
const dankeKnopf = async (id: number) => {
  const l = (await LP.leadLageLesen(id))!, eig = selbstPruefungEignung({ kanal: l.kanal, sprache: l.sprache, land: l.land, name: l.name, email: l.email, antworten: l.antworten, istTest: l.istTest });
  if (!eig.ja) throw new Error(`nicht geeignet: ${eig.grund}`);
  const s = await SP.selbstSeiteSichern(l, eig); if (!s.ok) throw new Error(`keine Seite: ${s.grund}`);
  await q`INSERT INTO fiaon_global_angebot_aufrufe (angebot_id, am, art, intern, roboter) VALUES (${s.seite.id}, NOW(), 'seite', FALSE, FALSE)`;
  return s.seite;
};
const zaehlSeiten = async (n: number) => Number(((await q`SELECT COUNT(*)::int AS n FROM fiaon_global_angebote WHERE LOWER(kunde->>'email') = ${mail(n)}`) as any[])[0].n);
{
  const id = await eingang(270), s = await dankeKnopf(id), r = await pruefMail(id), m = post.filter((x) => x.an === mail(270));
  ok(r.ergebnis === "gesendet" && m.length === 1 && /Prüfung/.test(m[0]?.betreff ?? "") && String(m[0]?.html ?? "").includes(s.ref), `die Prüf-Mail geht hinaus, mit genau seiner Seite (${r.ergebnis}${r.grund ? `, ${r.grund}` : ""})`);
  gleich(await zaehlSeiten(270), 1, "es bleibt bei einer Seite");
  const [p] = (await q`SELECT an, stopp_am FROM fiaon_pruef_erinnerung WHERE angebot_id = ${s.id}`) as any[]; ok(p?.an === mail(270) && !p.stopp_am, "sein Erinnerungsplan läuft (jeden Tag E-Mail und WhatsApp)");
  await vorStunden(id, 5, um(12)); await O.leadNetzLauf(um(12)); gleich(await aufgabe(id), null, "keine Anruf-Aufgabe, denn wir erreichen ihn");
}
{ // Die Wand E-301 bleibt für alles andere stehen.
  const id = await eingang(271), s = await dankeKnopf(id); await q`UPDATE fiaon_global_angebote SET status = 'eingereicht' WHERE id = ${s.id}`;
  const r = await pruefMail(id); ok(r.ergebnis === "ausgelassen" && !post.some((x) => x.an === mail(271)), `Gegenprobe: Hat er schon unterschrieben, geht keine Prüf-Mail (${r.grund})`);
}
{
  const id = await eingang(272), s = await dankeKnopf(id);
  gleich([await SP.eigeneOffeneSeiten(mail(272)), await firmaKundinAdresse(mail(272)), await firmaKundinAdresse(mail(272), [s.id])], [[s.id], true, false], "nur seine eigene offene Seite wird ausgenommen, alle anderen Wege sehen die Wand wie bisher");
  await q`UPDATE fiaon_global_angebote SET erstellt_von = 'Pruef Vertrieb' WHERE id = ${s.id}`;
  const r = await pruefMail(id); ok(r.ergebnis === "ausgelassen" && !post.some((x) => x.an === mail(272)), `Gegenprobe: Eine Seite aus dem Office hält die automatische Mail weiter auf (${r.grund})`);
  // … und dann fällt er auf, statt liegen zu bleiben.
  await vorStunden(id, 3.5, um(12)); await q`UPDATE fiaon_lead_weg SET selbst_am = ${new Date(um(12).getTime() - 3.4 * 3_600_000)} WHERE anfrage_id = ${id}`;
  gleich([await O.pruefStandLesen({ anfrageId: id, email: mail(272), telefon: nummer(272) }, q, um(12)), (await O.leadsOhneWeg(um(13))).includes(id)], ["keine", true], "eine offene Seite ohne Erinnerung heißt nicht „läuft“, der Wächter nennt ihn");
  await O.leadNetzLauf(um(12)); const a = await aufgabe(id);
  ok(/: Kontaktweg klären, bitte anrufen$/.test(a?.titel ?? "") && /^Er hat seine Prüfung selbst geöffnet, bekommt aber seit 3 Stunden keine Nachricht von uns/.test(a?.text ?? "") && /Hilfe braucht/.test(a?.text ?? ""), `das Sicherheitsnetz legt die Aufgabe an: „${String(a?.text ?? "").split("\n")[0]}“`);
  gleich((await O.leadsOhneWeg(um(13))).includes(id), false, "danach schweigt der Wächter, die Aufgabe steht");
  await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE id = ${a?.id ?? 0}`;
  // Seine eigene offene Seite UND eine zweite aus dem Office zur selben Adresse: Die Wand hält.
  await q`UPDATE fiaon_global_angebote SET kunde = jsonb_set(kunde, '{email}', ${q.json(mail(270) as any)}) WHERE id = ${s.id}`;
  const eigene = await SP.eigeneOffeneSeiten(mail(270)); gleich([eigene.length, await firmaKundinAdresse(mail(270), eigene)], [1, true], "Gegenprobe: Gibt es neben seiner eigenen noch eine Seite aus dem Office, hält die Wand");
}
{ // Die Nachhol-Liste geht durch dieselbe Tür.
  const id = await eingang(273); await dankeKnopf(id);
  const { urteil: u } = await LP.pruefNachholPruefen(id, null, um(12)); ok(u.art !== "ausgelassen", `auch die Nachhol-Liste lässt ihn durch („${u.art}“${(u as any).grund ? `, ${(u as any).grund}` : ""})`);
}
// Diese vier zählen für den Rest nicht mit (Tagesgrenze der Seiten, Reihe im Dialer, Startseite).
await q`UPDATE fiaon_anfragen SET ist_test = TRUE WHERE LOWER(email) = ANY(${[270, 271, 272, 273].map(mail)}::text[])`;
await q`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen', created_at = created_at - INTERVAL '3 days' WHERE LOWER(kunde->>'email') = ANY(${[270, 271, 272, 273].map(mail)}::text[])`;
await q`UPDATE fiaon_firmen_leads SET status = 'erledigt' WHERE LOWER(email) = ANY(${[270, 271, 272, 273].map(mail)}::text[])`;

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 6: Absage eines Gesprächs");
/** Ein gebuchtes Lead-Gespräch zu Lead `n`, das er danach absagt. */
const absage = async (n: number, anfrageId: number) => {
  const k = await karte(n), [p] = (await q`INSERT INTO fiaon_persons (person_ref, kind, first_name, last_name, company_name, primary_email, primary_phone) VALUES (${`PRUEF-E692-${K}-${n}`}, 'business', 'Lea', ${nach(n)}, ${`Prüfwerk ${K} ${n} GmbH`}, ${mail(n)}, ${nummer(n)}) RETURNING id`) as any[];
  await q`UPDATE fiaon_firmen_leads SET person_id = ${p.id}, status = 'termin', wiedervorlage = NULL WHERE id = ${k.id}`;
  const beginn = um(15), [t] = (await q`INSERT INTO fiaon_termine (person_id, agent_id, beginn, dauer_min, status, quelle, herkunft, storno_token, created_at, updated_at) VALUES (${p.id}, ${KAL}, ${beginn}, 30, 'gebucht', 'global', 'global_seite', ${randomBytes(24).toString("hex")}, NOW(), NOW()) RETURNING id`) as any[];
  await q`INSERT INTO fiaon_lead_gespraech (termin_id, anfrage_id, firma_id, weg) VALUES (${t.id}, ${anfrageId}, ${k.id}, 'seite') ON CONFLICT DO NOTHING`; await q`UPDATE fiaon_anfragen SET status = 'termin' WHERE id = ${anfrageId}`;
  await q`UPDATE fiaon_termine SET status = 'abgesagt' WHERE id = ${t.id}`; await G.globalTerminAbgesagt({ terminId: Number(t.id), personId: Number(p.id), beginn, wer: "kunde" });
};
{
  const id = await eingang(30); await pruefMail(id); await absage(30, id); const k = await karte(30), v = await verlauf(30);
  gleich([await aufgabe(id), k.status, k.wv], [null, "in_arbeit", null], "die Prüfung läuft: keine Aufgabe „neu vereinbaren“, keine Wiedervorlage");
  ok(v.some((z) => z.ergebnis === "termin_abgesagt" && /Prüfung läuft weiter: E-Mail und WhatsApp bis \d\d\.\d\d\. Du musst nicht neu vereinbaren\./.test(z.notiz)), `nur der Vermerk im Verlauf („${v.find((z) => z.ergebnis === "termin_abgesagt")?.notiz}“)`);
}
{ const id = await eingang(31, "website"); const a = await aufgabe(id); await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE id = ${a.id}`; await absage(31, id); const b = await aufgabe(id), k = await karte(31); ok(b.status !== "erledigt" && k.status === "wiedervorlage" && !!k.wv, "Gegenprobe: ohne laufende Prüfung geht die Aufgabe wieder auf (neu vereinbaren)"); }
{ await anrufNeu(true); const id = await eingang(32); await pruefMail(id); await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE schluessel = ${`global-anfrage:${id}`}`; await absage(32, id); ok((await aufgabe(id))?.status !== "erledigt" && (await karte(32)).status === "wiedervorlage", "Gegenprobe: Schalter AN → wie bis 31.12.2026"); await anrufNeu(null); await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE schluessel = ${`global-anfrage:${id}`}`; }

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 7: „Jetzt anrufen“, Startseite Global und Raum Firmen");
const L40 = await eingang(40); await pruefMail(L40); const F40 = Number((await karte(40)).id);
const wer = { id: LEITUNG, name: "Pruef Leitung" }, ich = await ST.startIch({ agentId: LEITUNG, rolle: "admin", chef: true });
const inReihe = async (firmaId: number, jetzt = new Date()) => { const l = await DI.dialerListe(wer, { jetzt }); const z = l.zeilen.find((x: any) => Number(x.firmaId) === firmaId) as any; return { gruppe: z?.gruppe ?? null, dran: z?.dran ?? null, z, l }; };
const block = async (firmaId: number, jetzt = new Date()) => { const l: any[] = []; const kn = (d: any) => d.bloecke.flatMap((b: any) => (b.zeilen ?? []).map((z: any) => ({ block: b.key, ...z }))); for (const z of kn(await ST.startVertrieb(LEITUNG, ich, jetzt))) if (String(z.ziel ?? "").includes(`firma=${firmaId}`) || JSON.stringify(z).includes(`firma=${firmaId}`)) l.push(z.block); return l; };
{
  const r = await inReihe(F40), p = (await O.pruefungenLesen()).jeFirma.get(F40);
  ok(p && !p.hilfe && p.angebotId, "eine laufende Prüfung gehört zu seiner Karte");
  gleich([r.gruppe, r.dran], ["pruefung", false], "Dialer: Gruppe „Prüfung läuft“, nicht dran");
  ok(/Prüfung läuft: E-Mail und WhatsApp bis \d\d\.\d\d\./.test(JSON.stringify(r.z)), `… mit dem Satz und dem Tag („${r.z?.stand?.satz ?? r.z?.stand ?? ""}“)`);
  gleich(await block(F40), [], "Startseite: weder „wartet auf deinen Anruf“ noch „neu“");
  const v = await ST.startVertrieb(LEITUNG, ich); ok(/Prüfung/.test(JSON.stringify(v.bloecke)) && !v.luecken.length, `… sondern eine ruhige Zeile mit der Zahl (Lücken: ${v.luecken.join(", ") || "keine"})`);
}

// Raum Firmen über die echte Route
const express = (await import("express")).default, cookieParser = (await import("cookie-parser")).default;
const { signAgentToken, AGENT_COOKIE_NAME } = await import("../server/routes/fiaon-agent");
const app = express(); app.use(express.json()); app.use(cookieParser()); app.use("/api/fiaon", (await import("../server/routes/fiaon-firmen")).default);
const server = app.listen(0, "127.0.0.1"); await new Promise<void>((r) => server.once("listening", () => r()));
const epoch = Number(((await q`SELECT COALESCE(session_epoch, 0) AS e FROM fiaon_agents WHERE id = ${VERTRIEB}`) as any[])[0].e);
const liste = async (filter: string): Promise<any> => (await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/fiaon/agent/firmen/liste?filter=${filter}`, { headers: { Cookie: `${AGENT_COOKIE_NAME}=${signAgentToken(VERTRIEB, epoch)}` } })).json();
{
  const arbeit = await liste("arbeit"), meine = await liste("meine"), in40 = (l: any) => (l.firmen ?? []).find((f: any) => Number(f.id) === F40);
  ok(arbeit.ok && !in40(arbeit) && in40(meine)?.pruefung_laeuft === true && Number(arbeit.zahlen?.in_pruefung) > 0, `Raum Firmen: nicht in „Jetzt dran“, unter „Meine“ mit der Marke „Prüfung läuft“ (${arbeit.zahlen?.in_pruefung} in der Prüfung)`);
  const F31 = Number((await karte(31)).id); ok((arbeit.firmen ?? []).some((f: any) => Number(f.id) === F31), "Gegenprobe: wer auf einen Anruf wartet, steht weiter in „Jetzt dran“");
}
{ // Eine offene Aufgabe (er hat geantwortet) holt ihn nach oben
  await q`INSERT INTO fiaon_betreiber_todos (titel, text, status, schluessel, bereich, zustaendig_agent_id, link) VALUES ('FIAON Global: Antwort', 'Er hat geschrieben.', 'offen', ${`global-antwort:${L40}`}, 'sonstiges', ${VERTRIEB}, ${`/agent/firmen?firma=${F40}`})`;
  const r = await inReihe(F40), a = await liste("arbeit"); ok(r.gruppe !== "pruefung" && (a.firmen ?? []).some((f: any) => Number(f.id) === F40), `hat er geschrieben, steht er wieder oben (${r.gruppe})`);
  await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE schluessel = ${`global-antwort:${L40}`}`; gleich((await inReihe(F40)).gruppe, "pruefung", "ist die Aufgabe erledigt, wird es wieder ruhig");
}
{ // Zugesagter Rückruf geht vor
  await q`UPDATE fiaon_firmen_leads SET rueckruf_um = ${new Date(Date.now() - 600_000)}, rueckruf_agent_id = ${VERTRIEB}, status = 'wiedervorlage', wiedervorlage = (NOW() AT TIME ZONE 'Europe/Berlin')::date WHERE id = ${F40}`;
  const r = await inReihe(F40), a = await liste("arbeit"); ok(r.gruppe === "rueckruf" && r.dran && (a.firmen ?? []).some((f: any) => Number(f.id) === F40), "ein zugesagter Rückruf geht vor (Dialer und Raum Firmen)");
  await q`UPDATE fiaon_firmen_leads SET rueckruf_um = NULL, rueckruf_agent_id = NULL, status = 'in_arbeit', wiedervorlage = NULL WHERE id = ${F40}`;
}
{ // Ein ausdrücklicher Wunsch nach einem Anruf steht oben
  const id = await eingang(41); await pruefMail(id); const F = Number((await karte(41)).id); gleich((await inReihe(F)).gruppe, "pruefung", "Lead 41: Prüfung läuft");
  await LP.leadRueckrufWunsch(id, { wunschzeit: null, text: null, firma: `Prüfwerk ${K} 41 GmbH`, name: `Lea ${nach(41)}`, telefon: nummer(41), email: mail(41) });
  const r = await inReihe(F), b = await block(F); ok(r.gruppe === "rueckruf" && r.dran && b.length > 0, `bittet er um einen Rückruf, steht er in „Rückruf“ (Dialer) und oben auf der Startseite (${b.join(", ")})`);
}
{ // Der Plan endet ohne Abschluss: Er taucht wieder normal auf
  await q`UPDATE fiaon_pruef_erinnerung SET stopp_am = NOW(), stopp_grund = 'plan_ende' WHERE anfrage_id = ${L40}`;
  const r = await inReihe(F40); ok(r.gruppe !== "pruefung" && r.gruppe !== null, `endet der Plan, taucht er wieder normal auf (${r.gruppe})`);
  await q`UPDATE fiaon_pruef_erinnerung SET stopp_am = NULL, stopp_grund = NULL WHERE anfrage_id = ${L40}`;
  await anrufNeu(true); const s = await inReihe(F40); ok(s.gruppe !== "pruefung", `Schalter AN: keine ruhige Gruppe (${s.gruppe})`); await anrufNeu(null);
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 8: Übersicht um 18:30 und Wächter");
{
  await q`UPDATE fiaon_anfragen SET ist_test = TRUE`;
  const ids = [await eingang(50), await eingang(51), await eingang(52)]; for (const id of ids) await pruefMail(id);
  for (const id of ids) await vorStunden(id, 6, um(18, 31));
  const v = await T.uebersichtVorschau({ tag: TAG, jetzt: um(18, 31), fuer: "team" });
  ok(/3 neue Leads, alle haben ihre Prüfung\./.test(v.text) && !/wartet auf (?:deinen )?Anruf|noch nicht angerufen/i.test(v.text), `„3 neue Leads, alle haben ihre Prüfung.“ — niemand „wartet auf Anruf“`);
  const ohne = await eingang(53); await vorStunden(ohne, 5, um(18, 31)); await q`UPDATE fiaon_lead_takt SET ohne_anruf_am = NULL, t1_status = NULL, t1_grund = NULL WHERE anfrage_id = ${ohne}`;
  const w = await T.uebersichtVorschau({ tag: TAG, jetzt: um(18, 31), fuer: "team" });
  ok(/1 ohne Prüfung und ohne Aufgabe/.test(w.text) && /Kontaktweg klären/.test(w.text), "ein neuer Lead ohne Prüfung und ohne Aufgabe fällt in der Übersicht auf");
  ok((await O.leadsOhneWeg(um(18, 31))).includes(ohne) && !(await O.leadsOhneWeg(um(18, 31))).includes(ids[0]), "der Wächter nennt genau diesen Lead, nicht die mit Prüfung");
  await anrufNeu(true); gleich(await O.leadsOhneWeg(um(18, 31)), [], "Schalter AN: dieser Wächter schweigt (dann hat jeder Lead seine Aufgabe)"); await anrufNeu(null);
}

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 1 und 3: Was wir zusagen, wird eine Aufgabe — und der Lead rückt nach vorn");
const HEUTE = berlinZeit(new Date()).iso;
/** Er bittet über seinen Link um einen Rückruf. */
const rueckrufBitte = (n: number, id: number, wunschzeit: string | null = null) => LP.leadRueckrufWunsch(id, { wunschzeit, text: null, firma: `Prüfwerk ${K} ${n} GmbH`, name: `Lea ${nach(n)}`, telefon: nummer(n), email: mail(n) });
{ const id = await eingang(60); await pruefMail(id); gleich((await karte(60)).wv, null, "solange die Prüfung läuft, hat die Karte keinen Tag");
  await rueckrufBitte(60, id); const k = await karte(60); gleich([k.status, k.wv], ["wiedervorlage", HEUTE], "bittet er um einen Rückruf, steht seine Karte auf heute"); }
{ const id = await eingang(61); await pruefMail(id); const k0 = await karte(61), zeit = um(16);
  await q`UPDATE fiaon_firmen_leads SET status = 'wiedervorlage', wiedervorlage = ${TAG}::date, rueckruf_um = ${zeit}, rueckruf_agent_id = ${VERTRIEB} WHERE id = ${k0.id}`;
  await rueckrufBitte(61, id); const k = await karte(61); ok(k.wv === TAG && new Date(k.rueckruf_um).getTime() === zeit.getTime(), "Gegenprobe: ein schon zugesagter Rückruf mit Uhrzeit bleibt, wie er ist"); }

const { leadAntwortArt } = await import("../shared/fiaon-global-lead-texte");
const meldungen: any[] = []; LP.leadPostMeldungSetzen(async (m: any) => { meldungen.push(m); return { ok: true, messageId: null }; });
/** Er antwortet auf eine unserer Mails (an Maras Postfach) — derselbe Weg wie im Betrieb. */
const antwortet = async (id: number, kern: string) => { const lage = await LP.leadLageLesen(id); await LP.leadAntwortBehandeln(lage!, { quelle: "welcome@fiaon.com", gmailId: null, threadId: null, betreff: "AW: Ihre Prüfung", kern, datum: new Date(), art: leadAntwortArt({ kern, betreff: "AW: Ihre Prüfung" }) }); return lage!; };
/** Dieselbe Seite, aber aus dem Office geschickt: ohne die Marke der Selbst-Prüfung und ohne Anfrage-Nummer am Plan. */
const ausDemOffice = async (id: number) => { const p = await O.pruefungZuLead({ anfrageId: id }); await q`UPDATE fiaon_global_angebote SET erstellt_von = 'Pruef Vertrieb' WHERE id = ${p!.angebotId}`; await q`UPDATE fiaon_pruef_erinnerung SET anfrage_id = NULL WHERE angebot_id = ${p!.angebotId}`; await q`UPDATE fiaon_lead_weg SET selbst_angebot_id = NULL, selbst_angebot_ref = NULL WHERE anfrage_id = ${id}`; return p!; };
const HILFE = "Hilfe, bitte rufen Sie mich morgen um 16 Uhr an.";
{ const id = await eingang(62); await pruefMail(id); await ausDemOffice(id); const lage = await antwortet(id, HILFE), a = await aufgabe(id, "antwort"), k = await karte(62);
  ok(lage.stopp.angebot && /durch seine Prüfung helfen/.test(a?.text ?? "") && !/Termin bei Justin eintragen/.test(a?.text ?? ""), `Antwort „Hilfe“ zu einer Prüfung aus dem Office → Aufgabe (vorher: keine). „${String(a?.text ?? "").split("\n").find((z) => /Prüfung helfen/.test(z)) ?? ""}“`);
  gleich([k.status, k.wv], ["wiedervorlage", HEUTE], "… und seine Karte steht auf heute"); ok(meldungen.some((m) => /ihm durch seine Prüfung helfen/.test(String(m.text))), "… und die Mail an Justin sagt dasselbe"); }
{ const id = await eingang(63); await pruefMail(id); await antwortet(id, HILFE); ok(/durch seine Prüfung helfen/.test((await aufgabe(id, "antwort"))?.text ?? ""), "Antwort zu seiner eigenen (automatischen) Prüfung → Aufgabe wie bisher, mit dem passenden Satz"); }
{ await anrufNeu(true); const id = await eingang(64); await pruefMail(id); await ausDemOffice(id); await antwortet(id, HILFE); gleich(await aufgabe(id, "antwort"), null, "Gegenprobe: Schalter AN → wie bis 31.12.2026 (offenes Angebot, keine Aufgabe)"); await anrufNeu(null); }
{ const id = await eingang(65); await pruefMail(id); const p = await ausDemOffice(id); await q`UPDATE fiaon_global_angebote SET status = 'eingereicht' WHERE id = ${p.angebotId}`; await antwortet(id, HILFE); gleich(await aufgabe(id, "antwort"), null, "Gegenprobe: Hat er schon „Prüfung starten“ geklickt, führt Justin ihn weiter (keine Aufgabe)"); }
{ const id = await eingang(66); await pruefMail(id); await ausDemOffice(id); await antwortet(id, "Bitte nicht anrufen, ich habe nur eine Frage zum Ablauf."); gleich(await aufgabe(id, "antwort"), null, "Gegenprobe: „bitte nicht anrufen“ gilt weiter"); }
LP.leadPostMeldungSetzen(null);

abschnitt("Das Lead-Dossier an Justin: nur der Satz zum Anruf stimmt jetzt");
const dossier = async (id: number) => (await D.leadDossierBasis({ anlass: "anfrage", anlassId: id }, { netz: false, schreiben: false })).anruf;
{ const id = await eingang(67); const d = await dossier(id); ok(!d.offen && /^Kein Anruf nötig\. Der Lead bekommt zuerst seine Prüfung/.test(d.text), `geht er zuerst in die Prüfung: „${d.text}“`);
  await pruefMail(id); await rueckrufBitte(67, id); const e = await dossier(id); ok(e.offen && !/Kein Anruf nötig/.test(e.text), `bittet er um einen Rückruf, steht dort wieder der Auftrag („${e.text}“)`); }
{ await anrufNeu(true); const id = await eingang(68), d = await dossier(id); ok(d.offen && /Pruef Vertrieb/.test(d.text) && !/Kein Anruf nötig/.test(d.text), `Gegenprobe: Schalter AN → wie bisher („${d.text}“)`); await anrufNeu(null); }

// ═══════════════════════════════════════════════════════════════════════════
abschnitt("Regel 10: Die alten Anruf-Aufgaben einmal aufräumen (erst trocken, dann echt)");
const AR = await import("../server/lib/fiaon-lead-anruf-aufraeumen"), { AUFRAEUM_KOPF } = await import("../shared/fiaon-lead-ohne-anruf");
{
  await q`UPDATE fiaon_betreiber_todos SET status = 'erledigt' WHERE schluessel ~ '^global' AND status <> 'erledigt'`; // Was die Regeln darüber offen ließen, zählt hier nicht.
  // Die beiden Tagesgrenzen (neue Seiten, erste Mails) sollen hier keinen Lead aufhalten.
  await q`UPDATE fiaon_global_angebote SET created_at = created_at - INTERVAL '1 day'`; await setze("lead_global_willkommen_max_tag", "200");
  /** Ein Lead aus der Zeit vor dem 31.12.2026: mit Anruf-Aufgabe und Wiedervorlage heute; `pruefung` = er hat inzwischen seine Prüfungsseite. */
  const alt = async (n: number, pruefung: boolean, weg: Weg = "meta", x: Parameters<typeof eingang>[2] = {}) => { await anrufNeu(true); const id = await eingang(n, weg, x); await anrufNeu(null); if (pruefung) { const r = await pruefMail(id); if (r.ergebnis !== "gesendet") ok(false, `Lead ${n}: keine Prüf-Mail (${r.ergebnis}: ${r.grund})`); } return id; };
  const seite = async (id: number, status: string) => { const p = await O.pruefungZuLead({ anfrageId: id }); await q`UPDATE fiaon_global_angebote SET status = ${status} WHERE id = ${p!.angebotId}`; return p!; };
  const vonHand = async (schluessel: string, titel: string, firmaId: number | null) => q`INSERT INTO fiaon_betreiber_todos (titel, text, status, schluessel, bereich, zustaendig_agent_id, link) VALUES (${titel}, ${titel}, 'offen', ${schluessel}, 'sonstiges', ${VERTRETUNG}, ${firmaId ? `/agent/firmen?firma=${firmaId}` : "/agent/firmen"})`;
  const F = async (n: number) => Number((await karte(n)).id);

  // (a) Prüfung läuft — dazu die Rückruf-Aufgabe der Vertretung
  const a70 = await alt(70, true); await vonHand(`global-rueckruf:${a70}`, "Rückruf der Vertretung", await F(70));
  // (b) eingereicht, angenommen
  const a71 = await alt(71, true); await seite(a71, "eingereicht"); const a72 = await alt(72, true); await seite(a72, "angenommen");
  // bleiben: zugesagter Rückruf (kommt noch · schon überfällig · nur als Notiz mit Tag), Wunsch über Link und WhatsApp, Gespräch, ohne Seite, Beschwerde
  const a73 = await alt(73, true); await q`UPDATE fiaon_firmen_leads SET rueckruf_um = ${um(16)}, rueckruf_agent_id = ${VERTRIEB}, wiedervorlage = ${TAG}::date WHERE id = ${await F(73)}`;
  const a74 = await alt(74, true); await q`UPDATE fiaon_firmen_leads SET rueckruf_um = ${new Date(Date.now() - 86_400_000)}, rueckruf_agent_id = ${VERTRIEB} WHERE id = ${await F(74)}`;
  const a75 = await alt(75, true); await q`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz) VALUES (${await F(75)}, ${VERTRIEB}, 'Pruef Vertrieb', 'anruf', 'nicht_erreicht', 'Rückruf vereinbart: bitte am Montag')`; await q`UPDATE fiaon_firmen_leads SET wiedervorlage = ${isoPlus(HEUTE, 4)}::date WHERE id = ${await F(75)}`;
  const a76 = await alt(76, true); await rueckrufBitte(76, a76, "abends");
  const a77 = await alt(77, true), nr77 = nummer(77).replace(/\D/g, ""); await q`INSERT INTO fiaon_wa_global (nummer, anfrage_id, firma_id, weg, weg_am) VALUES (${nr77}, ${a77}, ${await F(77)}, 'telefon', NOW())`;
  const a78 = await alt(78, true); { const [p] = (await q`INSERT INTO fiaon_persons (person_ref, kind, first_name, last_name, primary_email, primary_phone) VALUES (${`PRUEF-E692-${K}-78`}, 'business', 'Lea', ${nach(78)}, ${mail(78)}, ${nummer(78)}) RETURNING id`) as any[], [t] = (await q`INSERT INTO fiaon_termine (person_id, agent_id, beginn, dauer_min, status, quelle, herkunft, storno_token, created_at, updated_at) VALUES (${p.id}, ${KAL}, ${um(15)}, 30, 'gebucht', 'global', 'global_seite', ${randomBytes(24).toString("hex")}, NOW(), NOW()) RETURNING id`) as any[]; await q`INSERT INTO fiaon_lead_gespraech (termin_id, anfrage_id, firma_id, weg) VALUES (${t.id}, ${a78}, ${await F(78)}, 'seite')`; }
  const a79 = await alt(79, false, "meta", { sprache: "en" });
  const a80 = await alt(80, false, "website", { text: "Ich bin Kundin und wurde ignoriert, man hat mir etwas versprochen, ich will mein Geld zurück, sonst Anwalt." });
  // Antwort des Leads: Seine Antwort-Aufgabe wird nie angefasst, die alte Anruf-Aufgabe schließt, die Karte bleibt vorn
  const a81 = await alt(81, true); await vonHand(`global-antwort:${a81}`, "Der Lead hat geschrieben", await F(81));
  // Website: Das Formular verspricht einen Anruf — sie bleibt, bis jemand mit ihm gesprochen oder er unterschrieben hat (seine Seite kam aus dem Office)
  const a82 = await alt(82, true); await q`UPDATE fiaon_anfragen SET ip = '198.51.100.82' WHERE id = ${a82}`; const p82 = await ausDemOffice(a82);
  const a85 = await alt(85, false, "website", { wunschzeit: "Donnerstag 10 Uhr" }), a86 = await alt(86, false, "website", { empfehlung: true }); await q`UPDATE fiaon_anfragen SET ip = 'partner-empfehlung' WHERE id = ${a86}`;
  // E-672: Prüfung unterbrochen — mit laufendem und mit gestopptem Plan
  const a83 = await alt(83, true), p83 = (await O.pruefungZuLead({ anfrageId: a83 }))!; await vonHand(`global:${p83.ref}:abbruch`, "Jetzt anrufen, der Moment ist warm", await F(83));
  const a84 = await alt(84, true), p84 = (await O.pruefungZuLead({ anfrageId: a84 }))!; await vonHand(`global:${p84.ref}:abbruch`, "Jetzt anrufen, der Moment ist warm", await F(84)); await q`UPDATE fiaon_pruef_erinnerung SET stopp_am = NOW(), stopp_grund = 'antwort' WHERE angebot_id = ${p84.angebotId}`;

  const alles = async () => JSON.stringify([await q`SELECT id, status, ergebnis FROM fiaon_betreiber_todos WHERE schluessel ~ '^global' ORDER BY id`, await q`SELECT id, status, wiedervorlage::text AS wv, rueckruf_um FROM fiaon_firmen_leads ORDER BY id`, await q`SELECT COUNT(*)::int AS n FROM fiaon_firmen_log`]);
  // Lässt sich die Anrufseite nicht ganz lesen, schließt es gar nichts — sonst ginge ein zugesagter Rückruf verloren.
  await q`ALTER TABLE fiaon_global_notizen RENAME TO fiaon_global_notizen_weg`;
  const vorher = await alles(), halt = await AR.leadAnrufAufraeumen({ trocken: false }).then(() => "—", (e) => String(e?.message ?? e)); await q`ALTER TABLE fiaon_global_notizen_weg RENAME TO fiaon_global_notizen`;
  ok(/Es wurde nichts geschlossen/.test(halt) && vorher === await alles(), `Anrufseite nicht ganz lesbar: Es bricht ab, nichts ändert sich („${halt}“)`);
  const T1 = await AR.leadAnrufAufraeumen({ trocken: true });
  ok(vorher === await alles(), "trocken: Keine Aufgabe, keine Karte und kein Verlauf ändert sich");
  const zu = (r: any) => r.geschlossen.map((x: any) => x.schluessel).sort(), sollZu = [`global-anfrage:${a70}`, `global-rueckruf:${a70}`, `global-anfrage:${a71}`, `global-anfrage:${a72}`, `global-anfrage:${a81}`, `global-anfrage:${a83}`, `global:${p83.ref}:abbruch`].sort();
  gleich(zu(T1), sollZu, `trocken: genau diese würden schließen (${T1.geschlossen.length} von ${T1.geprueft})`);
  const warum = (r: any, id: number) => r.bleibt.find((x: any) => x.schluessel === `global-anfrage:${id}`)?.grund ?? "—";
  ok(/^Rückruf zugesagt \(\d\d\.\d\d\. 16:00\)$/.test(warum(T1, a73)), `bleibt: „${warum(T1, a73)}“`);
  ok(/^Rückruf zugesagt/.test(warum(T1, a74)), `bleibt auch überfällig: „${warum(T1, a74)}“`);
  ok(/^Rückruf zugesagt \(\d\d\.\d\d\.\)$/.test(warum(T1, a75)), `bleibt, wenn der Tag nur in der Notiz steht: „${warum(T1, a75)}“`);
  ok(/über seinen Link um einen Anruf gebeten/.test(warum(T1, a76)), `bleibt: „${warum(T1, a76)}“`);
  ok(/auf WhatsApp „telefonieren“ gewählt/.test(warum(T1, a77)), `bleibt: „${warum(T1, a77)}“`);
  ok(/^Gespräch steht \(\d\d\.\d\d\. 15:00\)$/.test(warum(T1, a78)), `bleibt: „${warum(T1, a78)}“`);
  gleich([warum(T1, a79), warum(T1, a80)], ["keine Prüfungsseite", "Privat-Weg oder Beschwerde"], "bleibt: ohne Prüfungsseite und Beschwerde");
  ok((await O.pruefungZuLead({ anfrageId: a82, email: mail(82) }))?.laeuft === true && /^Anfrage über die Website/.test(warum(T1, a82)), `bleibt, obwohl seine Prüfung läuft: „${warum(T1, a82)}“`);
  ok(/steht eine Wunschzeit/.test(warum(T1, a85)) && /^Empfehlung eines Partners/.test(warum(T1, a86)), `bleibt: „${warum(T1, a85)}“ · „${warum(T1, a86)}“`);
  const ab84 = T1.bleibt.find((x: any) => x.schluessel === `global:${p84.ref}:abbruch`)?.grund ?? "—"; ok(/laufen nicht/.test(ab84) && /laufen nicht mehr/.test(warum(T1, a84)), `Prüfung unterbrochen, Plan gestoppt: bleibt („${ab84}“)`);
  ok(![...T1.geschlossen, ...T1.bleibt].some((x: any) => /^global-antwort:/.test(x.schluessel)), "Antworten von Leads fasst es nie an");
  ok(T1.geschlossen.every((x: any) => x.satz?.startsWith(AUFRAEUM_KOPF)) && T1.bleibt.every((x: any) => x.satz === null && x.grund), "jede Zeile nennt ihren Grund, jede geschlossene ihren Satz");
  gleich(T1.karten, 2, "zwei Karten verlören ihren fälligen Tag (70 und 83)");
  gleich((await inReihe(await F(70))).gruppe !== "pruefung", true, "vor dem Aufräumen steht der alte Lead weiter vorn (seine Aufgabe ist offen)");

  await anrufNeu(true); const AN = await AR.leadAnrufAufraeumen({ trocken: false }); await anrufNeu(null);
  ok(!AN.geschlossen.length && /ist an/.test(AN.hinweis ?? "") && vorher === await alles(), `Schalter AN: Es schließt nichts („${AN.hinweis}“)`);
  await E.erinnerungSchalten(false); const OE = await AR.leadAnrufAufraeumen({}); await E.erinnerungSchalten(true);
  gleich(zu(OE), [`global-anfrage:${a71}`, `global-anfrage:${a72}`].sort(), "sind die Erinnerungen aus, führt niemand den Lead: Nur die unterschriebenen schließen");

  const E1 = await AR.leadAnrufAufraeumen({ trocken: false, wer: "Pruef Leitung" });
  gleich([zu(E1), E1.karten], [sollZu, 2], "echt: genau dieselben wie trocken");
  const t70 = await aufgabe(a70), r70 = await aufgabe(a70, "rueckruf"), t71 = await aufgabe(a71), t72 = await aufgabe(a72), [ab83] = (await q`SELECT status, ergebnis, erledigt_art, erledigt_von FROM fiaon_betreiber_todos WHERE schluessel = ${`global:${p83.ref}:abbruch`}`) as any[];
  ok(t70.status === "erledigt" && r70.status === "erledigt" && /^Neuer Ablauf seit 31\.12\.2026: zuerst die Prüfung\. Prüfung läuft: E-Mail und WhatsApp bis \d\d\.\d\d\. \(FIAON-IA-/.test(t70.ergebnis) && /Du musst nicht anrufen/.test(t70.ergebnis), `an der Aufgabe steht: „${t70.ergebnis}“`);
  ok(/schon gestartet und unterschrieben/.test(t71.ergebnis) && /schon angenommen, der Lead ist Klient/.test(t72.ergebnis), `eingereicht: „${t71.ergebnis}“ · angenommen: „${t72.ergebnis}“`);
  gleich([ab83.status, ab83.ergebnis, ab83.erledigt_art, ab83.erledigt_von], ["erledigt", `${AUFRAEUM_KOPF} Der Kunde wird jetzt per E-Mail und WhatsApp erinnert.`, "verwaltung", "Pruef Leitung"], "Prüfung unterbrochen: Satz wie bestellt, geschlossen von der Person, die den Knopf drückt");
  const k70 = await karte(70), k73 = await karte(73), k81 = await karte(81);
  gleich([k70.status, k70.wv], ["in_arbeit", null], "seine Karte hat keinen fälligen Tag mehr");
  ok(k73.status === "wiedervorlage" && !!k73.rueckruf_um && k81.wv === HEUTE, "ein zugesagter Rückruf und eine offene Antwort behalten ihren Tag");
  const v70 = (await verlauf(70)).filter((z) => z.ergebnis === "stand"); ok(v70.length === 1 && /Du musst nicht anrufen\./.test(v70[0].notiz) && !/\.\./.test(v70[0].notiz), `im Verlauf steht: „${v70[0]?.notiz}“`);
  const d70 = await inReihe(await F(70)), l70 = await liste("arbeit"); ok(d70.gruppe === "pruefung" && !d70.dran && !(l70.firmen ?? []).some((f: any) => Number(f.id) === Number(k70.id)), "danach: Anrufseite „Prüfung läuft“, nicht mehr in „Jetzt dran“");
  const d71 = await inReihe(await F(71)), d72 = await inReihe(await F(72)); ok(!d71.dran && !d72.dran && d71.gruppe === "eingereicht" && d72.gruppe !== "pruefung", `wer unterschrieben hat oder Klient ist, steht in seiner eigenen Gruppe und nicht unter „jetzt anrufen“ (${d71.gruppe}, ${d72.gruppe})`);
  const d81 = await inReihe(await F(81)); ok(d81.gruppe !== "pruefung", `wer geschrieben hat, bleibt vorn (${d81.gruppe})`);

  const Z = await AR.leadAnrufAufraeumen({ trocken: false }); gleich([Z.geschlossen.length, Z.bleibt.length], [0, T1.bleibt.length], "ein zweiter Lauf schließt nichts mehr");
  // Hat inzwischen jemand mit ihm gesprochen, ist sein Wunsch erfüllt; hat er unterschrieben, ist das Formular überholt
  await q`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz, created_at) VALUES (${await F(76)}, ${VERTRIEB}, 'Pruef Vertrieb', 'anruf', 'erreicht_interesse', 'Hat Interesse, macht die Prüfung selbst.', NOW() + INTERVAL '1 minute')`; await q`UPDATE fiaon_firmen_leads SET rueckruf_um = NULL WHERE id = ${await F(76)}`;
  await q`UPDATE fiaon_global_angebote SET status = 'eingereicht' WHERE id = ${p82.angebotId}`;
  const N = await AR.leadAnrufAufraeumen({ trocken: true }); gleich(zu(N), [`global-anfrage:${a76}`, `global-anfrage:${a82}`].sort(), "Gegenprobe: mit ihm gesprochen oder unterschrieben → jetzt schließt auch diese");

  // Der Knopf im Lead-Motor: dieselbe Funktion, nur für den Inhaber, geschrieben wird nur mit JA
  const LM = (await import("../server/routes/fiaon-lead-motor")).default as any, pfad = "/chef/lead-motor/takt/anruf-aufraeumen"; app.use("/api/fiaon", LM);
  const fremd = async (method: string) => (await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/fiaon${pfad}`, { method, headers: { "Content-Type": "application/json" }, body: method === "POST" ? JSON.stringify({ go: "JA" }) : undefined })).status;
  gleich([await fremd("GET"), await fremd("POST")], [401, 401], "ohne Anmeldung: weder Vorschau noch Schließen");
  const route = async (methode: "get" | "post", body: any = {}) => { const res: any = { code: 200, body: null, status(c: number) { this.code = c; return this; }, json(b: any) { this.body = b; return this; } }; await LM.stack.find((l: any) => l.route?.path === pfad && l.route.methods[methode]).route.stack.at(-1).handle({ body, chef: { agentId: null, stufe: "inhaber" } }, res); return res; };
  const vorschau = await route("get"), ohneJa = await route("post", { go: "ja bitte" }), nochOffen = (await aufgabe(a76)).status;
  ok(vorschau.body.ok && vorschau.body.trocken === true && vorschau.body.geschlossen.length === 2 && ohneJa.code === 400 && nochOffen !== "erledigt", "Vorschau und ein Klick ohne „JA“ schreiben nichts");
  const mitJa = await route("post", { go: "JA" }); ok(mitJa.body.ok && mitJa.body.trocken === false && (await aufgabe(a76)).status === "erledigt" && (await aufgabe(a82)).status === "erledigt" && (await aufgabe(a77)).status !== "erledigt", "mit „JA“ schließen genau diese zwei");
}

await new Promise<void>((r) => server.close(() => r()));
console.log(`\nE-692 (mit Datenbank): ${gut} gut, ${rot} rot`); process.exit(rot ? 1 : 0);
