// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-580 Punkt 3 (17.12.2026) — WhatsApp nach einem nicht erreichten Anruf (Meeting 16.12., Entscheidung)
//
//   CRONS=aus npx tsx scripts/pruef-wa-anruf-nicht-erreicht-e580.ts         Regel + Quelltext-Wache (ohne DB)
//   CRONS=aus DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/<wegwerf-db>?sslmode=require \
//     npx tsx scripts/pruef-wa-anruf-nicht-erreicht-e580.ts --db            dazu die ganze Kette gegen eine WEGWERF-DB
//
// Netz abgeklemmt (fetch wirft) und der Sender ist eine Attrappe: NICHTS geht an Meta, keine Vorlage wird eingereicht.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import * as NE from "../shared/fiaon-wa-anruf-nicht-erreicht";

(globalThis as any).fetch = async () => { throw new Error("Netz abgeklemmt (Prüfstand E-580)"); };

let gut = 0; let schlecht = 0;
function ok(name: string, bed: boolean, info?: unknown) {
  if (bed) { gut++; console.log(`  ✓ ${name}`); }
  else { schlecht++; console.log(`  ✗ ${name}${info !== undefined ? ` — ${JSON.stringify(info)}` : ""}`); }
}
const abschnitt = (t: string) => console.log(`\n${t}`);
const lies = (p: string) => readFileSync(p, "utf8");

