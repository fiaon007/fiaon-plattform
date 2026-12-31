/**
 * E-689 — Prüfstand mit Datenbank: Jede Annahme schickt GENAU EINE gestaltete Mail an Justin — vom echten Klick „Auftrag annehmen“
 * bis zu den übrigen Vertragsarten. Nur gegen eine LOKALE Prüfdatenbank mit erfundenen Kunden; Brevo ist eine Attrappe, sonst kein Netz.
 *   env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null NODE_ENV=development \
 *     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e689?sslmode=require' node_modules/.bin/tsx scripts/pruef-e689-annahme-mail-db.ts
 * Braucht mindestens drei Test-Aufträge im Stand „eingereicht“. Jeder Lauf verbraucht sie: Die Datenbank danach neu aus der Vorlage anlegen.
 */
const URL_ = process.env.DATABASE_URL ?? "";
if (!/@(127\.0\.0\.1|localhost):\d+\/fiaon_pruefstand/.test(URL_)) { console.error("Nur gegen eine lokale fiaon_pruefstand*-Datenbank."); process.exit(3); }
for (const k of ["MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY", "GOOGLE_SA_KEY", "META_TOKEN", "WHATSAPP_TOKEN"]) delete process.env[k];
process.env.CRONS = "aus"; process.env.SESSION_SECRET ||= "pruefstand-nur-lokal"; process.env.APP_BASE_URL = "https://www.fiaon.com"; process.env.BREVO_API_KEY = "pruef-lokal-kein-schluessel";

const POST: any[] = []; const FREMD: string[] = []; const KAPUTT = new Set<string>(); let brevoAus = false;
const echtFetch = globalThis.fetch;
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const u = String(typeof eingabe === "string" ? eingabe : eingabe instanceof URL ? eingabe.href : eingabe?.url ?? eingabe);
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)) return echtFetch(eingabe, init);
  const antwort = (o: unknown, status: number) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  if (u.startsWith("https://api.brevo.com/")) {
    if (brevoAus) throw new Error("Brevo antwortet nicht");
    if (!u.includes("/smtp/email") || String(init?.method ?? "GET").toUpperCase() !== "POST") return antwort({ code: "document_not_found", message: "nicht da" }, 404);
    const b = JSON.parse(String(init?.body ?? "{}")); const an = String(b.to?.[0]?.email ?? "").toLowerCase();
    if (KAPUTT.has(an)) return antwort({ code: "invalid_parameter", message: "Adresse abgelehnt" }, 400);
    POST.push(b); return antwort({ messageId: `<e689-${POST.length}@lokal>` }, 201);
  }
  FREMD.push(u); throw new Error(`Prüfstand: kein Netz (${u})`);
}) as typeof fetch;

