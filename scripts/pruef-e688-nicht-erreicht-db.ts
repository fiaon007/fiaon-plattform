// Prüfstand E-688 (31.12.2026), Datenbank-Teil: „Nicht erreicht“ beim Glückwunsch-Anruf schickt E-Mail und WhatsApp — mit einem erfundenen Kunden
// gegen eine LOKALE Prüfdatenbank. Kein Netz: Brevo und Meta sind Attrappen (fetch abgefangen), alles andere außer localhost ist gesperrt.
//   env -i HOME=$HOME PATH=$PATH TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null \
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e688?sslmode=require' node_modules/.bin/tsx scripts/pruef-e688-nicht-erreicht-db.ts
const URL_ = process.env.DATABASE_URL ?? "";
if (!/@(127\.0\.0\.1|localhost):\d+\/fiaon_pruefstand/.test(URL_)) { console.error("Nur gegen eine lokale fiaon_pruefstand*-Datenbank."); process.exit(3); }
for (const k of ["MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY", "GOOGLE_SA_KEY", "META_TOKEN"]) delete process.env[k];
process.env.CRONS = "aus"; process.env.SESSION_SECRET ||= "pruefstand-nur-lokal"; process.env.APP_BASE_URL = "https://fiaon.com";
process.env.BREVO_API_KEY = "pruef-lokal-kein-schluessel"; process.env.WHATSAPP_TOKEN = "pruef-lokal"; process.env.WHATSAPP_WABA_ID = "1"; process.env.WHATSAPP_PHONE_ID = "2"; process.env.WHATSAPP_NUMMER = "+4989000000"; process.env.META_APP_ID = "3"; process.env.META_APP_SECRET = "pruef"; process.env.META_SYSTEM_TOKEN = "pruef";

const BREVO: any[] = [], META: any[] = [], FREMD: string[] = [];
let VORLAGE_FREI = false;
const echtFetch = globalThis.fetch;
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const u = String(typeof eingabe === "string" ? eingabe : eingabe instanceof URL ? eingabe.href : eingabe?.url ?? eingabe);
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)) return echtFetch(eingabe, init);
  const antwort = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  if (u.startsWith("https://api.brevo.com/")) { const b = JSON.parse(String(init?.body ?? "{}")); if (String(b.to?.[0]?.email ?? "").endsWith("@e688.invalid")) BREVO.push(b); return antwort({ messageId: `<e688-${BREVO.length}@lokal>` }, 201); }
  if (u.startsWith("https://graph.facebook.com/")) {
    if (/message_templates/.test(u)) return antwort({ data: VORLAGE_FREI ? [{ name: "fiaon_gl_annahme_verpasst", status: "APPROVED", category: "UTILITY", language: "de", components: [] }] : [] });
    if (/\/messages/.test(u)) { const b = JSON.parse(String(init?.body ?? "{}")); META.push(b); return antwort({ messages: [{ id: `wamid.e688.${META.length}` }] }); }
    return antwort({ data: [], id: "2", quality_rating: "GREEN" });
  }
  FREMD.push(u); throw new Error(`Prüfstand: kein Netz (${u})`);
}) as typeof fetch;

let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, extra?: unknown) => { if (b) { gut++; } else { schlecht++; console.log("ROT:", was, extra === undefined ? "" : JSON.stringify(extra)?.slice(0, 900)); } };