abschnitt("A. Die Regel (shared/fiaon-wa-anruf-nicht-erreicht.ts)");
{
  ok("A1 Schalter: Standard AUS (leer, „aus“, „0“, Quatsch)", !NE.waAnrufNeSchalterAn(undefined) && !NE.waAnrufNeSchalterAn("") && !NE.waAnrufNeSchalterAn("aus") && !NE.waAnrufNeSchalterAn("0") && !NE.waAnrufNeSchalterAn("vielleicht"));
  ok("A2 Schalter an: „an“, „1“, „true“, „ja“", ["an", "1", "true", "ja", " AN "].every((v) => NE.waAnrufNeSchalterAn(v)));
  const tag = new Date("2026-12-17T10:00:00Z"); // 11:00 Berlin
  const basis: NE.WaAnrufNeLage = {
    schalterAn: true, waBereit: true, businessNummer: true, optin: true, weg: null, gesperrt: null, auslass: null, jetzt: tag,
    stundenSeitLetzter: null, termin: false, fensterOffen: false, vorlageNutzbar: true, code: "Ab3dEf7hJk",
  };
  const p = (x: Partial<NE.WaAnrufNeLage>) => NE.waAnrufNePlan({ ...basis, ...x });
  const grund = (x: Partial<NE.WaAnrufNeLage>) => { const r = p(x); return r.senden ? null : r.grund; };
  ok("A3 alles da → Vorlage", JSON.stringify(p({})) === JSON.stringify({ senden: true, art: "vorlage" }));
  ok("A4 Schalter aus → nein (vor allem anderen)", /Schalter aus/.test(String(grund({ schalterAn: false, gesperrt: "x", businessNummer: false }))));
  ok("A5 WhatsApp nicht eingerichtet → nein", /nicht eingerichtet/.test(String(grund({ waBereit: false }))));
  ok("A6 keine Business-Nummer → nein", /keine Business-Nummer/.test(String(grund({ businessNummer: false }))));
  ok("A7 Kontakt-Sperre → nein, mit Grund", grund({ gesperrt: "Keine Rückmeldung" }) === "Nicht mehr kontaktieren (Keine Rückmeldung)");
  ok("A8 Weg „Per E-Mail“ → nein", /Per E-Mail/.test(String(grund({ weg: "mail" }))));
  ok("A9 ohne Ja zu WhatsApp → nein", /kein Ja/.test(String(grund({ optin: false }))));
  ok("A10 ohne Ja, aber Weg WhatsApp → ja", p({ optin: false, weg: "whatsapp" }).senden);
  ok("A11 STOPP/unzustellbar → nein", grund({ auslass: "er hat STOPP geschrieben" }) === "er hat STOPP geschrieben");
  const um = (iso: string) => p({ jetzt: new Date(iso) }).senden;
  ok("A12 Winter: 07:59 Berlin nein, 08:00 ja", !um("2026-12-17T06:59:00Z") && um("2026-12-17T07:00:00Z"));
  ok("A13 Winter: 19:59 ja, 20:00 nein", um("2026-12-17T18:59:00Z") && !um("2026-12-17T19:00:00Z"));
  ok("A14 Sommer: 08:00 ja (06:00 UTC), 20:00 nein (18:00 UTC)", um("2026-07-15T06:00:00Z") && !um("2026-07-15T18:00:00Z"));
  ok("A15 Nacht → Grund „Nachtruhe“", /Nachtruhe/.test(String(grund({ jetzt: new Date("2026-12-17T22:30:00Z") }))));
  ok("A16 vor 23,9 Stunden schon geschrieben → nein; nach 24 → ja", !!grund({ stundenSeitLetzter: 23.9 }) && p({ stundenSeitLetzter: 24 }).senden);
  ok("A17 Gespräch steht schon → nein", /Gespräch/.test(String(grund({ termin: true }))));
  ok("A18 offenes Fenster → Text (auch ohne Freigabe und Code)", JSON.stringify(p({ fensterOffen: true, vorlageNutzbar: false, code: null })) === JSON.stringify({ senden: true, art: "text" }));
  ok("A19 Vorlage nicht freigegeben → „Vorlage muss bei Meta freigegeben werden“", grund({ vorlageNutzbar: false }) === `${NE.WA_ANRUF_NE_WORTE.hinweisMeta} (fiaon_gl_nicht_erreicht)`);
  ok("A20 ohne persönlichen Link → nein (der Knopf bräuchte ihn)", /Link/.test(String(grund({ code: null }))));
  const tde = NE.waAnrufNeText(false, "https://fiaon.com/g/Ab3dEf7hJk"); const ten = NE.waAnrufNeText(true, null);
  ok("A21 Text gesiezt, mit Link, beginnt wie Schritt 4", tde.startsWith(NE.WA_ANRUF_NE_TEXT_ANFAENGE[0]) && /\bSie\b/.test(tde) && tde.includes("https://fiaon.com/g/") && !/\b(du|dich|dein)\b/i.test(tde));
  ok("A22 Text ohne Link fragt „Wann passt es Ihnen?“", /Wann passt es Ihnen/.test(NE.waAnrufNeText(false, null)));
  ok("A23 Englisch beginnt wie Schritt 4 (EN)", ten.startsWith(NE.WA_ANRUF_NE_TEXT_ANFAENGE[1]));
  ok("A24 keine verbotenen Wörter (Beratung, Bank, Kredit, Zusage)", ![tde, ten, NE.waAnrufNeText(false, null)].some((t) => /beratung|beraten|bank|kredit|zusage|garantie/i.test(t)));
}

