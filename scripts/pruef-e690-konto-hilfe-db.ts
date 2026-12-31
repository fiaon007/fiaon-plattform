// Prüfstand E-690 (31.12.2026), Datenbank-Teil: die Konto-Hilfe lesen und senden, mit einem erfundenen Kunden gegen eine LOKALE Prüfdatenbank.
// Kein Netz: Brevo und Meta sind Attrappen (fetch abgefangen), alles andere außer localhost ist gesperrt.
//   env -i HOME=$HOME PATH=$PATH TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null \
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e690?sslmode=require' node_modules/.bin/tsx scripts/pruef-e690-konto-hilfe-db.ts
const URL_ = process.env.DATABASE_URL ?? "";
if (!/@(127\.0\.0\.1|localhost):\d+\/fiaon_pruefstand/.test(URL_)) { console.error("Nur gegen eine lokale fiaon_pruefstand*-Datenbank."); process.exit(3); }
for (const k of ["MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY", "GOOGLE_SA_KEY", "META_TOKEN"]) delete process.env[k];
process.env.CRONS = "aus"; process.env.SESSION_SECRET ||= "pruefstand-nur-lokal"; process.env.APP_BASE_URL = "https://fiaon.com"; process.env.BREVO_API_KEY = "pruef-lokal-kein-schluessel";
Object.assign(process.env, { WHATSAPP_TOKEN: "pruef-lokal", WHATSAPP_WABA_ID: "1", WHATSAPP_PHONE_ID: "2", WHATSAPP_NUMMER: "+4989000000", META_APP_ID: "3", META_APP_SECRET: "pruef-lokal", META_SYSTEM_TOKEN: "pruef-lokal", WHATSAPP_VERIFY_TOKEN: "pruef-lokal" });

const BREVO: any[] = [], META: any[] = [], FREMD: string[] = [];
let META_KAPUTT = false, BREVO_KAPUTT = false;
const echtFetch = globalThis.fetch;
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const u = String(typeof eingabe === "string" ? eingabe : eingabe instanceof URL ? eingabe.href : eingabe?.url ?? eingabe);
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)) return echtFetch(eingabe, init);
  const antwort = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  if (u.startsWith("https://api.brevo.com/")) {
    const b = JSON.parse(String(init?.body ?? "{}")); if (!String(b.to?.[0]?.email ?? "").endsWith("@e690.invalid")) return antwort({ messageId: "<andere@lokal>" }, 201);
    if (BREVO_KAPUTT) return antwort({ code: "pruef", message: "Prüfstand: abgelehnt" }, 400);
    BREVO.push(b); return antwort({ messageId: `<e690-${BREVO.length}@lokal>` }, 201);
  }
  if (u.startsWith("https://graph.facebook.com/")) {
    if (/\/messages/.test(u)) { if (META_KAPUTT) return antwort({ error: { code: 131000, message: "Prüfstand: abgelehnt" } }, 400); META.push(JSON.parse(String(init?.body ?? "{}"))); return antwort({ messages: [{ id: `wamid.e690.${META.length}` }] }); }
    return antwort({ data: [], id: "2", quality_rating: "GREEN" });
  }
  FREMD.push(u); throw new Error(`Prüfstand: kein Netz (${u})`);
}) as typeof fetch;

let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, extra?: unknown) => { if (b) gut++; else { schlecht++; console.log("ROT:", was, extra === undefined ? "" : String(JSON.stringify(extra)).slice(0, 900)); } };