async function main() {
  const { sqlPool: sql } = await import("../server/lib/db-pool");
  const { waTabellen } = await import("../server/lib/fiaon-whatsapp"); await waTabellen();
  await (await import("../server/lib/fiaon-global-konto")).ensureGlobalKonto(); await (await import("../server/lib/fiaon-global-bereich")).ensureGlobalBereich();
  const L = await import("../server/lib/fiaon-anrufliste"), A = await import("../server/lib/fiaon-annahme-anruf"), T = await import("../shared/fiaon-annahme-anruf");
  const agent = { id: 8, name: "Mia Muster" }, heute = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());

  // ── Ein erfundener Kunde auf einem vorhandenen Test-Auftrag ──
  const [g] = (await sql`SELECT g.ref, g.angebot_id, b.person_id, b.payment_reference FROM fiaon_global_auftraege g JOIN fiaon_applications b ON b.ref = g.ref JOIN fiaon_global_angebote a ON a.id = g.angebot_id
    WHERE a.parameter->>'pruefVorbehalt' = 'true' AND b.payment_reference IS NOT NULL ORDER BY g.angebot_id DESC LIMIT 1`) as any[];
  if (!g) { console.error("Kein Test-Auftrag in dieser Datenbank."); process.exit(3); }
  const kunde = { anrede: "Herr", vorname: "Max", nachname: "Mustermann", email: "max.mustermann@e688.invalid", telefon: "0176 12345678", land: "DE" };
  await sql`UPDATE fiaon_global_angebote SET kunde = kunde || ${sql.json(kunde)}, status = 'angenommen' WHERE id = ${g.angebot_id}`;
  await sql`UPDATE fiaon_global_auftraege SET auftrag_mail_am = NOW(), bezahlt_am = NULL, storniert_am = NULL WHERE ref = ${g.ref}`;
  await sql`UPDATE fiaon_applications SET payment_status = 'pending_payment', paid_at = NULL, cancelled_at = NULL WHERE ref = ${g.ref}`;
  const nr = "4917612345678";
  const leeren = async () => {
    await sql`DELETE FROM fiaon_betreiber_todos WHERE schluessel = ${`global:anrufliste:annahme:${g.ref}`}`;
    await sql`DELETE FROM fiaon_whatsapp WHERE nummer = ${nr}`; BREVO.length = 0; META.length = 0;
    await sql`DELETE FROM fiaon_mail_log WHERE event = 'global_annahme_verpasst'`;
    return Number(await A.annahmeAnrufAnlegen(g.ref));
  };
  const karte = async () => (await L.anruflisteLesen(8, heute, true)).bloecke.find((b) => b.key === "anruf_annahme")?.zeilen.find((z) => z.anruf?.annahme && z.titel.includes("Mustermann"))?.anruf ?? null;

  // 1. Vor dem Anruf: zwei Punkte, der Knopf kennt Mail und WhatsApp, die Gruppe ist zu
  let id = await leeren(); ok(id > 0, "die Aufgabe entsteht", id);
  let k = await karte();
  ok(k && k.annahme!.stand.length === 2 && /^Zahlung/.test(k.annahme!.stand[0].text) && /^Reisepass/.test(k.annahme!.stand[1].text), "genau zwei Punkte in der Zeile", k?.annahme?.stand);
  ok(k?.achtung === T.ANNAHME_ACHTUNG, "der Hinweis kommt aus dem Code");
  ok(k?.annahme?.verpasst?.mail?.an === kunde.email && k.annahme.verpasst.wa?.weg === "selbst" && k.annahme.verpasst.wa.link.startsWith(`https://wa.me/${nr}?text=Guten%20Tag`), "Vorschau: Adresse, Nummer, Weg „selbst“ ohne Freigabe", k?.annahme?.verpasst);
  ok(new RegExp(`/zahlung/${g.payment_reference}\\?bereich=business`).test(k!.annahme!.verpasst!.waText), "der Link führt auf seine Rechnung", k?.annahme?.verpasst?.waText);
  ok(k?.annahme?.erreicht === false && k.annahme.antwort === null, "noch nicht erreicht, keine Antwort");
  const zu = await L.anruflisteGruppe(id, {}, agent); ok(!zu.ok && zu.status === 409, "die Gruppe geht nicht vor dem Gespräch", zu);
  ok(!(await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true }, { id: 531, name: "Fremd" })).ok && BREVO.length === 0, "eine fremde Person kann nichts auslösen");

  // 1b. Ohne Nachricht gespeichert (auch eine Seite von vor dem Einbau des Knopfs): nichts geht hinaus, und die Antwort sagt es
  const FEHLT = /noch KEINE Nachricht bekommen\. .*Speichern, E-Mail und WhatsApp senden.*F5/;
  let r: any = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht" }, agent);
  ok(r.ok && FEHLT.test(r.meldung) && !/30 Minuten/.test(r.meldung) && BREVO.length === 0 && META.length === 0, "ohne Nachricht: Hinweis, nichts geht hinaus", r);
  r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht" }, agent);
  ok(r.ok && /Schon gespeichert/.test(r.meldung) && FEHLT.test(r.meldung) && BREVO.length === 0, "gleich noch einmal ohne Nachricht: der Hinweis bleibt", r);
  id = await leeren();

  // 2. Nicht erreicht, ohne Freigabe: Die Mail geht, WhatsApp hat die Seite geöffnet
  r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true, waSelbst: true }, agent);
  ok(r.ok && /Die E-Mail ist raus\./.test(r.meldung) && /Drück dort auf Senden/.test(r.meldung) && /30 Minuten/.test(r.meldung), "ehrliche Meldung, Weg „selbst“", r);
  ok(BREVO.length === 1 && META.length === 0, "genau eine Mail, keine WhatsApp von uns", [BREVO.length, META.length]);
  const m = BREVO[0] ?? {};
  ok(m.to?.[0]?.email === kunde.email && m.subject === "Herzlichen Glückwunsch, Herr Mustermann" && /welcome@fiaon\.com/.test(JSON.stringify(m.sender)), "Empfänger, Betreff, Absender", [m.to, m.subject, m.sender]);
  ok(/Finanzierungsanfrage ist angenommen/.test(m.htmlContent) && /Mia Muster/.test(m.htmlContent) && m.htmlContent.includes(`/zahlung/${g.payment_reference}?bereich=business`) && !/unsubscribe|abmelden/i.test(m.htmlContent), "Mailtext mit Knopf zur Rechnung");
  ok(Array.isArray(m.attachment) && m.attachment.length === 1 && /\.pdf$/i.test(m.attachment[0].name) && String(m.attachment[0].content).length > 5000, "die Rechnung hängt als PDF daran", m.attachment?.map((x: any) => [x.name, String(x.content).length]));
  k = await karte();
  ok(k?.annahme?.verpasst?.mail?.heute && k.annahme.verpasst.wa?.heute && k.verlauf.some((v: string) => /WhatsApp: Glückwunsch/.test(v)) && k.verlauf.some((v: string) => /Glückwunsch und Rechnung gesendet an/.test(v)), "die Zeile zeigt, was hinausging", [k?.annahme?.verpasst, k?.verlauf]);
  const [log] = (await sql`SELECT status, person_id, empfaenger FROM fiaon_mail_log WHERE event = 'global_annahme_verpasst' ORDER BY id DESC LIMIT 1`) as any[]; ok(log?.status === "versandt" && log.empfaenger === kunde.email, "steht im Mail-Protokoll", log);

  // 3. Noch ein Klick am selben Tag: nichts doppelt
  r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true, waSelbst: false }, agent);
  ok(r.ok && BREVO.length === 1 && META.length === 0 && /heute schon/.test(r.meldung), "am selben Tag geht nichts doppelt hinaus", [r, BREVO.length]);
  await sql`UPDATE fiaon_betreiber_todo_beitraege SET created_at = created_at - INTERVAL '2 minutes' WHERE todo_id = ${id}`;
  r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht" }, agent);
  ok(r.ok && !FEHLT.test(r.meldung) && /30 Minuten/.test(r.meldung) && BREVO.length === 1, "die Nachricht ist schon raus: kein Hinweis mehr", r);

  // 4. Offenes Fenster: Text geht von selbst, seine Antwort steht in der Zeile
  id = await leeren();
  await sql`INSERT INTO fiaon_whatsapp (richtung, nummer, typ, text, status, empfangen_am) VALUES ('rein', ${nr}, 'text', 'Bitte rufen Sie um 15 Uhr an', 'empfangen', NOW() + INTERVAL '1 second')`;
  k = await karte();
  ok(k?.annahme?.verpasst?.wa?.weg === "auto" && /Bitte rufen Sie um 15 Uhr an/.test(k?.annahme?.antwort ?? ""), "Fenster offen: von selbst; seine Antwort steht da", [k?.annahme?.verpasst?.wa?.weg, k?.annahme?.antwort]);
  const zwei = await Promise.all([L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true }, agent), L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true }, agent)]) as any[];
  ok(BREVO.length === 1 && META.length === 1, "Doppelklick: genau eine Mail und eine WhatsApp", [BREVO.length, META.length, zwei]);
  ok(zwei.some((x) => /E-Mail und WhatsApp sind raus\./.test(x.meldung)), "Meldung: beides raus", zwei);
  ok(META[0]?.type === "text" && META[0].to === nr && /guten Rutsch|neues Jahr|schönen|Wochenende/.test(META[0].text?.body), "freier Text an seine Nummer", META[0]);

  // 5. Fenster zu, Vorlage frei: Vorlage mit Name, Anrufer, Wunsch und Rechnungs-Knopf
  id = await leeren(); VORLAGE_FREI = true; const uhrEcht = Date.now; Date.now = () => uhrEcht() + 6 * 60_000; // der Merker für freigegebene Vorlagen gilt fünf Minuten
  k = await karte();
  if (k?.annahme?.verpasst?.wa?.weg === "auto") {
    r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true }, agent);
    const c = META[0]?.template?.components ?? [];
    ok(META.length === 1 && META[0].type === "template" && META[0].template.name === "fiaon_gl_annahme_verpasst" && JSON.stringify(c).includes("Herr Mustermann") && JSON.stringify(c).includes("Mia Muster") && JSON.stringify(c).includes(g.payment_reference), "Vorlage mit allen Werten", META[0] ?? r);
  } else ok(false, "Vorlage frei: Weg „auto“", k?.annahme?.verpasst?.wa);

  Date.now = uhrEcht;

  // 6. Erreicht: danach geht die Gruppe
  id = await leeren(); const morgen = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
  r = await L.anruflisteKontakt(id, { ergebnis: "zusage", tag: morgen }, agent); ok(r.ok && /WhatsApp-Gruppe, gleich darunter/.test(r.meldung) && BREVO.length === 0 && META.length === 0, "Erreicht: Hinweis auf die Gruppe, keine Nachricht", r);
  k = await karte(); ok(k?.annahme?.erreicht === true && k.annahme.verpasst === null, "nach dem Gespräch kein „Nicht erreicht“-Angebot mehr", k?.annahme?.verpasst);
  const gr = await L.anruflisteGruppe(id, {}, agent); ok(gr.ok, "die Gruppe lässt sich jetzt eintragen", gr);

  // 7. Bezahlt: keine Nachricht mehr
  id = await leeren(); await sql`UPDATE fiaon_applications SET payment_status = 'paid', paid_at = NOW() WHERE ref = ${g.ref}`;
  r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht", nachricht: true }, agent); ok(BREVO.length === 0 && META.length === 0 && /keine Nachricht hinaus/.test(String(r.meldung ?? r.error)), "bezahlt: nichts geht hinaus", r);
  r = await L.anruflisteKontakt(id, { ergebnis: "nicht_erreicht" }, agent); ok(!FEHLT.test(String(r.meldung ?? "")), "bezahlt: kein Hinweis auf eine Nachricht", r);
  await sql`UPDATE fiaon_applications SET payment_status = 'pending_payment', paid_at = NULL WHERE ref = ${g.ref}`;
  ok(!FREMD.length, "kein fremder Netzaufruf", FREMD);
  console.log(`E-688 Nicht erreicht: ${gut} grün, ${schlecht} rot`);
  process.exit(schlecht ? 1 : 0);
}
main().catch((e) => { console.error("ABBRUCH", e); process.exit(2); });