abschnitt("B. Quelltext-Wache");
{
  const texte = lies("shared/fiaon-lead-texte.ts");
  // Die bei Meta freigegebene Fassung — NIE umtexten (E-374/E-375: sonst neue Fassung _v2).
  ok("B1 Vorlage fiaon_gl_nicht_erreicht unverändert (freigegebener Wortlaut)", texte.includes('name: "fiaon_gl_nicht_erreicht"')
    && texte.includes('text: "Guten Tag {{1}},\\n\\nwir haben eben versucht, Sie telefonisch zu erreichen – leider ohne Erfolg.\\n\\n"')
    && texte.includes('+ "Wählen Sie gern eine Zeit, die Ihnen besser passt, oder nennen Sie mir hier Ihren Wunschtermin.",')
    && texte.includes('knoepfe: [{ typ: "URL", text: "Neue Zeit wählen", url: "https://fiaon.com/g/{{1}}"'));
  ok("B2 keine neue Vorlage angelegt (nichts einzureichen)", !/fiaon_gl_anruf|fiaon_gl_nicht_erreicht_v2/.test(texte));
  const firmen = lies("server/routes/fiaon-firmen.ts");
  ok("B3 Raum Firmen: „Nicht erreicht“/„Mailbox“ → waNachAnrufNichtErreichtKurz, Antwort trägt waNichtErreicht",
    /WA_ANRUF_NE_ERGEBNISSE as readonly string\[\]\)\.includes\(ergebnis\)[\s\S]{0,300}waNachAnrufNichtErreichtKurz\(\{ firmaId: id/.test(firmen) && /return \{ ok: true, status, lead: lead\.lead, stand, whatsapp, waNichtErreicht \};/.test(firmen));
  const bo = lies("server/lib/fiaon-global-backoffice.ts");
  ok("B4 Offene Angebote: ohne Anruf an der Karte direkt, sonst über die Karte (kein Doppel)", /if \(e === "nicht_erreicht" && !\(karte && weg\?\.weg === "anruf"\)\)/.test(bo) && /waNichtErreicht\?\.gesendet\) waSatz = WA_SATZ/.test(bo));
  const tel = lies("server/routes/fiaon-telefonie.ts");
  ok("B5 FIAON-Telefon: no-answer/busy → nach der Antwort an Twilio (setImmediate)", /if \(status === "no-answer" \|\| status === "busy"\) \{[\s\S]{0,200}setImmediate\(/.test(tel));
  const mb = lies("server/lib/fiaon-mara-business.ts");
  ok("B6 Kontakt-Sperre wird gelesen; nicht lesbar = gesperrt", /kontaktSperreFinden\(\{ telefon: nummer, personId, firmaId/.test(mb) && /catch \{ gesperrt = "Sperre gerade nicht lesbar"; \}/.test(mb));
  ok("B7 atomar beansprucht (anruf_ne_am, 24 Stunden)", /UPDATE fiaon_wa_global SET anruf_ne_am = \$\{jetzt\}[\s\S]{0,200}anruf_ne_am IS NULL OR anruf_ne_am < /.test(mb));
  ok("B8 Bremse hielt an → Marke zurück", /if \(!ok && gebremst\)[\s\S]{0,200}SET anruf_ne_am = NULL/.test(mb));
  ok("B9 Schalter zuerst (aus = nichts lesen)", mb.indexOf("waAnrufNeSchalterAn(await einstellung(ne.WA_ANRUF_NE_SCHALTER") < mb.indexOf("SELECT nummer, optin_am, weg, anruf_ne_am FROM fiaon_wa_global"));
  ok("B10 Spalte zur Laufzeit wie Migration 140", /ADD COLUMN IF NOT EXISTS anruf_ne_am TIMESTAMPTZ/.test(mb) && /ADD COLUMN IF NOT EXISTS anruf_ne_am TIMESTAMPTZ/.test(lies("db/migrations/140_wa_anruf_nicht_erreicht.sql")));
  ok("B11 Berliner Zeit nur über imVersandfenster/berlinMinuten (formatToParts)", /import \{ imVersandfenster \} from "\.\/fiaon-nicht-erreicht-nachfass"/.test(lies("shared/fiaon-wa-anruf-nicht-erreicht.ts")) && !/getHours\(|toLocaleString/.test(lies("shared/fiaon-wa-anruf-nicht-erreicht.ts")));
  const route = lies("server/routes/fiaon-lead-motor.ts");
  ok("B12 Chefbüro-Route kennt den Schalter „anruf_ne“", /welcher !== "anruf_ne"/.test(route));
  const karte = lies("client/src/components/admin/ChefLeadMotor.tsx");
  ok("B13 Karte: Schalter + Hinweis „Vorlage muss bei Meta freigegeben werden“ + Meta-Stand", /schalter\("anruf_ne", s\.anrufNe\.an/.test(karte) && /WA_ANRUF_NE_WORTE\.hinweisMeta/.test(karte) && /MB_STATUS\[s\.anrufNe\.status\]/.test(karte));
  ok("B14 Ausschalten ohne Browser-Fenster (nur die zwei alten fragen)", /if \(!an && welcher !== "anruf_ne" && !window\.confirm/.test(karte));
}

if (process.argv.includes("--db")) {
  const url = String(process.env.DATABASE_URL || "");
  if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
    console.log("\nC. übersprungen — DATABASE_URL zeigt nicht auf 127.0.0.1/localhost (nie gegen Produktion).");
    schlecht++;
  } else {
    abschnitt("C. Die ganze Kette (Wegwerf-DB, Sender-Attrappe)");
    const { sqlPool: sql } = await import("../server/lib/db-pool");
    const MB = await import("../server/lib/fiaon-mara-business");
    const st = Date.now().toString(36);
    const n7 = String(Date.now()).slice(-7);
    const nummer = `49170${n7}`; // kanonisch ohne „+“ wie fiaon_wa_global
    const tel = `+49 170 ${n7}`;
    await sql`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${NE.WA_ANRUF_NE_SCHALTER}, 'an', NOW())
              ON CONFLICT (key) DO UPDATE SET value = 'an', updated_at = NOW()`;
    const mbSchema = (MB as any).mbSchema ?? null;
    await MB.businessKontakt("+490000000", null).catch(() => null); // legt die Tabellen an (mbSchema läuft darin)
    const [a] = (await sql`INSERT INTO fiaon_anfragen (art, name, email, firma, telefon, land, status)
      VALUES ('global', 'Max Muster', ${`max-${st}@beispiel-e580.de`}, 'Muster GmbH', ${tel}, 'DE', 'neu') RETURNING id`) as any[];
    await sql`INSERT INTO fiaon_wa_global (nummer, anfrage_id, optin_am, optin_quelle) VALUES (${nummer}, ${Number(a.id)}, NOW(), 'pruefstand')
              ON CONFLICT (nummer) DO UPDATE SET anfrage_id = EXCLUDED.anfrage_id, optin_am = NOW(), anruf_ne_am = NULL, weg = NULL`;
    const gesendet: { art: string; nummer: string; was: string; werte?: string[]; knopf?: string }[] = [];
    const senden = {
      vorlage: async (n: string, v: string, w: string[], k?: string) => { gesendet.push({ art: "vorlage", nummer: n, was: v, werte: w, knopf: k }); return { ok: true }; },
      text: async (n: string, t: string) => { gesendet.push({ art: "text", nummer: n, was: t }); return { ok: true }; },
    };
    const frei = new Set([NE.WA_ANRUF_NE_VORLAGE]);
    const tag = new Date(); // die echte Uhr — der Test rechnet das Fenster selbst
    const opt = (x: Partial<import("../server/lib/fiaon-mara-business").WaAnrufNeOptionen> = {}) => ({ senden, vorlagenFrei: frei, waBereit: true, ...x });
    const mittag = new Date(); mittag.setUTCHours(11, 0, 0, 0); // 12:00 Berlin (Winter) / 13:00 (Sommer)
    const nacht = new Date(); nacht.setUTCHours(22, 30, 0, 0);

    const r0 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: nacht }));
    ok("C1 nachts (Berliner Zeit) → nichts", !r0.gesendet && /Nachtruhe/.test(String(r0.grund)) && gesendet.length === 0, r0);
    const r1 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    ok("C2 tagsüber, Ja zu WhatsApp, Meta frei → Vorlage mit Anrede und Link-Code", r1.gesendet && gesendet.length === 1 && gesendet[0].art === "vorlage"
      && gesendet[0].was === NE.WA_ANRUF_NE_VORLAGE && !!gesendet[0].knopf && gesendet[0].werte?.[0] !== undefined, { r1, gesendet });
    const [z1] = (await sql`SELECT anruf_ne_am FROM fiaon_wa_global WHERE nummer = ${nummer}`) as any[];
    ok("C3 Marke anruf_ne_am gesetzt", !!z1?.anruf_ne_am);
    const r2 = await MB.waNachAnrufNichtErreicht({ telefon: `0170${n7}`, anlass: "telefon", wer: "FIAON-Telefon" }, opt({ jetzt: new Date(mittag.getTime() + 2 * 3600e3) }));
    ok("C4 zweiter Versuch nach 2 Stunden (andere Schreibweise der Nummer) → nichts (1× in 24 h)", !r2.gesendet && /24 Stunden/.test(String(r2.grund)) && gesendet.length === 1, r2);
    const [r3a, r3b] = await Promise.all([
      MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "A" }, opt({ jetzt: new Date(mittag.getTime() + 25 * 3600e3) })),
      MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "telefon", wer: "B" }, opt({ jetzt: new Date(mittag.getTime() + 25 * 3600e3) })),
    ]);
    ok("C5 nach 25 h zwei gleichzeitige Auslöser → genau EINE WhatsApp (atomar)", [r3a, r3b].filter((r) => r.gesendet).length === 1 && gesendet.length === 2, { r3a, r3b, n: gesendet.length });

    // Offenes Fenster: er hat eben selbst geschrieben → Text statt Vorlage.
    await sql`UPDATE fiaon_wa_global SET anruf_ne_am = NULL WHERE nummer = ${nummer}`;
    await sql`DELETE FROM fiaon_whatsapp WHERE nummer = ${nummer}`;
    await sql`INSERT INTO fiaon_whatsapp (richtung, nummer, typ, text, status, empfangen_am, created_at) VALUES ('rein', ${nummer}, 'text', 'Hallo', 'empfangen', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour')`;
    const vorher = gesendet.length;
    // Die Uhr der Regel ist „mittag“ (Fenster 8–20 Uhr); ob das 24-Stunden-Fenster offen ist, rechnet die Datenbank (NOW()).
    const r4 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    const letzte = gesendet[gesendet.length - 1];
    ok("C6 offenes 24-Stunden-Fenster → derselbe Satz als Text (gesiezt, mit Link)", r4.gesendet && r4.art === "text" && gesendet.length === vorher + 1
      && letzte.art === "text" && letzte.was.startsWith(NE.WA_ANRUF_NE_TEXT_ANFAENGE[0]) && /fiaon\.com\/g\//.test(letzte.was), { r4, letzte });
    await sql`DELETE FROM fiaon_whatsapp WHERE nummer = ${nummer}`;
    await sql`UPDATE fiaon_wa_global SET anruf_ne_am = NULL WHERE nummer = ${nummer}`;

    // Meta noch nicht frei (kein offenes Fenster) → nichts, mit Hinweis.
    const r5 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag, vorlagenFrei: new Set() }));
    ok("C7 Vorlage bei Meta nicht freigegeben → nichts, Grund nennt Meta", !r5.gesendet && /Meta/.test(String(r5.grund)), r5);
    // Kontakt-Sperre (Punkt 1)
    const KS = await import("../server/lib/fiaon-kontakt-sperre");
    const sp = await KS.kontaktSperreSetzen({ telefon: tel, grundArt: "will_keinen_kontakt", grundText: "will keine Nachrichten mehr bekommen", quelle: "chef" }, { id: null, name: "Prüfstand" });
    const r6 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    ok("C8 „Nicht mehr kontaktieren“ → nichts", !r6.gesendet && /Nicht mehr kontaktieren/.test(String(r6.grund)), r6);
    if (sp.ok) await sql`DELETE FROM fiaon_kontakt_sperren WHERE id = ${sp.sperre.id}`;
    // Weg „Per E-Mail“
    await sql`UPDATE fiaon_wa_global SET weg = 'mail' WHERE nummer = ${nummer}`;
    const r7 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    ok("C9 Weg „Per E-Mail“ → nichts", !r7.gesendet && /E-Mail/.test(String(r7.grund)), r7);
    await sql`UPDATE fiaon_wa_global SET weg = NULL WHERE nummer = ${nummer}`;
    // Fremde Nummer ohne Business-Zeile
    const r8 = await MB.waNachAnrufNichtErreicht({ telefon: "+49 171 2345678", anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    ok("C10 kalte Nummer ohne Ja zu WhatsApp → nichts", !r8.gesendet && /keine Business-Nummer/.test(String(r8.grund)), r8);
    // Schalter aus (Standard)
    await sql`UPDATE fiaon_settings SET value = 'aus' WHERE key = ${NE.WA_ANRUF_NE_SCHALTER}`;
    const r9 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    ok("C11 Schalter aus → nichts", !r9.gesendet && r9.grund === "Schalter aus", r9);
    await sql`DELETE FROM fiaon_settings WHERE key = ${NE.WA_ANRUF_NE_SCHALTER}`;
    const r10 = await MB.waNachAnrufNichtErreicht({ telefon: tel, anlass: "firmen", wer: "Prüfstand" }, opt({ jetzt: mittag }));
    ok("C12 ohne Eintrag = Standard AUS", !r10.gesendet && r10.grund === "Schalter aus");
    // Stand im Chefbüro
    const stand = await MB.mbStand();
    ok("C13 Chefbüro-Stand: Schalter aus, Vorlage genannt, Zähler", !!stand.anrufNe && stand.anrufNe.an === false && stand.anrufNe.vorlage === NE.WA_ANRUF_NE_VORLAGE && typeof stand.anrufNe.gesendet7 === "number");
    const geschaltet = await MB.mbSchalten("anruf_ne", true);
    ok("C14 mbSchalten(„anruf_ne“, an) → an", geschaltet.anrufNe.an === true);
    await MB.mbSchalten("anruf_ne", false);

    // Die Verdrahtung im Raum Firmen: echtes firmaAnrufSpeichern (WhatsApp hier nicht eingerichtet → Grund in der Antwort).
    await sql`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${NE.WA_ANRUF_NE_SCHALTER}, 'an', NOW()) ON CONFLICT (key) DO UPDATE SET value = 'an'`;
    const { firmaAnrufSpeichern } = await import("../server/routes/fiaon-firmen");
    const [f] = (await sql`INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, telefon, email, status) VALUES (${`Muster GmbH ${st}`}, 'Max Muster', ${tel}, ${`max-${st}@beispiel-e580.de`}, 'neu') RETURNING id`) as any[];
    const erg: any = await firmaAnrufSpeichern(Number(f.id), { ergebnis: "nicht_erreicht" }, { id: 0, name: "Prüfstand" });
    ok("C15 Raum Firmen „Nicht erreicht“ → Antwort trägt waNichtErreicht (hier: WhatsApp nicht eingerichtet)", erg.ok && !!erg.waNichtErreicht && erg.waNichtErreicht.gesendet === false && /nicht eingerichtet|Nachtruhe/.test(String(erg.waNichtErreicht.grund)), erg.waNichtErreicht);
    const erg2: any = await firmaAnrufSpeichern(Number(f.id), { ergebnis: "erreicht_kein_interesse" }, { id: 0, name: "Prüfstand" });
    ok("C16 „Erreicht — kein Interesse“ → keine WhatsApp-Prüfung", erg2.ok && erg2.waNichtErreicht === null);
    const [vl] = (await sql`SELECT notiz FROM fiaon_firmen_log WHERE firma_id = ${Number(f.id)} AND ergebnis LIKE 'wa_nicht_erreicht%' ORDER BY id DESC LIMIT 1`) as any[];
    ok("C17 Verlauf der Karte sagt, warum keine WhatsApp ging", !!vl && /Keine WhatsApp „nicht erreicht“/.test(String(vl.notiz)), vl?.notiz);

    // Aufräumen
    await sql`DELETE FROM fiaon_settings WHERE key = ${NE.WA_ANRUF_NE_SCHALTER}`;
    await sql`DELETE FROM fiaon_firmen_log WHERE firma_id = ${Number(f.id)}`;
    await sql`DELETE FROM fiaon_firmen_leads WHERE id = ${Number(f.id)}`;
    await sql`DELETE FROM fiaon_whatsapp WHERE nummer = ${nummer}`.catch(() => {});
    await sql`DELETE FROM fiaon_wa_global WHERE nummer = ${nummer}`;
    await sql`DELETE FROM fiaon_lead_weg WHERE anfrage_id = ${Number(a.id)}`.catch(() => {});
    await sql`DELETE FROM fiaon_anfragen WHERE id = ${Number(a.id)}`;
    void tag; void mbSchema;
    await sql.end({ timeout: 2 }).catch(() => {});
  }
}

console.log(`\nE-580 WhatsApp nach „nicht erreicht“: ${gut} gut, ${schlecht} schlecht`);
process.exit(schlecht ? 1 : 0);