async function main() {
  const { sqlPool: sql } = await import("../server/lib/db-pool");
  await (await import("../server/lib/fiaon-whatsapp")).waTabellen();
  await (await import("../server/lib/fiaon-global-konto")).ensureGlobalKonto(); await (await import("../server/lib/fiaon-global-bereich")).ensureGlobalBereich();
  await (await import("../server/lib/fiaon-global-mandat")).ensureGlobalMandat();
  const H = await import("../server/lib/fiaon-konto-hilfe"), S = await import("../server/lib/fiaon-kontakt-sperre"), K = await import("../server/lib/fiaon-global-konto-mail");
  const F = await import("../shared/fiaon-konto-felder");
  await S.kontaktSperreBereit();
  const wer = { id: 8, name: "Mia Muster" }, nr = "4917612345678", mail = "max.mustermann@e690.invalid", EIN = "12-3456789";

  // ── Ein erfundener Kunde auf einem vorhandenen Test-Auftrag ──
  const [g] = (await sql`SELECT g.ref FROM fiaon_global_auftraege g JOIN fiaon_applications b ON b.ref = g.ref WHERE g.storniert_am IS NULL ORDER BY g.created_at DESC LIMIT 1`) as any[];
  if (!g) { console.error("Kein Auftrag in dieser Datenbank."); process.exit(3); }
  const ref = String(g.ref);
  const firma = { art: "privat", name: "Max Mustermann", rechtsform: "", land: "DE", strasse: "Musterweg 5", plz: "80331", ort: "München" };
  const ap = { anrede: "Herr", vorname: "Max", nachname: "Mustermann", telefon: "0176 12345678" };
  await sql`UPDATE fiaon_global_auftraege SET firma = ${sql.json(firma)}, ansprechpartner = ${sql.json(ap)}, email = ${mail}, vertrag_sprache = 'de', bezahlt_am = NOW(), storniert_am = NULL, abgeschlossen_am = NULL WHERE ref = ${ref}`;
  await sql`UPDATE fiaon_applications SET payment_status = 'paid', paid_at = NOW(), cancelled_at = NULL, archived_at = NULL WHERE ref = ${ref}`;
  await sql`UPDATE fiaon_global_auftraege SET gesellschaft = ${sql.json({ name: "MUSTER VENTURES LLC", art: "LLC", bundesstaat: "DE", gegruendetAm: "2026-11-24", nummer: "1234567" })},
    gesellschaft_plus = ${sql.json({ usAdresse: "8 The Green\nSte B\nDover, DE 19901", usTelefon: "+13055550142" })} WHERE ref = ${ref}`;
  const stationen = async (ein: string, konto: string) => {
    for (const [s, st] of [["ein", ein], ["konto", konto], ["karte_1", "offen"]]) await sql`INSERT INTO fiaon_global_schritte (ref, schluessel, status) VALUES (${ref}, ${s}, ${st}) ON CONFLICT (ref, schluessel) DO UPDATE SET status = ${st}`;
  };
  const leeren = async () => { BREVO.length = 0; META.length = 0; META_KAPUTT = BREVO_KAPUTT = false; await sql`DELETE FROM fiaon_global_verlauf WHERE ref = ${ref} AND art = 'konto_hilfe'`; await sql`DELETE FROM fiaon_whatsapp WHERE nummer = ${nr}`; await sql`DELETE FROM fiaon_mail_log WHERE event = 'global_konto_hilfe'`; };
  const fenster = () => sql`INSERT INTO fiaon_whatsapp (richtung, nummer, typ, text, status, empfangen_am) VALUES ('rein', ${nr}, 'text', 'Was muss ich hier eintragen?', 'empfangen', NOW())`;
  const verlauf = async () => (await sql`SELECT text, sichtbar, agent_id FROM fiaon_global_verlauf WHERE ref = ${ref} AND art = 'konto_hilfe' ORDER BY id`) as any[];
  const stand = async () => { const r: any = await H.kontoHilfeLesen(ref, wer); if (!r.ok) throw new Error(JSON.stringify(r)); return r.stand as import("../shared/fiaon-konto-felder").KontoHilfeStand; };

  // 1. Am Anfang: nur Zahlung und Reisepass. Der Bereich ist noch nicht dran, und es geht nichts hinaus.
  await leeren(); await stationen("offen", "offen"); await sql`UPDATE fiaon_global_auftraege SET gesellschaft_plus = gesellschaft_plus - 'ein' WHERE ref = ${ref}`;
  let s = await stand(); ok(!s.dran && /sobald die Firma gegründet und die EIN da ist/.test(s.dranSatz ?? ""), "ohne EIN: noch nicht dran, ein Satz erklärt es", [s.dran, s.dranSatz]);
  let r: any = await H.kontoHilfeSenden(ref, "airwallex", "firmenadresse", wer, false);
  ok(!r.ok && r.status === 409 && !BREVO.length && !META.length && !(await verlauf()).length, "ohne EIN geht nichts hinaus", r);

  // 2. Die EIN ist da: Werte aus der Akte, Weg E-Mail
  await stationen("erledigt", "offen"); s = await stand();
  ok(s.dran && s.kunde === "Herr Mustermann" && s.absender === "Mia Muster" && s.waNummer === nr, "dran, mit Anrede und Nummer", [s.dran, s.kunde, s.waNummer]);
  ok(s.kanal.weg === "mail" && s.kanal.satz.includes(mail), "Fenster zu: der Weg ist die E-Mail", s.kanal);
  ok(s.werte.firma.wert === "MUSTER VENTURES LLC" && s.werte.gruendungsdatum.wert === "11/24/2026" && s.werte.bundesstaat.wert === "Delaware" && s.werte.usAdresse.wert === "8 The Green, Ste B, Dover, DE 19901, USA", "Firmenwerte aus der Akte", s.werte);
  ok(s.werte.wohnadresse.wert === "Musterweg 5, 80331 München, Germany" && s.werte.kundeName.wert === "Max Mustermann" && s.werte.kundeTelefon.wert === `+${nr}`, "Wohnadresse, Name und Handynummer mit Landesvorwahl", [s.werte.wohnadresse, s.werte.kundeName, s.werte.kundeTelefon]);
  ok((s.werte.taetigkeit.wert ?? "").length >= 80 && (s.werte.taetigkeit.wert ?? "").length <= 299, "die Beschreibung passt ins Formular", s.werte.taetigkeit);
  await sql`UPDATE fiaon_global_auftraege SET gesellschaft_plus = gesellschaft_plus || ${sql.json({ ein: EIN })} WHERE ref = ${ref}`;
  ok(!JSON.stringify(await stand()).includes(EIN), "die EIN verlässt den Server hier nie");

  // 3. Ein Klick, Fenster zu: genau eine E-Mail von welcome@, Verlauf nur intern, im Protokoll
  r = await H.kontoHilfeSenden(ref, "airwallex", "firmenadresse", wer, false);
  const m = BREVO[0] ?? {};
  ok(r.ok && r.weg === "mail" && r.meldung === `Per E-Mail geschickt an ${mail}.` && BREVO.length === 1 && !META.length, "eine E-Mail", [r, BREVO.length, META.length]);
  ok(m.to?.[0]?.email === mail && /welcome@fiaon\.com/.test(JSON.stringify(m.sender)) && m.subject === "Hilfe zum Feld „Principal place of business address“", "Empfänger, Absender, Betreff", [m.to, m.sender, m.subject]);
  ok(/Guten Tag Herr Mustermann/.test(m.htmlContent) && /8 The Green, Ste B, Dover, DE 19901, USA/.test(m.htmlContent) && /Mia Muster/.test(m.htmlContent) && !/unsubscribe|abmelden/i.test(m.htmlContent), "Mailtext mit Anrede, Wert und Gruß");
  ok(![EIN, "Musterweg", "0176"].some((x) => `${m.htmlContent}${m.textContent ?? ""}`.includes(x)) && !/mercury|revolut/i.test(m.htmlContent), "nichts Persönliches, keine EIN, kein anderer Anbieter");
  let v = await verlauf(); ok(v.length === 1 && v[0].sichtbar === false && Number(v[0].agent_id) === 8 && /Konto-Hilfe Airwallex: „.*“ per E-Mail geschickt/.test(v[0].text), "eine interne Zeile im Verlauf", v);
  const [log] = (await sql`SELECT status, empfaenger FROM fiaon_mail_log WHERE event = 'global_konto_hilfe' ORDER BY id DESC LIMIT 1`) as any[]; ok(log?.status === "versandt" && log.empfaenger === mail, "steht im Mail-Protokoll", log);
  s = await stand(); ok(s.geschickt["airwallex:firmenadresse"]?.weg === "mail" && Object.keys(s.geschickt).length === 1, "die Zeile zeigt, dass geholfen wurde", s.geschickt);

  // 4. Doppelklick: gleichzeitig und kurz danach
  r = await H.kontoHilfeSenden(ref, "airwallex", "firmenadresse", wer, false); ok(!r.ok && r.status === 409 && BREVO.length === 1, "gleich noch einmal: nichts doppelt", r);
  const zwei = await Promise.all([H.kontoHilfeSenden(ref, "airwallex", "wohnadresse", wer, false), H.kontoHilfeSenden(ref, "airwallex", "wohnadresse", wer, false)]) as any[];
  ok(BREVO.length === 2 && zwei.filter((x) => x.ok).length === 1, "Doppelklick: genau eine E-Mail", [BREVO.length, zwei]);
  ok(!/Musterweg/.test(`${BREVO[1]?.htmlContent}`) && /private Wohnadresse/.test(`${BREVO[1]?.htmlContent}`), "Wohnadresse: erklärt, aber nicht mitgeschickt");

  // 5. Fenster offen: WhatsApp, keine E-Mail, derselbe Text
  await leeren(); await fenster(); s = await stand(); ok(s.kanal.weg === "whatsapp", "Fenster offen: der Weg ist WhatsApp", s.kanal);
  r = await H.kontoHilfeSenden(ref, "airwallex", "firmenadresse", wer, false);
  const soll = F.kontoHilfeNachricht({ anbieter: "airwallex", ziel: F.kontoHilfeZiel("airwallex", "firmenadresse")!, kunde: s.kunde, absender: s.absender, werte: s.werte }).whatsapp;
  ok(r.ok && r.weg === "whatsapp" && META.length === 1 && !BREVO.length && META[0].type === "text" && META[0].to === nr && META[0].text?.body === soll, "freier Text an seine Nummer, genau wie in der Vorschau", [r, META[0]]);

  // 6. WhatsApp lehnt ab: im selben Klick die E-Mail
  await leeren(); await fenster(); META_KAPUTT = true;
  r = await H.kontoHilfeSenden(ref, "airwallex", "beschreibung", wer, false); v = await verlauf();
  ok(r.ok && r.weg === "mail" && BREVO.length === 1 && v.length === 1 && /per E-Mail geschickt/.test(v[0].text), "WhatsApp fällt aus: die E-Mail geht, ehrlich eingetragen", [r, v]);

  // 7. Auch die E-Mail scheitert: kein Eintrag, klare Meldung
  await leeren(); BREVO_KAPUTT = true;
  r = await H.kontoHilfeSenden(ref, "airwallex", "beschreibung", wer, false);
  ok(!r.ok && r.status === 502 && /ging NICHT hinaus/.test(r.error) && !(await verlauf()).length, "E-Mail scheitert: nichts eingetragen, klare Meldung", r);
  BREVO_KAPUTT = false; r = await H.kontoHilfeSenden(ref, "airwallex", "beschreibung", wer, false); ok(r.ok && BREVO.length === 1, "danach geht derselbe Knopf wieder", r);

  // 8. „In WhatsApp öffnen“: hier wird nur eingetragen; danach darf der normale Knopf noch gehen
  await leeren(); r = await H.kontoHilfeSenden(ref, "airwallex", "handy", wer, true); v = await verlauf();
  ok(r.ok && r.weg === "selbst" && !BREVO.length && !META.length && v.length === 1 && /in WhatsApp geöffnet/.test(v[0].text), "selbst geöffnet: nur die Zeile im Verlauf", [r, v]);
  r = await H.kontoHilfeSenden(ref, "airwallex", "handy", wer, false); ok(r.ok && BREVO.length === 1, "nicht selbst abgeschickt? Der normale Knopf geht noch", r);

  // 9. Karte: nur mit Freigabe. „Was tun, wenn …“ geht mit demselben Knopf
  await leeren(); const frei = await K.kontoMercuryFrei();
  await sql`INSERT INTO fiaon_settings (key, value) VALUES ('konto_mail_mercury_frei', 'aus') ON CONFLICT (key) DO UPDATE SET value = 'aus'`;
  r = await H.kontoHilfeSenden(ref, "mercury", "wohnadresse", wer, false); ok(!r.ok && r.status === 409 && !BREVO.length, "Karte ohne Freigabe: gesperrt", [frei, r]);
  await sql`UPDATE fiaon_settings SET value = 'an' WHERE key = 'konto_mail_mercury_frei'`;
  r = await H.kontoHilfeSenden(ref, "mercury", "wenn_ausweis", wer, false); ok(r.ok && BREVO.length === 1 && !/airwallex|revolut/i.test(BREVO[0].htmlContent), "Karte mit Freigabe: Hilfe zur Ausweisprüfung", r);
  r = await H.kontoHilfeSenden(ref, "mercury", "gibt_es_nicht", wer, false); ok(!r.ok && r.status === 404, "unbekanntes Feld: 404", r);

  // 10. Kontakt-Sperre, storniert, keine Adresse: nichts geht hinaus
  await leeren(); await sql`INSERT INTO fiaon_kontakt_sperren (email_norm, grund_art, grund_text, quelle, gesetzt_von_name) VALUES (${mail}, 'wunsch', 'Prüfstand', 'pruefstand', 'Prüfstand')`;
  r = await H.kontoHilfeSenden(ref, "airwallex", "handy", wer, false); ok(!r.ok && r.status === 409 && /Nicht mehr kontaktieren/.test(r.error) && !BREVO.length && !META.length, "Kontakt-Sperre: nichts geht hinaus", r);
  await sql`DELETE FROM fiaon_kontakt_sperren WHERE email_norm = ${mail}`;
  ok((await H.kontoHilfeLesen("GIBT-ES-NICHT", wer) as any).status === 404, "unbekannter Auftrag: 404");
  ok(!FREMD.length, "kein fremder Netzaufruf", FREMD);
  console.log(`E-690 Konto-Hilfe (Datenbank): ${gut} grün, ${schlecht} rot`);
  process.exit(schlecht ? 1 : 0);
}
main().catch((e) => { console.error("ABBRUCH", e); process.exit(2); });
