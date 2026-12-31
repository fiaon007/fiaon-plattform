/**
 * E-667 — Prüfstand: die tägliche Erinnerung an die offene Prüfung. Sendet nichts.
 * node_modules/.bin/tsx scripts/pruef-e667-erinnerung.ts          Regeln und Texte (ohne Datenbank)
 * … mit DATABASE_URL auf 127.0.0.1                                 dazu Aufnahme, Versand (Gmail nachgestellt), Stopp, Wieder-Öffnen, Abmelden
 * PRUEF_HTML=<ordner>                                              legt die Mails als HTML ab
 */
import * as E from "../shared/fiaon-pruef-erinnerung";
import { writeFileSync, mkdirSync } from "fs";
let gut = 0, schlecht = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else { schlecht++; console.log("FEHLT:", t); } };
const um = (tag: string, uhr: string) => new Date(`${tag}T${uhr}:00+01:00`);
const plus = (tag: string, n: number) => new Date(Date.parse(`${tag}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// ── 1. Drei Wochen im Zehn-Minuten-Takt ──
function leben(opt: { gueltig: number; schrittAb?: { tag: number; uhr: string; schritt: E.ErinnerungSchritt }; stunde?: number }) {
  const start = "2027-01-04"; let bis = plus(start, opt.gueltig), verlaengert = false, schritt: E.ErinnerungSchritt = "start", da: Date | null = null, ende = "";
  const gesendet: { art: string; tag: string; uhr: string }[] = [];
  for (let t = um(start, "14:10").getTime(); t < um(plus(start, Math.max(26, opt.gueltig + 14)), "23:50").getTime() && !ende; t += 600_000) {
    const jetzt = new Date(t);
    if (opt.schrittAb && schritt === "start" && jetzt >= um(plus(start, opt.schrittAb.tag), opt.schrittAb.uhr)) { schritt = opt.schrittAb.schritt; da = jetzt; }
    const w = E.erinnerungWahl({ jetzt, startTag: start, stunde: opt.stunde ?? 14, gesendet, gueltigBis: bis, verlaengert, schritt, zuletztDa: da });
    if ("ende" in w) ende = w.ende;
    if ("art" in w) {
      const { tag } = E.berlinTagStunde(jetzt);
      if (w.art === "wieder_offen") { bis = plus(tag, E.ERINNERUNG_VORGABE.wiederTage); verlaengert = true; }
      gesendet.push({ art: w.art, tag, uhr: jetzt.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) });
    }
  }
  return { gesendet, ende, start };
}
{
  const l = leben({ gueltig: 7 });
  ok(l.gesendet.map((g) => g.art).join() === "tag1,tag2,tag3,tag4,tag5,endet_morgen,endet_heute,wieder_offen,letzte", `Folge ohne Reaktion: ${l.gesendet.map((g) => g.art).join()}`);
  ok(l.gesendet.slice(0, 7).every((g, i) => g.tag === plus(l.start, i + 1)), "sieben Tage lang jeden Tag eine");
  // E-683 (Justin 31.12.2026): jeden Tag eine andere Uhrzeit; am ersten Tag die seiner Anfrage, am letzten spätestens mittags.
  ok(l.gesendet[0].uhr === "14:00", `erster Tag zur Uhrzeit der Anfrage: ${l.gesendet[0].uhr}`);
  ok(l.gesendet.slice(1, 6).every((g, i) => Number(g.uhr.slice(0, 2)) === E.erinnerungStunde(i + 2, 14)), `danach wechselnd: ${l.gesendet.map((g) => g.uhr).join()}`);
  ok(Number(l.gesendet[6].uhr.slice(0, 2)) <= 12, `letzter Tag spätestens mittags: ${l.gesendet[6].uhr}`);
  ok(new Set(l.gesendet.map((g) => g.tag)).size === l.gesendet.length, "nie zwei an einem Tag"); ok(new Set(l.gesendet.map((g) => g.art)).size === l.gesendet.length, "nie zweimal dieselbe");
  ok(l.ende === "Reservierung vorbei", "danach ist Schluss");
  const b = leben({ gueltig: 7, schrittAb: { tag: 0, uhr: "15:00", schritt: "vorhaben" } });
  ok(b.gesendet[0].art === "begonnen" && b.gesendet[0].tag === b.start && b.gesendet[0].uhr === "16:00", `angefangen um 15 Uhr → eine Stunde später: ${JSON.stringify(b.gesendet[0])}`);
  const n = leben({ gueltig: 7, schrittAb: { tag: 1, uhr: "22:00", schritt: "zahlen" } });
  ok(n.gesendet[1].art === "begonnen" && n.gesendet[1].uhr === "08:00" && n.gesendet[1].tag === plus(n.start, 2), `nachts angefangen → morgens um acht: ${JSON.stringify(n.gesendet[1])}`);
  const s = leben({ gueltig: E.ERINNERUNG_TAGE, stunde: 23 });
  ok(s.gesendet[0].uhr === "19:00", `Anfrage um 23 Uhr → um 19 Uhr: ${s.gesendet[0].uhr}`);
  // E-683 (31.12.2026): vorher nach Tag 5 eine Woche Ruhe, jetzt 28 Tage lang jeden Tag ein eigener Gedanke zu wechselnder Uhrzeit.
  ok(E.ERINNERUNG_TAGE === 28 && s.gesendet.map((g) => g.art).slice(0, 28).join() === [...E.TAG_ARTEN, "endet_morgen", "endet_heute"].join() && s.gesendet[27].tag === plus(s.start, 28), "28 Tage, jeden Tag eine andere Mail");
  ok(s.gesendet.slice(0, 28).every((g, i, f) => !i || g.uhr.slice(0, 2) !== f[i - 1].uhr.slice(0, 2)), `nie zweimal hintereinander dieselbe Stunde: ${s.gesendet.map((g) => g.uhr.slice(0, 2)).join()}`);
  for (let h = 0; h < 24; h++) for (let n = 1; n <= 28; n++) { const x = E.erinnerungStunde(n, h); if (x < 8 || x > 19) ok(false, `Stunde außerhalb: Tag ${n}, Anfrage ${h} → ${x}`); }
  const kurz = leben({ gueltig: 3 });
  ok(kurz.gesendet.slice(0, 3).map((g) => g.art).join() === "tag1,endet_morgen,endet_heute", "kurze Reservierung: die letzten zwei Tage gehen vor");
}
// ── 2. Jede Mail in jedem Schritt an der Wortwand ──
const LP = await import("../server/lib/fiaon-global-lead-post"), SP = await import("../server/lib/fiaon-lead-selbst-pruefung");
const wohin = process.env.PRUEF_HTML; if (wohin) mkdirSync(wohin, { recursive: true });
const betreffe = new Set<string>();
for (const art of E.ERINNERUNG_ARTEN) for (const schritt of ["start", "handy", "vorhaben", "zahlen", "gesellschaft"] as const) for (const person of [null, "Daniel Hafner"]) {
  if (art === "begonnen" && schritt === "start") continue;
  const m = E.erinnerungMail(art, { jetzt: um("2027-01-06", "14:00"), anredeName: "Herr Mustermann", schritt, link: "https://fiaon.com/business/pruefung/FIAON-IA-MUSTER.0.muster?weiter=1&e=" + art, bisText: "Montag, 11. Januar", terminLink: person ? null : "https://fiaon.com/g/Muster0001", vorgang: "FIAON-IA-MUSTER", ansprechperson: person });
  const funde = await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(m)); ok(!funde.length, `${art}/${schritt}: Wand: ${funde.join("; ")}`);
  ok(!/unverbindlich|kostenlos|keine Zusage|letzte Chance|Angebot|—/i.test(m.text), `${art}/${schritt}: gesperrte Wörter`); ok(m.betreff.length <= 45, `${art}: Betreff kurz genug (${m.betreff.length})`);
  betreffe.add(m.betreff);
  if (wohin && !person && (schritt === "start" || (art === "begonnen" && schritt === "vorhaben"))) writeFileSync(`${wohin}/${art}.html`, (await SP.selbstMailHtml(m, { signaturHtml: "<p>Justin Schwarzott</p>", signaturText: "Justin Schwarzott" }, "Sie bekommen diese Erinnerung, weil Sie Ihre Prüfung bei FIAON Global angefragt haben.", "https://fiaon.com/api/fiaon/global/pruef-erinnerung/aus/1.x")).html);
}
ok(betreffe.size === E.ERINNERUNG_ARTEN.length, "jede Mail hat ihren eigenen Betreff");
const { mimeNeu } = await import("../server/lib/fiaon-gmail");
const kopf = (o: object) => Buffer.from(mimeNeu({ von: "js@fiaon.com", an: "a@b.example", betreff: "x", text: "x", html: "x", ...o } as any), "base64url").toString("utf8").split("\r\n\r\n")[0];
ok(/List-Unsubscribe: <https:\/\/x\.example\/a>, <mailto:js@fiaon\.com\?subject=Stopp>/.test(kopf({ abmelden: "js@fiaon.com", abmeldenUrl: "https://x.example/a" })) && /List-Unsubscribe-Post: List-Unsubscribe=One-Click/.test(kopf({ abmelden: "js@fiaon.com", abmeldenUrl: "https://x.example/a" })), "Abmelden mit einem Klick steht im Kopf");
ok(!/Unsubscribe-Post/.test(kopf({ abmelden: "js@fiaon.com" })), "andere Mails unverändert");

// ── 2b. Jeder Danke-Knopf führt dorthin, was er verspricht ──
const LW = await import("../shared/fiaon-lead-weg"), form = (await import("../shared/meta-formular-fassung4.json")).default;
ok(form.thank_you_page.website_url === LW.META_DANKE_URL_PRUEFUNG && form.follow_up_action_url === LW.META_DANKE_URL_PRUEFUNG && form.thank_you_page.button_text === "Prüfung starten", "Formular Fassung 4 zeigt auf den Prüfungs-Knopf");
ok(form.name.startsWith("FIAON Global") && form.name.includes("WhatsApp"), "Formularname trägt die Weiche");
if (process.env.PRUEF_PORT) {
  const ziel = async (q: string) => (await fetch(`http://127.0.0.1:${process.env.PRUEF_PORT}/gb${q}`, { redirect: "manual" })).headers.get("location");
  const { sqlPool: db } = await import("../server/lib/db-pool");
  await db`INSERT INTO fiaon_settings (key, value, updated_at) VALUES ('lead_selbst_pruefung_an', '1', NOW()) ON CONFLICT (key) DO UPDATE SET value = '1'`;
  const roh = encodeURIComponent("{{lead_id}}");
  ok(await ziel(`?p=1&lid=${roh}`) === "/business/bereit", "Schalter an, „Prüfung starten“ → Prüfung"); ok(await ziel(`?lid=${roh}`) === "/#gespraech", "Schalter an, alter Knopf „Termin wählen“ → Kalender");
  await db`UPDATE fiaon_settings SET value = '0' WHERE key = 'lead_selbst_pruefung_an'`; ok(await ziel(`?p=1&lid=${roh}`) === "/#gespraech", "Schalter aus → Kalender");
}
// ── 3. Mit der Prüfstand-Datenbank ──
if (/@127\.0\.0\.1[:/]/.test(process.env.DATABASE_URL ?? "")) {
  const { sqlPool } = await import("../server/lib/db-pool");
  const M = await import("../server/lib/fiaon-pruef-erinnerung"), A = await import("../server/lib/fiaon-global-angebot"), PD = await import("../server/lib/fiaon-pruef-daten");
  const post: any[] = []; const antworten = new Set<string>(); let kaputt: Error | null = null;
  LP.leadPostGmailSetzen({
    senden: async (p, i) => { if (kaputt) throw kaputt; post.push({ p, ...i }); return { id: `g${Date.now()}${post.length}`, threadId: `t${post.length}` }; },
    suchen: async (_p, q) => [...antworten].some((a) => q.includes(a)) ? [{ id: "x", threadId: "x" }] : [], absender: async () => ({ name: "Justin Schwarzott", signaturHtml: "<p>Justin</p>", signaturText: "Justin" }),
  } as any);
  await M.erinnerungSchema(); await sqlPool`DELETE FROM fiaon_pruef_erinnerung`;
  {
    // Verschickte Seiten bleiben, wie sie sind: Erst Seiten nach dem Einschalten bekommen den neuen Weg.
    const PH = await import("../server/lib/fiaon-pruef-phasen"), KC = await import("../server/lib/fiaon-global-angebot-kapital-c"), PF = await import("../shared/fiaon-pruef-phasen");
    const [alt] = (await sqlPool`SELECT id, angebot_ref, gueltig_bis::text AS bis FROM fiaon_global_angebote WHERE status = 'offen' AND gueltig_bis >= CURRENT_DATE AND fassung LIKE 'IA-KAPITAL-%-C' ORDER BY id DESC LIMIT 1`) as any[];
    const token = A.angebotTokenErzeugen(alt.angebot_ref, alt.bis);
    const sicht = async () => (await KC.kapitalCKundenSicht(token, (await A.angebotLesen({ ref: alt.angebot_ref }))!)).body as any;
    await sqlPool`DELETE FROM fiaon_settings WHERE key IN (${PF.PRUEF_PHASEN_AB}, ${PF.PRUEF_PHASEN_AUCH})`;
    await PH.pruefPhasenSchalten(false); const aus = await sicht();
    await PH.pruefPhasenSchalten(true); const an = await sicht(), roh = async () => JSON.stringify((await sqlPool`SELECT parameter, kunde, updated_at::text FROM fiaon_global_angebote WHERE id = ${alt.id}`)[0]);
    ok(!an.phasen && JSON.stringify(aus) === JSON.stringify(an) && an.textHash === aus.textHash, "eingeschaltet: verschickte Seite Zeichen für Zeichen gleich, Vertrag unverändert");
    const vorher = await roh(); const r = await PH.pruefPhase(token, { phase: "person" }, { ip: "10.6.6.7", userAgent: "pruef" } as any);
    ok(r.status === 409 && vorher === await roh(), "der neue Weg lässt sich an ihr auch nicht von Hand auslösen, nichts geschrieben");
    const [m] = (await sqlPool`SELECT MAX(id)::int AS id FROM fiaon_global_angebote`) as any[]; ok(await PH.pruefPhasenFuer(m.id + 1) && !(await PH.pruefPhasenFuer(m.id)), "die nächste neue Seite bekommt ihn");
    await sqlPool`UPDATE fiaon_settings SET value = '1' WHERE key = ${PF.PRUEF_PHASEN_AB}`; await PH.pruefPhasenSchalten(true); ok((await sicht()).phasen, "neue Seite: Führung ist da"); ok((await PH.pruefPhase(token, { phase: "vorhaben", branche: PF.PRUEF_BRANCHEN[0].wert, zwecke: ["ware"] }, { ip: "10.6.6.8", userAgent: "pruef" } as any)).status === 200, "neue Seite: Schritt „Vorhaben“ wird gespeichert"); ok((await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${PF.PRUEF_PHASEN_AB}`)[0].value === "1", "aus und wieder an verschiebt die Grenze nicht");
  }
  const kennung = Date.now().toString(36).slice(-5).toUpperCase();
  const seite = async (i: number, tage: number): Promise<{ id: number; ref: string; mail: string }> => {
    const ref = `FIAON-IA-E${kennung}${i}`, mail = `e667-${kennung}-${i}@beispiel.example`.toLowerCase();
    const [r] = (await sqlPool`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, pruefbericht, status, gueltig_bis, erstellt_von, schalter, created_at, updated_at)
      SELECT ${ref}, fassung, ((CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE kunde END) - 'geburtsdatum' - 'strasse' - 'ort') || ${sqlPool.json({ email: mail, vorname: "Max", nachname: "Mustermann" } as any)}, parameter, buergin, pruefbericht, 'offen', (NOW() AT TIME ZONE 'Europe/Berlin')::date + ${tage}::int, 'Prüfstand', '{}'::jsonb, NOW() - INTERVAL '9 days', NOW() - INTERVAL '9 days'
        FROM fiaon_global_angebote WHERE fassung LIKE 'IA-KAPITAL-%-C' ORDER BY id DESC LIMIT 1 RETURNING id`) as any[];
    return { id: Number(r.id), ref, mail };
  };
  const gesendetVor = async (x: { ref: string; mail: string }, stunden: number) => sqlPool`INSERT INTO fiaon_mail_log (event, empfaenger, status, ausgeloest_von, ausgeloest_agent_id, payload, created_at) VALUES ('global_pruefmail_office', ${x.mail}, 'versandt', 'Daniel Hafner', 8, ${sqlPool.json({ angebot: x.ref } as any)}, NOW() - ${`${stunden} hours`}::interval)`;
  const zeile = async (id: number) => ((await sqlPool`SELECT * FROM fiaon_pruef_erinnerung WHERE angebot_id = ${id}`) as any[])[0];
  const heute = E.berlinTagStunde(new Date()).tag, mittag = new Date(`${heute}T15:00:00+01:00`);
  await sqlPool`DELETE FROM fiaon_settings WHERE key IN ('pruef_erinnerung_an', 'pruef_erinnerung_ab')`;
  ok((await M.erinnerungLauf(mittag)).aus, "Schalter aus: der Lauf tut nichts");
  const alt = await seite(0, 5); await gesendetVor(alt, 80);
  await M.erinnerungSchalten(true); await sqlPool`UPDATE fiaon_settings SET value = ${new Date(Date.now() - 60 * 3_600_000).toISOString()} WHERE key = 'pruef_erinnerung_ab'`;
  const a = await seite(1, 5), b = await seite(2, 5), c = await seite(3, 0), d = await seite(4, 5), f = await seite(5, 5), g = await seite(6, 5);
  for (const x of [a, b, c, d, f, g]) await gesendetVor(x, 30);
  await PD.pruefDatenSetzen(b.id, { handy: { nummer: "", art: "spaeter", am: new Date().toISOString() } as any, vorhaben: { branche: "it", zwecke: ["wachstum"] } as any });
  await sqlPool`UPDATE fiaon_global_angebote SET kunde = (CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE kunde END) || '{"geburtsdatum":"1980-01-01","strasse":"Weg 1","plz":"80331","ort":"München"}'::jsonb WHERE id = ${b.id}`;
  await sqlPool`UPDATE fiaon_global_angebote SET status = 'eingereicht' WHERE id = ${d.id}`; antworten.add(f.mail);
  await sqlPool`INSERT INTO fiaon_mail_log (event, empfaenger, status, payload, created_at) VALUES ('global_info', ${g.mail}, 'versandt', '{}'::jsonb, NOW())`;
  const l = await M.erinnerungLauf(mittag);
  ok(!(await zeile(alt.id)), "Prüf-Mail von vor dem Einschalten: bleibt draußen");
  const meine = async () => Number(((await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_pruef_erinnerung WHERE angebot_ref LIKE ${`FIAON-IA-E${kennung}%`}`) as any[])[0].n);
  ok((await meine()) === 5 && post.filter((x) => x.an.startsWith(`e667-${kennung.toLowerCase()}-`)).length === 3, `aufgenommen ${await meine()}, versandt ${post.length} (${post.map((x) => x.betreff).join(" | ")})`);
  const von = (x: { mail: string }) => post.filter((m) => m.an === x.mail);
  ok(von(a)[0]?.betreff === "Ihre Prüfung wartet auf Sie" && von(a)[0].p === "welcome@fiaon.com" && /Daniel/.test(von(a)[0].vonName) && von(a)[0].antwortAn?.email, `Office-Seite: aus welcome@ mit dem Namen der Gesprächsperson (${von(a)[0]?.vonName})`);
  ok(/\/business\/angebot\/[^"?]+\?weiter=1&amp;e=tag1/.test(von(a)[0]?.html ?? "") && /pruef-erinnerung\/aus\/\d+\.[0-9a-f]{32}/.test(von(a)[0]?.abmeldenUrl ?? ""), "Knopf öffnet den offenen Schritt, Abmelden mit einem Klick");
  ok(von(b)[0]?.betreff === "Ihre Angaben sind gespeichert" && /Ihre Zahlen im Überblick/.test(von(b)[0].text), `begonnen: nennt den nächsten Schritt (${von(b)[0]?.betreff})`);
  // E-683 (Justin 31.12.2026): Die Seite bleibt so lange offen, wie erinnert wird — 28 Tage ab der ersten Mail. c war nur bis heute reserviert.
  const bisC = async () => ((await sqlPool`SELECT gueltig_bis::text AS bis, updated_at < NOW() - INTERVAL '1 day' AS ruhig FROM fiaon_global_angebote WHERE id = ${c.id}`) as any[])[0];
  const startC = E.berlinTagStunde(new Date((await zeile(c.id)).start_am)).tag, bc = await bisC();
  ok(bc.bis === plus(startC, E.ERINNERUNG_TAGE) && bc.ruhig && von(c)[0]?.betreff === "Ihre Prüfung wartet auf Sie", `kurze Reservierung gilt jetzt bis ${bc.bis}, erste Mail „${von(c)[0]?.betreff}“`);
  await sqlPool`UPDATE fiaon_pruef_erinnerung SET start_am = NOW() - ${`${E.ERINNERUNG_TAGE} days`}::interval, gesendet = '[]'::jsonb WHERE angebot_id = ${c.id}`; await sqlPool`UPDATE fiaon_global_angebote SET gueltig_bis = ${heute}::date WHERE id = ${c.id}`;
  await M.erinnerungLauf(mittag); ok(von(c)[1]?.betreff === "Ihre Reservierung endet heute" && (await bisC()).bis === heute, `letzter der 28 Tage (${von(c)[1]?.betreff}, bis ${(await bisC()).bis})`);
  ok(!(await zeile(d.id)), "schon gestartet: gar nicht aufgenommen"); ok(!von(f).length && (await zeile(f.id)).stopp_grund === "hat geantwortet", "Antwort im Postfach: Stopp"); ok(!von(g).length && !(await zeile(g.id)).stopp_am, "heute ging schon eine andere Mail: Pause, kein Stopp");
  const n = post.length; await M.erinnerungLauf(new Date(mittag.getTime() + 600_000)); ok(post.length === n, "der nächste Lauf schickt nichts doppelt");
  // Netz reißt ab: gilt nach einer halben Stunde als gesendet, nie ein zweites Mal.
  const h = await seite(7, 5); await gesendetVor(h, 30); kaputt = new Error("socket hang up"); await M.erinnerungLauf(mittag); kaputt = null;
  const hz = await zeile(h.id); if (hz.laeuft) { await sqlPool`UPDATE fiaon_pruef_erinnerung SET laeuft = NOW() - INTERVAL '40 minutes' WHERE angebot_id = ${h.id}`; await M.erinnerungLauf(mittag); ok(!von(h).length && (await zeile(h.id)).gesendet.length === 1, "Abbruch beim Senden: keine doppelte Mail"); } else ok(true, "");
  // Abmelden
  const aus = M.erinnerungAusLink(a.id).split("/").pop(); ok(M.erinnerungAusLesen(aus) === a.id && M.erinnerungAusLesen(`${a.id}.${"0".repeat(32)}`) === null, "Abmelde-Link: nur die echte Unterschrift zählt");
  await M.erinnerungStoppen(a.id, "abgemeldet"); await M.erinnerungLauf(new Date(mittag.getTime() + 864e5)); ok(von(a).length === 1, "abgemeldet: morgen kommt nichts mehr");
  // Abgelaufen seit drei Tagen → einmal wieder geöffnet
  const w = await seite(8, -3); await gesendetVor(w, 50); const vorher = post.length; await M.erinnerungLauf(new Date(`${heute}T19:10:00+01:00`));
  const [wz] = (await sqlPool`SELECT status, gueltig_bis::text AS bis FROM fiaon_global_angebote WHERE id = ${w.id}`) as any[];
  ok(von(w)[0]?.betreff === "Ihre Prüfung ist wieder geöffnet" && wz.status === "offen" && wz.bis === plus(heute, 7), `wieder geöffnet bis ${wz.bis} (${von(w)[0]?.betreff ?? `nichts gesendet, ${(await zeile(w.id))?.stand}`}, ${post.length - vorher} Mail)`);
  // Der Kunde öffnet selbst
  const s = await seite(9, -5), tk = A.angebotTokenErzeugen(s.ref, plus(heute, -5)), schalter = A.schalterAus({} as any);
  const v1 = await A.angebotKundenSicht(tk, schalter); ok(v1.status === 410 && v1.body.wiederOeffnen === true, "abgelaufene Prüfung bietet das Wieder-Öffnen an");
  const auf = await M.selbstWiederOeffnen(tk); ok(auf.status === 200 && String(auf.body.pfad).startsWith("/business/angebot/"), "ein Klick öffnet sie");
  ok((await A.angebotKundenSicht(String(auf.body.pfad).split("/").pop()!.replace(/%2E/gi, "."), schalter)).status === 200, "die Seite geht mit dem neuen Link auf");
  await sqlPool`UPDATE fiaon_global_angebote SET gueltig_bis = gueltig_bis - 20 WHERE id = ${s.id}`; ok((await M.selbstWiederOeffnen(tk)).status === 409, "ein zweites Mal geht es nicht");
  await M.erinnerungSchalten(false); ok((await A.angebotKundenSicht(A.angebotTokenErzeugen(alt.ref, plus(heute, 5)), schalter)).status === 200, "Schalter aus: offene Seiten wie bisher");
  // Aufräumen: nur die eigenen Zeilen dieses Laufs
  await sqlPool`DELETE FROM fiaon_pruef_erinnerung WHERE angebot_ref LIKE ${`FIAON-IA-E${kennung}%`}`; await sqlPool`DELETE FROM fiaon_global_angebote WHERE angebot_ref LIKE ${`FIAON-IA-E${kennung}%`}`; await sqlPool`DELETE FROM fiaon_mail_log WHERE empfaenger LIKE ${`e667-${kennung.toLowerCase()}-%`}`; await sqlPool`DELETE FROM fiaon_settings WHERE key IN ('pruef_erinnerung_an', 'pruef_erinnerung_ab')`;
}
console.log(`E-667 Erinnerung: ${gut} bestanden, ${schlecht} fehlen`); process.exit(schlecht ? 1 : 0);