let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, dazu?: unknown) => { if (b) gut++; else { schlecht++; console.log("OFFEN:", was, dazu === undefined ? "" : JSON.stringify(dazu)?.slice(0, 900)); } };
const sicht = (h: unknown) => String(h ?? "").replace(/<(style|head|title)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#\d+;/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const anJustin = () => POST.filter((m) => m.to?.[0]?.email === "js@fiaon.com");
const annahmen = () => anJustin().filter((m) => /annahme-glueckwunsch\.jpg/.test(String(m.htmlContent)) || /^(Neuer Kunde|Neuer Partner|Folgevertrag|Angenommen)/.test(String(m.subject)));
const warte = async (fertig: () => boolean, ms = 25_000) => { const ende = Date.now() + ms; while (!fertig() && Date.now() < ende) await new Promise((r) => setTimeout(r, 100)); return fertig(); };

async function main() {
  const { sqlPool: sql } = await import("../server/lib/db-pool");
  // Die Bestellzeile legt der Annahme-Weg über die eigene Route an (POST /api/fiaon/application) — hier dieselbe Route im selben
  // Prozess auf einem freien Port. So gilt die Netzsperre oben auch für sie.
  const express = (await import("express")).default; const app = express();
  app.set("trust proxy", 1); app.use(express.json({ limit: "5mb" })); app.use("/api/fiaon", (await import("../server/routes/fiaon-antrag")).default);
  const server = app.listen(0, "127.0.0.1"); await new Promise<void>((r) => server.once("listening", () => r())); process.env.PORT = String((server.address() as any).port);
  const { ensureAngebotTabellen } = await import("../server/lib/fiaon-global-angebot"); await ensureAngebotTabellen();
  await (await import("../server/lib/fiaon-global-konto")).ensureGlobalKonto(); await (await import("../server/lib/fiaon-global-bereich")).ensureGlobalBereich();
  const C = await import("../server/lib/fiaon-global-angebot-kapital-c"), A = await import("../server/lib/fiaon-global-angebot-aufrufe");
  const protokoll = async (ref: string) => (await sql`
    SELECT status, empfaenger, person_id FROM fiaon_mail_log WHERE event = 'global_annahme_justin'
       AND (CASE WHEN jsonb_typeof(payload) = 'string' THEN (payload #>> '{}')::jsonb ELSE payload END)->>'angebot' = ${ref} ORDER BY id`) as any[];
  // Nur saubere Zeilen: Hängt an Teil 1 schon eine Bestellung, stammt die Zeile aus einem anderen Prüfstand (halb zurückgesetzt).
  const wartend = (await sql`
    SELECT a.id, a.angebot_ref, a.kunde FROM fiaon_global_angebote a
     WHERE a.status = 'eingereicht' AND a.auftrag_ref IS NULL
       AND EXISTS (SELECT 1 FROM fiaon_global_angebot_teile t WHERE t.angebot_id = a.id AND t.nr = 1 AND t.bestell_ref IS NULL)
     ORDER BY a.id DESC LIMIT 3`) as any[];
  if (wartend.length < 3) { console.error("Zu wenige Test-Aufträge im Stand „eingereicht“ — die Datenbank neu aus der Vorlage anlegen."); process.exit(3); }

  // 1 — der echte Klick „Auftrag annehmen“ im Chefbüro
  const [eins, zwei, drei] = wartend; const k = eins.kunde as any; const name = `${k.vorname} ${k.nachname}`.trim();
  const r1: any = await C.kapitalCAuftragAnnehmen(Number(eins.id), "Justin");
  ok(r1.ok && !r1.schon, "der Auftrag ist angenommen", r1);
  ok(await warte(() => annahmen().length > 0), "die Mail an Justin kommt von selbst");
  const [z] = (await sql`
    SELECT a.angebot_ref, a.auftrag_ref, a.person_id AS a_person, g.auftrag_mail_am, b.invoice_number, b.payment_reference, b.person_id, b.amount_due
      FROM fiaon_global_angebote a JOIN fiaon_global_auftraege g ON g.ref = a.auftrag_ref JOIN fiaon_applications b ON b.ref = a.auftrag_ref WHERE a.id = ${eins.id}`) as any[];
  const m = annahmen()[0] ?? {}; const s = sicht(m.htmlContent); const betrag = `${Number(z?.amount_due).toLocaleString("de-DE")} €`;
  ok(annahmen().length === 1 && m.subject === `Neuer Kunde: ${name}, ${betrag} jetzt fällig`, "genau eine Mail, Betreff mit Name und Rechnungsbetrag aus der Datenbank", [annahmen().map((x) => x.subject), betrag]);
  ok(anJustin().length === 1, "an js@ geht für diese Annahme insgesamt nur diese eine Mail, die alte Textmail kommt nicht mehr", anJustin().map((x) => x.subject));
  ok(s.includes("Du hast den Auftrag heute um") && s.includes("Die E-Mail an den Kunden ist um") && s.includes("Glückwunsch, Vertrag und Rechnung als PDF, dazu der Knopf zum Bezahlen."), "wer angenommen hat, und dass die Kundenmail raus ist", s.slice(0, 900));
  ok(z?.invoice_number && s.includes(`Rechnung ${z.invoice_number}`) && s.includes(`Vertrag ${z.angebot_ref}`) && s.includes(`Client-ID ${z.person_id ?? z.a_person}`) && s.includes(`Verwendungszweck: ${z.payment_reference}`), "Rechnung, Vertrag, Client-ID und Verwendungszweck stimmen mit der Datenbank überein", s.slice(900, 2200));
  const [t] = (await sql`SELECT ag.name FROM fiaon_betreiber_todos t LEFT JOIN fiaon_agents ag ON ag.id = t.zustaendig_agent_id WHERE t.schluessel = ${`global:anrufliste:annahme:${z.auftrag_ref}`}`) as any[];
  ok(t && (t.name ? new RegExp(`${t.name} ruft (heute|am) .* an`).test(s) : s.includes("Für den Anruf ist noch niemand eingetragen")), "wer bis wann anruft, kommt aus der Aufgabe in der Anrufliste", [t, s.match(/.{0,60}ruft .{0,60}/)?.[0]]);
  ok(s.includes("Jetzt fehlen nur zwei Dinge 1 Zahlung") && s.includes("2 Reisepass Kommt gleich nach der Zahlung."), "nur Zahlung und Reisepass");
  ok(!/undefined|NaN|\[object|>null</.test(String(m.htmlContent) + m.textContent) && (!k.telefon || /href="tel:\+\d{8,}"/.test(m.htmlContent)), "keine Lücke, Nummer zum Antippen");
  const kundenpost = POST.filter((x) => x.to?.[0]?.email?.toLowerCase() === String(k.email).toLowerCase());
  ok(kundenpost.some((x) => /^Herzlichen Glückwunsch/.test(x.subject)) && !kundenpost.some((x) => /annahme-glueckwunsch/.test(x.htmlContent) && /Nur für dich/.test(x.htmlContent)), "der Kunde bekommt seine eigene Mail, nie die interne", kundenpost.map((x) => x.subject));
  const p1 = await protokoll(z.angebot_ref); ok(p1.length === 1 && p1[0].status === "versandt" && p1[0].empfaenger === "js@fiaon.com" && p1[0].person_id == null, "steht einmal im Mail-Protokoll, nicht in der Akte des Kunden", p1);

  // 2 — ein zweiter Anlauf schickt nichts Neues
  await C.kapitalCNacharbeit(Number(eins.id)); const r2: any = await C.kapitalCAuftragAnnehmen(Number(eins.id), "Justin");
  const noch = await A.annahmeMelden({ ref: z.angebot_ref, name, art: "Kapital-Angebot", jetzt: null, daten: [] });
  await new Promise((r) => setTimeout(r, 500));
  ok(r2.schon === true && annahmen().length === 1 && /war schon raus/.test(noch), "Nachholen, zweiter Klick und zweiter Aufruf: es bleibt bei einer Mail", [r2, noch, annahmen().length]);

  // 3 — die Mail an den Kunden scheitert: Justin erfährt es sofort
  const k2 = zwei.kunde as any; KAPUTT.add(String(k2.email).toLowerCase()); const vor2 = annahmen().length;
  const r3: any = await C.kapitalCAuftragAnnehmen(Number(zwei.id), "Justin"); await warte(() => annahmen().length > vor2); KAPUTT.clear();
  const m2 = annahmen()[vor2] ?? {}; const s2 = sicht(m2.htmlContent);
  ok(r3.ok && annahmen().length === vor2 + 1 && s2.includes("Bitte kurz handeln: Die E-Mail an den Kunden ging nicht raus. Drücke im Chefbüro bei den Aufträgen auf „Vertrag + Rechnung senden“.") && !s2.includes("rausgegangen") && !/ ruft .* an /.test(s2), "Kundenmail abgelehnt: der Auftrag steht, Justins Mail sagt, was zu tun ist", [r3, s2.slice(0, 900)]);

  // … und der Knopf aus dem Hinweis hilft wirklich: „Vertrag + Rechnung senden“ schickt die Kundenmail, Justin bekommt keine zweite.
  const [a2] = (await sql`SELECT auftrag_ref FROM fiaon_global_angebote WHERE id = ${zwei.id}`) as any[]; const vorKunde = POST.length;
  const nach: any = await (await import("../server/lib/fiaon-global-auftrag")).globalAuftragsMailNachholen(String(a2.auftrag_ref)); await new Promise((r) => setTimeout(r, 400));
  ok(nach.ok && POST.slice(vorKunde).some((x) => x.to?.[0]?.email?.toLowerCase() === String(k2.email).toLowerCase() && (x.attachment ?? []).length >= 1) && annahmen().length === vor2 + 1, "„Vertrag + Rechnung senden“ holt die Kundenmail nach, ohne zweite Mail an Justin", [nach, POST.slice(vorKunde).map((x) => [x.to?.[0]?.email, x.subject])]);

  // 4 — Brevo ist ganz weg: Die Annahme bleibt davon unberührt
  brevoAus = true; const vor3 = POST.length; const beginn = Date.now();
  const r4: any = await C.kapitalCAuftragAnnehmen(Number(drei.id), "Justin"); const dauer = Date.now() - beginn;
  let p4: any[] = []; for (let i = 0; i < 100 && !p4.length; i++) { await new Promise((r) => setTimeout(r, 100)); p4 = await protokoll(drei.angebot_ref); } brevoAus = false;
  const [s4] = (await sql`SELECT status, auftrag_ref FROM fiaon_global_angebote WHERE id = ${drei.id}`) as any[];
  ok(r4.ok && s4.status === "angenommen" && s4.auftrag_ref && POST.length === vor3 && p4[0]?.status === "fehlgeschlagen", "Brevo weg: angenommen, Rechnung angelegt, Fehlversuch steht im Protokoll", [r4, s4, p4, dauer]);

  // 5 — alle anderen Vertragsarten, je eine erfundene Annahme über den echten Weg
  const st = Date.now().toString(36).toUpperCase().slice(-5); const person = { anrede: "Frau", vorname: "Kim", nachname: "Beispiel", geburtsdatum: "1985-05-15", email: `kim.${st}@e689.invalid`.toLowerCase(), telefon: "0043 660 1234567", land: "AT", strasse: "Musterweg 1", plz: "1010", ort: "Wien" };
  const firma = { firma: { name: "Beispiel Handels GmbH", rechtsform: "GmbH", uid: null, registergericht: "Handelsgericht Wien", registernummer: "FN 000000 x", land: "AT", strasse: "Musterweg 1", plz: "1010", ort: "Wien" }, vertretung: { anrede: "Frau", vorname: "Kim", nachname: "Beispiel", telefon: "0043 660 1234567", funktion: "Geschäftsführerin" }, email: person.email, telefon: "0043 660 1234567" };
  const llc = { llc: { wunsch: "BEISPIEL TRADE LLC", alternative1: "", alternative2: "" }, sofortBeginn: true, wunschWoche: 5 };
  const S = { a: await import("../shared/fiaon-global-angebot"), f: await import("../shared/fiaon-global-angebot-firma"), b: await import("../shared/fiaon-global-angebot-begleit"), k: await import("../shared/fiaon-global-angebot-koop"), v: await import("../shared/fiaon-global-angebot-folge"), g: await import("../shared/fiaon-global-angebot-kapital") };
  const pdf = Buffer.from(`%PDF-1.4\n${"Pruefstand ".repeat(200)}\n%%EOF`);
  const neu = async (nr: string, fassung: string, kunde: unknown, parameter: unknown, schalter: unknown = llc, teil1Cents = 0) => {
    const ref = `FIAON-IA-T${st}${nr}`;
    const [x] = (await sql`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, angenommen_am, schalter, vertrag_pdf, text_hash)
      VALUES (${ref}, ${fassung}, ${sql.json(kunde as any)}, ${sql.json(parameter as any)}, ${sql.json({})}, 'angenommen', '2027-12-31', NOW(), ${sql.json(schalter as any)}, ${pdf}, ${"0".repeat(64)}) RETURNING id`) as any[];
    if (teil1Cents) await sql`INSERT INTO fiaon_global_angebot_teile (angebot_id, nr, titel, betrag_cents, faelligkeit, zahlungsziel_tage) VALUES (${x.id}, 1, 'Gründung', ${teil1Cents}, 'sofort', 0)`;
    return { id: Number(x.id), ref };
  };
  const fertig = async (e: Promise<{ ok: boolean; grund?: string }>) => { const x = await e; if (!x.ok) throw new Error(`Fertigstellen: ${x.grund}`); };
  const { angebotNacharbeit, angebotFertigstellen } = await import("../server/lib/fiaon-global-angebot"); const { firmaFertigstellen } = await import("../server/lib/fiaon-global-angebot-firma");
  const arten: [string, string, () => Promise<{ id: number; ref: string }>, RegExp, RegExp][] = [
    ["Begleitvertrag", "1", () => neu("1", S.b.BEGLEIT_FASSUNG, person, S.b.BEGLEIT_VORGABEN), /^Neuer Kunde: Kim Beispiel, Begleitvertrag angenommen$/, /Neue Gesellschaft BEISPIEL TRADE LLC .*Bitte schicke den Vertrag|Bitte schicke den Vertrag .*Neue Gesellschaft BEISPIEL TRADE LLC/],
    ["Kooperation: Kontakte", "2", () => neu("2", S.k.KOOP_FASSUNG, person, { ...S.k.KOOP_VORGABEN, bereich: "vorsorge" }), /^Neuer Partner: Kim Beispiel, Kooperationsvertrag angenommen$/, /Partnerbereich automatisch per E-Mail.*Kontakte je Woche 5/],
    ["Kooperation: Empfehlung", "3", () => neu("3", "IA-KOOP-2026-10-16-A", person, { bereich: "empfehlung" }), /^Neuer Partner: Kim Beispiel, Kooperationsvertrag angenommen$/, /Provision \d+ % auf Zahlungen der ersten \d+ Monate/],
    ["Kapital-Angebot für Firmen", "4", () => neu("4", S.g.KAPITAL_FASSUNG, firma, S.g.KAPITAL_VORGABEN), /^Neuer Kunde: Kim Beispiel \(Beispiel Handels GmbH\), [\d.,]+ € jetzt fällig$/, /später 499 €, sobald die Bürgschaft zugesagt ist später 1\.099 €, sobald die Finanzierung ausgezahlt ist/],
    ["Firmenangebot", "5", async () => { const x = await neu("5", S.f.FIRMA_FASSUNG, firma, S.f.FIRMA_VORGABEN, llc, S.f.FIRMA_VORGABEN.startCents); await fertig(firmaFertigstellen(x.id)); return x; }, /^Neuer Kunde: Beispiel Handels GmbH \(Kim Beispiel\), 6\.900(,00)? € jetzt fällig$/, /später 2\.000(,00)? € im Monat, sobald der Shop live ist/],
    ["Individualangebot", "6", async () => { const x = await neu("6", S.a.ANGEBOT_FASSUNG, person, S.a.ANGEBOT_VORGABEN, { sofortBeginn: true, jahresbetreuung: false }, S.a.ANGEBOT_VORGABEN.teil1Cents); await fertig(angebotFertigstellen(x.id)); return x; }, /^Neuer Kunde: Kim Beispiel, [\d.,]+ € jetzt fällig$/, /für Teil 1, die Gründung .*sobald der Meilenstein erreicht ist/],
    ["Folgevertrag", "7", () => neu("7", S.v.FOLGE_FASSUNG, person, { bundesstaat: "Wyoming", bisher: { ref: "FIAON-IA-ALT", gesellschaft: "ALT BEISPIEL LLC" } }), /^Folgevertrag: Kim Beispiel, unterschrieben$/, /dafür gibt es keine Rechnung/],
  ];
  for (const [art, , anlegen, betreff, inhalt] of arten) {
    const vor = annahmen().length; let x: { id: number; ref: string } | null = null;
    try { x = await anlegen(); await angebotNacharbeit(x.id); await angebotNacharbeit(x.id); } catch (e) { console.log(`${art}:`, e instanceof Error ? e.message : e); }
    const da = annahmen().slice(vor); const text = sicht(da[0]?.htmlContent);
    ok(da.length === 1 && betreff.test(String(da[0]?.subject).replace(/\u00a0/g, " ")), `${art}: genau eine Mail (auch beim zweiten Anlauf), passender Betreff`, da.map((y) => y.subject));
    ok(inhalt.test(text) && !/undefined|NaN|\[object|\bnull\b/.test(text), `${art}: der Inhalt stimmt`, text.slice(0, 1800));
    ok(x && (await protokoll(x.ref)).length === 1, `${art}: steht einmal im Protokoll`);
  }
  ok(anJustin().every((x) => !x.cc && !x.bcc), "nie eine Kopie an andere"); ok(FREMD.length === 0, "kein anderer Weg ins Netz", FREMD.slice(0, 5));
  if (process.env.E689_BILD) { const { writeFileSync } = await import("node:fs"); writeFileSync(process.env.E689_BILD, String(m.htmlContent)); }
  console.log(`E-689 Datenbank: ${gut} gut, ${schlecht} offen`); process.exit(schlecht ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
