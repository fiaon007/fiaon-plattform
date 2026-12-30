// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-669 (30.12.2026): DIE PRÜF-MAIL NACHHOLEN — Liste, Sperren, Versand, Erinnerung danach, vergessene Office-Mail,
// alter Link → neue Seite. Nur gegen die Prüfstand-Datenbank (127.0.0.1), Gmail ist eine Attrappe. Nur erfundene Menschen.
//   CRONS=aus DATABASE_URL=postgresql://…@127.0.0.1/… node_modules/.bin/tsx scripts/pruef-e669-nachholen.ts
// ═══════════════════════════════════════════════════════════════════════════
if (!/@127\.0\.0\.1[:/]/.test(process.env.DATABASE_URL ?? "") || String(process.env.CRONS).toLowerCase() !== "aus") { console.error("ABBRUCH: nur mit der Prüfstand-Datenbank und CRONS=aus."); process.exit(3); }
let gut = 0, rot = 0;
const ok = (b: unknown, t: string) => { if (b) gut++; else rot++; console.log(`${b ? "✓" : "✗ ROT"} ${t}`); };
const { sqlPool: q } = await import("../server/lib/db-pool");
const LP = await import("../server/lib/fiaon-global-lead-post"), SP = await import("../server/lib/fiaon-lead-selbst-pruefung"), M = await import("../server/lib/fiaon-pruef-erinnerung");
const A = await import("../server/lib/fiaon-global-angebot"), LW = await import("../server/lib/fiaon-lead-weg");
const post: any[] = []; let kaputt: Error | null = null; let imGesendet = false; const handmail = new Set<string>();
LP.leadPostGmailSetzen({
  senden: async (p: string, i: any) => { if (kaputt) throw kaputt; post.push({ p, ...i }); return { id: `n${Date.now()}${post.length}`, threadId: `t${Date.now()}${post.length}` }; },
  schonGeschrieben: async (an: string) => handmail.has(an), gesendetSuchen: async () => imGesendet ? { id: `f${Date.now()}`, threadId: `f${Date.now()}` } : null, suchen: async () => [],
  absender: async () => ({ name: "Justin Schwarzott", signaturHtml: "<p>Justin</p>", signaturText: "Justin" }),
} as any);
await LP.pruefNachholSchema(); await SP.selbstPruefungSchalten(true); await M.erinnerungSchema();
await q`DELETE FROM fiaon_pruef_nachholen`;
const K = Date.now().toString(36).slice(-5), tel = () => `+49170${Math.floor(1e7 + Math.random() * 8.9e7)}`;
const antw = [{ schluessel: "vorhaben", frage: "Was planen Sie?", antwort: "Weg zum Kapital", code: "vorhaben_1" }, { schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen?", antwort: "100.000 $ – 250.000 $", code: "kapitalrahmen_ziel_2" }, { schluessel: "wann_starten", frage: "Wann?", antwort: "Sofort", code: "wann_starten_1" }];
const lead = async (n: string, o: { name?: string; tage?: number; land?: string } = {}) => {
  const mail = `e669-${K}-${n}@beispiel.example`;
  const [a] = (await q`INSERT INTO fiaon_anfragen (art, name, email, telefon, land, text, ip, created_at) VALUES ('global', ${o.name ?? "Max Mustermann"}, ${mail}, ${tel()}, ${o.land ?? "DE"}, 'Anfrage über das Formular', 'meta-sofortformular', NOW() - ${`${o.tage ?? 20} days`}::interval) RETURNING id`) as any[];
  await q`INSERT INTO fiaon_lead_dossier (anlass, anlass_id, anfrage_id, antworten) VALUES ('anfrage', ${a.id}, ${a.id}, ${q.json(antw as any)})`;
  return { id: Number(a.id), mail };
};
const stand = async (id: number) => ((await q`SELECT * FROM fiaon_pruef_nachholen WHERE anfrage_id = ${id}`) as any[])[0];
const von = (x: { mail: string }) => post.filter((m) => m.an === x.mail);
const mittag = new Date("2027-01-12T12:00:00+01:00"), sonntag = new Date("2027-01-10T12:00:00+01:00"), nacht = new Date("2027-01-12T22:00:00+01:00");

const a = await lead("a"), b = await lead("b", { name: "Max" }), c = await lead("c"), d = await lead("d"), e = await lead("e"), f = await lead("f");
await q`INSERT INTO fiaon_lead_post (anfrage_id, richtung, art, am) VALUES (${c.id}, 'ein', 'ruecklaeufer', NOW())`;
handmail.add(d.mail);
await q`INSERT INTO fiaon_mail_log (event, empfaenger, status, payload, created_at) VALUES ('global_lead_pruefmail', ${e.mail}, 'versandt', '{}'::jsonb, NOW() - INTERVAL '3 days')`;
const [alt] = (await q`SELECT COUNT(*)::int AS n FROM fiaon_global_angebote`) as any[];
ok(await LP.pruefNachholAuftrag([a, b, c, d, e, f].map((x) => ({ anfrageId: x.id })), "Prüfstand") === 6, "sechs Leads auf die Liste gesetzt");
ok(await LP.pruefNachholAuftrag([{ anfrageId: a.id }], "Prüfstand") === 0, "ein zweites Mal ändert nichts");
await q`DELETE FROM fiaon_lead_weg WHERE anfrage_id = ${f.id}`;
await LW.leadCodeSichern(f.id, {}); await q`UPDATE fiaon_lead_weg SET abgemeldet_am = NOW() WHERE anfrage_id = ${f.id}`;
ok(await LP.pruefNachholLauf(sonntag) === 0 && await LP.pruefNachholLauf(nacht) === 0 && post.length === 0, "Sonntag und nachts geht nichts hinaus");
await M.erinnerungSchalten(true);
const n1 = await LP.pruefNachholLauf(mittag);
ok(n1 === 1 && von(a).length === 1, `genau eine Mail, an den passenden Lead (${n1})`);
ok(von(a)[0]?.p === "js@fiaon.com" && von(a)[0]?.betreff === "Ihre Prüfung liegt bereit" && /\/business\/(angebot|pruefung)\/FIAON-IA-/.test(von(a)[0]?.html ?? ""), `Betreff, Absender und eigener Link stimmen (${von(a)[0]?.betreff})`);
{ const s = await stand(a.id); ok(s.stand === "gesendet" && s.gmail_id, `Liste sagt „gesendet“${s.grund ? ` (${s.grund})` : ""}`); }
for (const [x, t, muster] of [[b, "nur ein Vorname", /./], [c, "Adresse kam zurück", /./], [e, "hat die Prüf-Mail schon", /schon/], [f, "abgemeldet", /./]] as const) { const s = await stand(x.id); ok(s.stand === "ausgelassen" && muster.test(s.grund ?? "") && !von(x).length, `${t}: keine Mail (${s.grund})`); }
{ const s = await stand(d.id); ok(s.stand === "offen" && !von(d).length, `heute schon von Hand geschrieben: wartet (${s.grund})`); }
{ const [neu] = (await q`SELECT COUNT(*)::int AS n FROM fiaon_global_angebote`) as any[]; ok(neu.n === alt.n + 1, `genau eine neue Seite angelegt (${neu.n - alt.n})`); }
await LP.pruefNachholLauf(mittag); ok(post.length === 1, "der nächste Lauf schickt nichts doppelt");
handmail.clear(); await LP.pruefNachholLauf(mittag); ok(von(d).length === 1, "am nächsten Tag geht die wartende Mail von selbst");
await M.erinnerungAufnehmen((await M.erinnerungEinstellung?.())?.ab ?? new Date(Date.now() - 3_600_000).toISOString());
{ const r = (await q`SELECT e.angebot_id, e.start_am, w.nachfass_faellig FROM fiaon_pruef_erinnerung e JOIN fiaon_lead_weg w ON w.anfrage_id = e.anfrage_id WHERE e.anfrage_id = ${a.id}`) as any[]; ok(r.length === 1 && r[0].nachfass_faellig === null, "danach übernimmt die tägliche Erinnerung, der alte Nachfass schweigt"); }

// Alter Lead mit früherem Willkommen: Der Plan zählt ab der Prüf-Mail.
const g = await lead("g"); await LW.leadCodeSichern(g.id, {}); await q`UPDATE fiaon_lead_weg SET willkommen_status = 'gesendet', willkommen_am = NOW() - INTERVAL '20 days' WHERE anfrage_id = ${g.id}`;
await LP.pruefNachholAuftrag([{ anfrageId: g.id }], "Prüfstand"); await LP.pruefNachholLauf(mittag); ok(von(g).length === 1, "Lead mit altem Willkommen bekommt die Prüf-Mail");
await M.erinnerungAufnehmen(new Date(Date.now() - 3_600_000).toISOString());
{ const [r] = (await q`SELECT start_am FROM fiaon_pruef_erinnerung WHERE anfrage_id = ${g.id}`) as any[]; ok(r && Date.now() - new Date(r.start_am).getTime() < 600_000, "und steht im Erinnerungsplan, gezählt ab der Prüf-Mail"); }

// Seite aus dem Office: derselbe Link, keine neue Seite, auch wenn ein Gespräch war.
const h = await lead("h"), ref = `FIAON-IA-N${K.toUpperCase()}`;
const machSeite = async (r: string, mail: string, tage: number) => Number(((await q`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, pruefbericht, status, gueltig_bis, erstellt_von, schalter, created_at, updated_at)
  SELECT ${r}, fassung, (CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE kunde END) || ${q.json({ email: mail, vorname: "Max", nachname: "Mustermann" } as any)}, parameter, buergin, pruefbericht, 'offen', (NOW() AT TIME ZONE 'Europe/Berlin')::date + ${tage}::int, 'Prüfstand', schalter, NOW(), NOW()
    FROM fiaon_global_angebote WHERE fassung LIKE 'IA-KAPITAL-%-C' ORDER BY id DESC LIMIT 1 RETURNING id`) as any[])[0].id);
const sid = await machSeite(ref, h.mail, 9);
const [vor] = (await q`SELECT COUNT(*)::int AS n FROM fiaon_global_angebote`) as any[];
await LP.pruefNachholAuftrag([{ anfrageId: h.id, angebotId: sid }], "Prüfstand"); await LP.pruefNachholLauf(mittag);
{ const [nach] = (await q`SELECT COUNT(*)::int AS n FROM fiaon_global_angebote`) as any[]; ok(von(h).length === 1 && (von(h)[0].html as string).includes(ref) && nach.n === vor.n, "bestehende Seite: dieselbe Mail mit genau ihrem Link, keine zweite Seite"); }
{ const [w] = (await q`SELECT selbst_angebot_id FROM fiaon_lead_weg WHERE anfrage_id = ${h.id}`) as any[]; ok(Number(w.selbst_angebot_id) === sid, "Seite mit dem Lead verknüpft"); }

const h2 = await lead("h2"), ref2 = `FIAON-IA-R${K.toUpperCase()}`, sid2 = await machSeite(ref2, h2.mail, 9), ref3 = `FIAON-IA-S${K.toUpperCase()}`, sid3 = await machSeite(ref3, h2.mail, 9);
await q`UPDATE fiaon_global_angebote SET status = 'eingereicht' WHERE id = ${sid3}`; await LP.pruefNachholAuftrag([{ anfrageId: h2.id, angebotId: sid2 }], "Prüfstand"); await LP.pruefNachholLauf(mittag);
ok(!von(h2).length && (await stand(h2.id)).stand === "ausgelassen", `wer schon gestartet hat, bekommt nichts (${(await stand(h2.id)).grund})`);

const h3 = await lead("h3"), ref4 = `FIAON-IA-T${K.toUpperCase()}`, sid4 = await machSeite(ref4, h3.mail, 9);
await q`INSERT INTO fiaon_mail_log (event, empfaenger, status, payload, created_at) VALUES ('global_pruefmail_office', ${h3.mail}, 'versandt', '{}'::jsonb, NOW() - INTERVAL '2 days')`; await LP.pruefNachholAuftrag([{ anfrageId: h3.id, angebotId: sid4 }], "Prüfstand"); await LP.pruefNachholLauf(mittag);
ok(!von(h3).length && (await stand(h3.id)).stand === "ausgelassen", `Prüfung schon aus dem Office geschickt: keine zweite (${(await stand(h3.id)).grund})`);

// E-671: Nach dem Telefonat die Prüfung schicken — Liste, Sperren, Auswahl, Text.
{
  const TEL = await import("../server/lib/fiaon-pruef-telefonat");
  const mitKarte = async (x: string, ergebnisse: [string, number][], status = "in_arbeit") => {
    const l = await lead(x); await LW.leadCodeSichern(l.id, {});
    const [fi] = (await q`INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, email, quelle, status) VALUES (${`E671 Prüf ${x}`}, 'Max Mustermann', ${l.mail}, 'pruefstand', ${status}) RETURNING id`) as any[];
    await q`UPDATE fiaon_lead_weg SET firma_id = ${fi.id} WHERE anfrage_id = ${l.id}`;
    for (const [erg, tage] of ergebnisse) await q`INSERT INTO fiaon_firmen_log (firma_id, agent_name, art, ergebnis, created_at) VALUES (${fi.id}, 'Prüfstand', ${erg === "gespraech_gefuehrt" ? "global" : "anruf"}, ${erg}, ${mittag}::timestamptz - ${tage}::int * INTERVAL '1 day')`;
    return { ...l, firmaId: Number(fi.id) };
  };
  const t1 = await mitKarte("t1", [["erreicht_interesse", 9], ["nicht_erreicht", 2]]), t2 = await mitKarte("t2", [["gespraech_gefuehrt", 12]]);
  const t3 = await mitKarte("t3", [["erreicht_interesse", 9], ["erreicht_kein_interesse", 3]]), t4 = await mitKarte("t4", [["nicht_erreicht", 1]]);
  const t5 = await mitKarte("t5", [["erreicht_interesse", 9]], "kein_interesse"), t6 = await mitKarte("t6", [["erreicht_termin", 5]]);
  await q`INSERT INTO fiaon_lead_post (anfrage_id, richtung, art, am) VALUES (${t6.id}, 'ein', 'ruecklaeufer', NOW())`;
  // Das „Gespräch geführt“ kommt beim Abhaken oft erst nach dem Nein: Das Nein gilt. Sagt er später wieder Ja, gilt das Ja.
  const t8 = await mitKarte("t8", [["erreicht_interesse", 9], ["erreicht_kein_interesse", 3], ["gespraech_gefuehrt", 2]]), t9 = await mitKarte("t9", [["erreicht_kein_interesse", 9], ["erreicht_interesse", 3]]);
  await q`UPDATE fiaon_firmen_log SET notiz = 'Erst ab März interessant.' WHERE firma_id = ${t2.firmaId}`;
  await q`INSERT INTO fiaon_firmen_log (firma_id, agent_name, art, ergebnis, notiz, created_at) VALUES (${t2.firmaId}, 'Prüfstand', 'anruf', 'erreicht_interesse', 'Erst  im März  melden.', ${mittag}::timestamptz - INTERVAL '13 days')`;
  const t7 = await mitKarte("t7", [["erreicht_interesse", 4]]);
  const nr = String(((await q`SELECT telefon FROM fiaon_anfragen WHERE id = ${t7.id}`) as any[])[0].telefon), sidT = await machSeite(`FIAON-IA-V${K.toUpperCase()}`, `andere-${K}@beispiel.example`, 9);
  await q`UPDATE fiaon_global_angebote SET kunde = (CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE kunde END) || ${q.json({ telefon: nr } as any)} WHERE id = ${sidT}`;
  const liste = async () => (await TEL.telefonatKandidaten(mittag)), von1 = (l: any[], x: { id: number }) => l.find((k) => k.anfrageId === x.id);
  const l1 = await liste();
  ok(von1(l1, t1)?.stand === "senden" && von1(l1, t2)?.stand === "senden" && von1(l1, t2)?.gespraech === true, `Interesse am Telefon und geführtes Gespräch stehen auf der Liste (${von1(l1, t1)?.grund ?? "frei"}, ${von1(l1, t2)?.grund ?? "frei"})`);
  ok(!von1(l1, t3) && !von1(l1, t4) && !von1(l1, t5), "nicht auf der Liste: zuletzt kein Interesse, nie erreicht, Karte geschlossen");
  ok(!von1(l1, t8) && await TEL.letztesTelefonat(t8.firmaId) === null, "ein Nein gilt weiter, auch wenn danach „Gespräch geführt“ eingetragen wird");
  ok(von1(l1, t9)?.stand === "senden" && !!(await TEL.letztesTelefonat(t9.firmaId)), "nach einem neuen Ja steht er wieder auf der Liste");
  ok(von1(l1, t2)?.notiz === "Erst im März melden." && von1(l1, t1)?.notiz === null, `die letzte Gesprächsnotiz steht dabei (${von1(l1, t2)?.notiz})`);
  // Der Haken kommt oft Tage später: In Mail und Liste steht der Tag, an dem wirklich gesprochen wurde.
  const echt = TEL.gespraechZeit({ ergebnis: "gespraech_gefuehrt", notiz: "Erstgespräch geführt (11.12.2026, 19:30 Uhr).", created_at: "2026-12-22T08:15:00Z" });
  ok(echt.toISOString() === "2026-12-11T18:30:00.000Z", `der Gesprächstag kommt aus der Notiz (${echt.toISOString()})`);
  ok(["Übernahme am 26.11.2026", null, "geführt (31.12.2026, 10:00 Uhr)", "geführt (99.99.2026, 10:00 Uhr)"].every((notiz) => TEL.gespraechZeit({ ergebnis: "gespraech_gefuehrt", notiz, created_at: "2026-12-22T08:15:00Z" }).toISOString() === "2026-12-22T08:15:00.000Z"), "ohne brauchbares Datum gilt der Eintrag");
  const t10 = await mitKarte("t10", [["gespraech_gefuehrt", 1]]), vor = new Date(mittag.getTime() - 8 * 86400000);
  const tagDe = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(vor);
  await q`UPDATE fiaon_firmen_log SET notiz = ${`Erstgespräch geführt (${tagDe}, 10:00 Uhr).`} WHERE firma_id = ${t10.firmaId}`;
  const am10 = await TEL.letztesTelefonat(t10.firmaId), l10 = von1(await liste(), t10);
  ok(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(am10!) === tagDe && l10?.telefonatAm === am10!.toISOString(), `Liste und Mail nennen denselben, echten Tag (${tagDe})`);
  ok(von1(l1, t6)?.stand === "nicht" && !!von1(l1, t6)?.grund, `Adresse kam zurück: sichtbar gesperrt (${von1(l1, t6)?.grund})`);
  ok(!von1(l1, t7), "dieselbe Nummer hat schon eine Prüfungsseite: nicht auf der Liste");
  ok(await LP.pruefNachholLauf(mittag) === 0 && !von(t1).length, "die Liste allein sendet nichts");
  const g1 = await TEL.telefonatSenden([t1.id, t6.id, t3.id, 0, NaN, t1.id], "Prüfstand", mittag);
  ok(g1.aufgenommen === 1 && g1.ausgelassen === 2, `nur die ausgewählte, freie Person kommt auf die Sende-Liste (${g1.aufgenommen}/${g1.ausgelassen})`);
  await LP.pruefNachholLauf(mittag);
  ok(von(t1).length === 1 && !von(t2).length && !von(t6).length && !von(t3).length, "genau eine Mail, nur an die ausgewählte Person");
  ok(/Dank für das Telefonat mit uns am \d+\. \S+\./.test(von(t1)[0]?.text ?? "") && !/Dank für Ihre Anfrage/.test(von(t1)[0]?.text ?? ""), "die Mail dankt für das Telefonat");
  ok(/Dank für Ihre Anfrage/.test(von(a)[0]?.text ?? ""), "ohne Telefonat bleibt der bisherige Text");
  ok(!von1(await liste(), t1) && (await TEL.telefonatSenden([t1.id], "Prüfstand", mittag)).aufgenommen === 0, "wer sie hat, steht nicht mehr auf der Liste und kann nicht noch einmal gewählt werden");
}

// Netz reißt ab: nie blind zweimal.
const i = await lead("i"); await LP.pruefNachholAuftrag([{ anfrageId: i.id }], "Prüfstand"); kaputt = new Error("socket hang up"); await LP.pruefNachholLauf(mittag); kaputt = null;
ok((await stand(i.id)).laeuft, "unklarer Versand bleibt gesperrt"); await LP.pruefNachholLauf(mittag); ok(!von(i).length, "kein blinder zweiter Versuch");
await q`UPDATE fiaon_pruef_nachholen SET laeuft = NOW() - INTERVAL '20 minutes' WHERE anfrage_id = ${i.id}`; imGesendet = true; await LP.pruefNachholLauf(mittag); imGesendet = false;
ok((await stand(i.id)).stand === "gesendet" && !von(i).length, "im Gesendet-Ordner gefunden: nachgebucht statt doppelt gesendet");
await SP.selbstPruefungSchalten(false); const j = await lead("j"); await LP.pruefNachholAuftrag([{ anfrageId: j.id }], "Prüfstand"); await LP.pruefNachholLauf(mittag); ok(!von(j).length && (await stand(j.id)).stand === "offen", "Schalter aus: nichts geht hinaus"); await SP.selbstPruefungSchalten(true);

// Protokoll mit doppelt verpackter Nutzlast (so schreibt es der Betrieb)
const k = await lead("k"), refK = `FIAON-IA-O${K.toUpperCase()}`, kid = await machSeite(refK, k.mail, 9);
await q`INSERT INTO fiaon_mail_log (event, empfaenger, status, ausgeloest_von, ausgeloest_agent_id, payload, created_at) VALUES ('global_pruefmail_office', ${k.mail}, 'versandt', 'Daniel Muster', 8, to_jsonb(${JSON.stringify({ angebot: refK, firma_id: 1 })}::text), NOW())`;
await M.erinnerungAufnehmen(new Date(Date.now() - 3_600_000).toISOString());
ok(((await q`SELECT 1 FROM fiaon_pruef_erinnerung WHERE angebot_id = ${kid}`) as any[]).length === 1, "Office-Prüf-Mail kommt in den Erinnerungsplan, auch doppelt verpackt");

// Firma heißt wie eine Internetadresse: Die Mail geht ohne den Firmennamen hinaus statt gar nicht. Office-Seite: voller Name in der Anrede.
await SP.selbstPruefungSchalten(true); const W = await import("../server/lib/fiaon-lead-weg");
const n = await lead("n"); await W.leadCodeSichern(n.id, {}); await SP.selbstFirmenFund({ anfrageId: n.id, eingangAm: new Date(0) } as any, new Date()).catch(() => null);
await q`UPDATE fiaon_lead_weg SET selbst_fund = ${JSON.stringify({ firma: "Mustershop.com", ort: null, satz: null })}::jsonb WHERE anfrage_id = ${n.id}`;
await LP.pruefNachholAuftrag([{ anfrageId: n.id }], "Prüfstand"); await LP.pruefNachholLauf(mittag);
ok(von(n).length === 1 && !(von(n)[0].text as string).includes("Mustershop"), "Firmenname wie eine Internetadresse: Mail geht ohne ihn hinaus");
const o = await lead("o", { name: "Mustermann" }), oid = await machSeite(`FIAON-IA-U${K.toUpperCase()}`, o.mail, 9);
await LP.pruefNachholAuftrag([{ anfrageId: o.id }], "Prüfstand"); await LP.pruefNachholLauf(mittag); const vorO = (await stand(o.id)).stand;
await LP.pruefNachholAuftrag([{ anfrageId: o.id, angebotId: oid }], "Prüfstand"); await LP.pruefNachholLauf(mittag);
ok(vorO === "ausgelassen" && von(o).length === 1 && (von(o)[0].text as string).includes("Max Mustermann,"), "Ausgelassener Lead noch einmal eingetragen: Mail mit dem vollen Namen von der Seite");
await LP.pruefNachholAuftrag([{ anfrageId: o.id, angebotId: oid }], "Prüfstand"); await LP.pruefNachholLauf(mittag); ok(von(o).length === 1, "wer die Mail hat, bekommt sie nicht noch einmal");

// „Kein Interesse“ war ein Versehen vor der Prüfungsseite: Karte wieder auf, Erinnerungen laufen. Kam das Nein nach der Seite, bleibt es dabei.
const karte = async (x: string, neinVorTagen: number) => {
  const mail = `e669-${K}-${x}@beispiel.example`, id = await machSeite(`FIAON-IA-${x.toUpperCase()}${K.toUpperCase()}`, mail, 9);
  const [f] = (await q`INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, email, quelle, status) VALUES (${`E669 Prüf ${x}`}, 'Max Mustermann', ${mail}, 'pruefstand', 'kein_interesse') RETURNING id`) as any[];
  await q`UPDATE fiaon_global_angebote SET created_at = NOW() - INTERVAL '3 days' WHERE id = ${id}`;
  await q`INSERT INTO fiaon_firmen_log (firma_id, agent_name, art, ergebnis, created_at) VALUES (${f.id}, 'Prüfstand', 'anruf', 'erreicht_kein_interesse', NOW() - ${neinVorTagen} * INTERVAL '1 day')`;
  await q`INSERT INTO fiaon_pruef_erinnerung (angebot_id, angebot_ref, firma_id, postfach, an, start_am, stunde, stopp_am, stopp_grund) VALUES (${id}, ${`FIAON-IA-${x.toUpperCase()}${K.toUpperCase()}`}, ${f.id}, 'js@fiaon.com', ${mail}, NOW(), 10, NOW(), 'Karte: kein_interesse')`;
  return { id, firma: Number(f.id), stand: async () => ((await q`SELECT f.status, f.wiedervorlage::text AS wv, e.stopp_am FROM fiaon_firmen_leads f JOIN fiaon_pruef_erinnerung e ON e.firma_id = f.id WHERE f.id = ${f.id}`) as any[])[0] };
};
{ const r = await karte("x", 10), s = await karte("y", 1);
  const e1 = await M.karteWiederOeffnen(r.id, "Prüfstand", "2027-01-13"), s1 = await r.stand();
  ok(e1.ok && s1.status === "wiedervorlage" && s1.wv === "2027-01-13" && !s1.stopp_am, `altes „kein Interesse“: Karte wieder offen, Erinnerungen laufen (${s1.status}, ${s1.wv})`);
  const e2 = await M.karteWiederOeffnen(s.id, "Prüfstand"), s2 = await s.stand();
  ok(!e2.ok && s2.status === "kein_interesse" && s2.stopp_am, `Nein nach der Prüfungsseite bleibt ein Nein (${e2.grund})`);
  ok(!(await M.karteWiederOeffnen(r.id, "Prüfstand")).ok, "zweites Öffnen ändert nichts");
  await q`DELETE FROM fiaon_pruef_erinnerung WHERE angebot_id = ANY(${[r.id, s.id]})`; await q`DELETE FROM fiaon_firmen_log WHERE firma_id = ANY(${[r.firma, s.firma]})`; await q`DELETE FROM fiaon_firmen_leads WHERE id = ANY(${[r.firma, s.firma]})`; }

// Alter, abgelaufener Link führt zur neuen Seite desselben Kunden, ein fremder nicht.
const refAlt = `FIAON-IA-P${K.toUpperCase()}`, m = `e669-${K}-m@beispiel.example`; await machSeite(refAlt, m, -5);
const tokenAlt = A.angebotTokenErzeugen(refAlt, new Date(Date.now() - 5 * 86_400_000).toISOString().slice(0, 10)), sch = {} as any;
ok(((await A.angebotKundenSicht(tokenAlt, sch)).body as any).code !== "NEUERE_SEITE", "ohne neue Seite bleibt alles wie bisher");
const refNeu = `FIAON-IA-Q${K.toUpperCase()}`; await machSeite(refNeu, m, 9);
{ const r = await A.angebotKundenSicht(tokenAlt, sch); ok(r.status === 410 && (r.body as any).code === "NEUERE_SEITE" && String((r.body as any).pfad).includes(refNeu), "alter Link führt zur neuen, offenen Seite"); }
// Aufräumen, damit der Prüfstand der Erinnerungen (E-667) seine eigenen Zeilen zählt.
await q`DELETE FROM fiaon_mail_log WHERE empfaenger LIKE 'e669-%@beispiel.example'`; await q`DELETE FROM fiaon_pruef_erinnerung WHERE an LIKE 'e669-%@beispiel.example'`;
await q`DELETE FROM fiaon_pruef_nachholen`; await q`UPDATE fiaon_global_angebote SET status = 'zurueckgezogen' WHERE angebot_ref LIKE ${`FIAON-IA-_${K.toUpperCase()}`}`;
await SP.selbstPruefungSchalten(false); await M.erinnerungSchalten(false);
console.log(`\n${gut} gut, ${rot} rot`); process.exit(rot ? 1 : 0);
