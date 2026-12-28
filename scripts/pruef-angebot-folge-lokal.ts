// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND MIT DATENBANK: DER FOLGEVERTRAG VON DER ANLAGE BIS ZUR AKTE (Register E-646, 28.12.2026)
//
// Fährt den ECHTEN Code gegen eine lokale Kopie (127.0.0.1:54329, Name fiaon_pruefstand_…): bisheriger Vertrag (Fassung C, bezahlt,
// Garantiefrist vorbei) → Folgevertrag anlegen → lesen → unterschreiben → Akte ohne Rechnung, Vermerk am bisherigen Angebot, Aufgaben.
// Alle Daten sind erfunden. Netz und Mail sind abgeklemmt (kein Schlüssel, fetch antwortet 599).
//   PGSSLMODE=require createdb -h 127.0.0.1 -p 54329 -U fiaon -T fiaon_pruefstand fiaon_pruefstand_e646
//   env -i PATH="$PATH" HOME="$HOME" DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e646 SESSION_SECRET=pruefstand \
//     npx tsx scripts/pruef-angebot-folge-lokal.ts            → alles prüfen
//     … --saat                                                → nur anlegen und den Link für den Klickweg ausgeben
//     … --nachsehen <FIAON-IA-N…>                              → nach dem Klickweg: denselben Stand prüfen
// ═══════════════════════════════════════════════════════════════════════════
const URL_ = String(process.env.DATABASE_URL || "");
if (!/@127\.0\.0\.1:54329\/fiaon_pruefstand_/.test(URL_)) { console.error("Nur gegen den lokalen Prüfstand 127.0.0.1:54329/fiaon_pruefstand_…!"); process.exit(2); }
process.env.CRONS = "aus"; process.env.SESSION_SECRET ||= "pruefstand";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "TWILIO_AUTH_TOKEN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "AIRWALLEX_API_KEY", "WHATSAPP_TOKEN", "GOOGLE_SERVICE_ACCOUNT_JSON"]) delete process.env[k];
globalThis.fetch = (async () => new Response("blockiert", { status: 599 })) as any;

const { sqlPool } = await import("../server/lib/db-pool");
const A = await import("../server/lib/fiaon-global-angebot");
const KC = await import("../server/lib/fiaon-global-angebot-kapital-c");
const N = await import("../server/lib/fiaon-global-angebot-folge");
const S = await import("../shared/fiaon-global-angebot-folge");
const P = await import("../server/lib/fiaon-global-privatmandat");

let fehler = 0; let n = 0;
const ok = (b: unknown, was: string, zusatz?: unknown) => { n++; if (!b) fehler++; console.log(`${b ? "  ok   " : "  FEHLER"} ${was}${!b && zusatz !== undefined ? `  → ${JSON.stringify(zusatz)?.slice(0, 500)}` : ""}`); };
const titel = (t: string) => console.log(`\n── ${t}`);
const obj = (v: any): any => (typeof v === "string" ? JSON.parse(v) : v ?? {});
const BUERGIN = { name: "Muster Guarantee LLC", bundesstaat: "Florida", anschrift: "1 Test Street, Miami, FL 33100, USA", registernummer: "L00000000001", vertreter: "Max Beispiel", funktion: "Manager (geschäftsführendes Mitglied)", aktivSeit: "2026-12-18" };

async function saat() {
  const [flo] = (await sqlPool`SELECT id FROM fiaon_agents WHERE lower(email) = 'florentine@fiaon.com' LIMIT 1`) as any[];
  if (!flo) await sqlPool`INSERT INTO fiaon_agents (name, email, active) VALUES ('Prüf Florentine', 'florentine@fiaon.com', TRUE)`;
  const [ag] = (await sqlPool`SELECT id FROM fiaon_agents WHERE COALESCE(active, TRUE) AND zugang_gesperrt_am IS NULL ORDER BY id LIMIT 1`) as any[];
  const email = `folge-${Date.now()}@pruef.invalid`;
  const kunde = { art: "privat", anrede: "Frau", vorname: "Mara", nachname: "Muster", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch", strasse: "Musterweg 1", plz: "10115", ort: "Berlin", land: "DE", email, telefon: "+49 30 5550646",
    ausweise: [{ art: "reisepass", nummer: "C01X00T47", gueltigBis: "2033-01-01", behoerde: "Stadt Musterstadt" }] };
  const [person] = (await sqlPool`INSERT INTO fiaon_persons (person_ref) VALUES (${`PRUEF-${Date.now()}`}) RETURNING id`.catch((e: any) => { console.log("  Person:", e.message); return [{ id: null }]; })) as any[];
  const alt = await KC.kapitalCAnlegen({ kunde, buergin: BUERGIN, personId: person.id, parameter: { unterschriftFrei: true, buerginAktiv: true, buerginStandAm: "2026-12-18", unterlagen: [{ titel: "Reisepass", am: "2026-10-01" }] } }, "Prüfstand E-646");
  if (!alt.ok) throw new Error(`bisheriges Angebot: ${alt.error}`);
  const akte = await P.globalPrivatMandatAnlegen({ sprache: "de", grund: "Prüfstand: bisherige Akte", ansprechpartner: { anrede: "Frau", vorname: "Mara", nachname: "Muster", email, telefon: "", anschrift: { strasse: "Musterweg 1", plz: "10115", ort: "Berlin", land: "DE" } }, gesellschaft: { wunschname: "Muster Alt", bundesstaat: "Delaware", form: "LLC" } }, { id: Number(ag.id) });
  if (!akte.ok) throw new Error(`bisherige Akte: ${akte.error}`);
  await sqlPool`UPDATE fiaon_global_auftraege SET gesellschaft = gesellschaft || ${sqlPool.json({ name: "Muster Alt LLC", geprueft: true } as any)}, angebot_id = ${alt.id} WHERE ref = ${akte.ref}`;
  await sqlPool`UPDATE fiaon_global_angebote SET status = 'angenommen', gueltig_bis = '2026-10-10', angenommen_am = '2026-10-01T10:00:00Z', auftrag_ref = ${akte.ref}, frist_beginn = '2026-10-01', frist_ende = '2026-12-20', text_hash = 'abc', vertrag_pdf = ${Buffer.from("%PDF-1.4 bisheriger Vertrag (erfunden)")},
    schalter = ${sqlPool.json({ llc: { wunsch: "MUSTER ALT LLC", alternative1: "", alternative2: "" }, laufzeitJahre: 10, sofortBeginn: true, unterschrift: { art: "getippt", name: "Mara Muster" } } as any)} WHERE id = ${alt.id}`;
  await sqlPool`UPDATE fiaon_global_angebot_teile SET betrag_cents = 120000, bezahlt_am = '2026-10-02' WHERE angebot_id = ${alt.id} AND nr = 1`;
  await sqlPool`INSERT INTO fiaon_global_angebot_teile (angebot_id, nr, titel, betrag_cents, faelligkeit, zahlungsziel_tage, bezahlt_am) VALUES (${alt.id}, 2, 'Erfolgshonorar', 300000, 'meilenstein', 0, '2026-12-01')`;
  const { auftragFuerKunden } = await import("../server/routes/fiaon-betreiber-todo");
  await auftragFuerKunden({ personId: person.id, ref: akte.ref, titel: "Garantiefrist abgelaufen (Prüfstand)", text: "Prüfstand", anBetreiber: true, schluessel: `global:${akte.ref}:kapital-fristende`, bereich: "konten", quelle: "global", autorName: "Prüfstand" } as any);
  await auftragFuerKunden({ personId: person.id, ref: akte.ref, titel: "Andere Aufgabe (Prüfstand)", text: "bleibt offen", anBetreiber: true, schluessel: `global:${akte.ref}:etwas-anderes`, bereich: "konten", quelle: "global", autorName: "Prüfstand" } as any);
  const parameter = { bundesstaat: "Delaware", namen: { wunsch: "Alphahaus Medien", alternative1: "Betahaus Studio", alternative2: "Gammahaus Media" }, gespraechAm: "2026-12-24",
    bisher: { ref: alt.ref, vom: "2026-10-01", gesellschaft: "MUSTER ALT LLC", bundesstaat: "Delaware", eingetragenAm: "2026-10-20", posten: [{ titel: "Gründung, Konto und Karten im ersten Jahr", cents: 120000 }, { titel: "das Erfolgshonorar", cents: 300000 }], gezahltCents: 420000, garantieFristEnde: "2026-12-20" },
    betragCents: 10000000, laufzeitJahre: 10, jahresCents: 69900, begleitMonate: 12, ansprechpartner: ["florentine", "justin"] };
  const kundeNeu = { art: "privat", anrede: "Frau", vorname: "Mara", nachname: "Muster", strasse: "Musterweg 1", plz: "10115", ort: "Berlin", land: "DE", email, telefon: "" };
  return { alt, akte, parameter, kundeNeu, personId: person.id };
}
async function nachsehen(ref: string) {
  titel(`Stand nach der Unterschrift ${ref}`);
  const z = (await A.angebotLesen({ ref }))!;
  const d = N.folgeDatenAus(z); const altZ = (await A.angebotLesen({ ref: d.parameter.bisher.ref }))!;
  ok(String(z.status) === "angenommen" && !z.nacharbeit_fehler, "unterschrieben, ohne Nacharbeits-Fehler", z.nacharbeit_fehler);
  const sch = obj(z.schalter);
  ok(sch.garantieEntfaellt === true && sch.gelesen === true && !!sch.llc?.wunsch, "Kästchen und Name gespeichert", Object.keys(sch));
  const [r] = (await sqlPool`SELECT octet_length(vertrag_pdf) AS l FROM fiaon_global_angebote WHERE id = ${z.id}`) as any[];
  ok(Number(r.l) > 20000, "Vertrags-PDF am Angebot", r.l);
  const [g] = (await sqlPool`SELECT * FROM fiaon_global_auftraege WHERE ref = ${String(z.auftrag_ref)}`) as any[];
  ok(!!g && Number(g.angebot_id) === Number(z.id), "Akte für die neue Gesellschaft", z.auftrag_ref);
  ok(obj(g?.bestaetigungen).folgevertrag === true && obj(g?.bestaetigungen).ohneRechnung === true, "Akte trägt die Merker (ohne Rechnung)");
  const [a] = (await sqlPool`SELECT payment_status, amount_due FROM fiaon_applications WHERE ref = ${String(z.auftrag_ref)}`.catch(() => [])) as any[];
  ok(!a || a.payment_status === "ohne_rechnung", "keine Rechnung, kein offener Betrag", a);
  const teile = (await sqlPool`SELECT 1 FROM fiaon_global_angebot_teile WHERE angebot_id = ${z.id}`) as any[];
  ok(teile.length === 0, "keine Teilbeträge am Folgevertrag");
  const vermerk = S.garantieAufgehobenAus(altZ.schalter);
  ok(vermerk?.durch === ref, "Vermerk am bisherigen Angebot", vermerk);
  ok(obj(altZ.schalter).llc?.wunsch === "MUSTER ALT LLC" && obj(altZ.schalter).laufzeitJahre === 10, "alte Angaben am bisherigen Angebot unverändert daneben");
  ok(String(altZ.status) === "angenommen" && String((altZ as any).text_hash) === "abc", "bisheriger Vertrag sonst unberührt");
  const todos = (await sqlPool`SELECT schluessel, status, zustaendig_agent_id, titel, text FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`global:${String(altZ.auftrag_ref)}:%`} OR schluessel LIKE ${`global:${ref}:%`}`) as any[];
  const t = (s: string) => todos.find((x) => String(x.schluessel).endsWith(s));
  ok(t("kapital-fristende")?.status === "erledigt", "Aufgabe der alten Garantiefrist erledigt", t("kapital-fristende")?.status);
  ok(t("etwas-anderes")?.status !== "erledigt", "andere Aufgaben bleiben offen");
  ok(!!t("folge-justin") && /GARANTIE: durch Ziffer 6 aufgehoben/.test(t("folge-justin").text) && /WIDERRUF/.test(t("folge-justin").text), "Aufgabe an Justin");
  ok(!!t("folge-info") && /^INFO:/.test(t("folge-info").titel) && Number(t("folge-info").zustaendig_agent_id) > 0, "INFO an Florentine", t("folge-info")?.titel);
  ok(todos.filter((x) => String(x.schluessel).includes(ref)).length === 2, "genau zwei neue Aufgaben", todos.map((x) => x.schluessel));
  const altSicht: any = await KC.kapitalCSichtZurAkte(altZ as any);
  ok(!/erstattet FIAON/.test(JSON.stringify(altSicht)) && /Folgevertrag/.test(JSON.stringify(altSicht)), "bisherige Akte: kein Erstattungs-Hinweis mehr, Hinweis auf den Folgevertrag", { s: altSicht?.garantieSatz, f: altSicht?.fristEnde });
  const { kapitalFristLauf } = await import("../server/lib/fiaon-global-angebot-kapital");
  const lauf = await kapitalFristLauf(new Date());
  const [f] = (await sqlPool`SELECT frist_abgelaufen_am FROM fiaon_global_angebote WHERE id = ${altZ.id}`) as any[];
  ok(f.frist_abgelaufen_am == null, "Fristlauf fasst das bisherige Angebot nicht mehr an", lauf);
  const B = await import("../server/lib/fiaon-global-bereich");
  const sicht: any = await (B as any).globalBereichKundenSicht?.(String(z.auftrag_ref), "pruef").catch((e: any) => ({ fehler: String(e?.message) }));
  if (sicht) ok(!sicht.fehler && /neue|Gründung/i.test(JSON.stringify(sicht)), "Kundenbereich liest die neue Akte", sicht.fehler);
  return { z, altZ };
}

try {
  await A.ensureAngebotTabellen();
  const nurNachsehen = process.argv.indexOf("--nachsehen");
  if (nurNachsehen > -1) { await nachsehen(String(process.argv[nurNachsehen + 1])); }
  else {
    titel("Anlegen");
    const s = await saat();
    const ein = { kunde: s.kundeNeu, parameter: s.parameter, buergin: BUERGIN };
    const falsch = async (was: string, aend: any, muster: RegExp) => { const e: any = await N.folgeAnlegen({ ...ein, ...aend }, "Prüfstand"); ok(!e.ok && muster.test(e.error), was, e); };
    await falsch("falsche Summe wird abgelehnt", { parameter: { ...s.parameter, bisher: { ...s.parameter.bisher, posten: [{ titel: "x", cents: 100 }], gezahltCents: 100 } } }, /Summe/);
    await falsch("falsches Fristende wird abgelehnt", { parameter: { ...s.parameter, bisher: { ...s.parameter.bisher, garantieFristEnde: "2026-12-24" } } }, /Fristende/);
    await falsch("fremde E-Mail wird abgelehnt", { kunde: { ...s.kundeNeu, email: "andere@pruef.invalid" } }, /E-Mail/);
    await falsch("falsche Gesellschaft wird abgelehnt", { parameter: { ...s.parameter, bisher: { ...s.parameter.bisher, gesellschaft: "FREMDE LLC" } } }, /Gesellschaft/);
    const neu = await N.folgeAnlegen(ein, "Prüfstand E-646");
    if (!neu.ok) throw new Error(neu.error);
    ok(/^FIAON-IA-N[A-Z0-9]{6}$/.test(neu.ref) && neu.link.includes("/business/angebot/"), "angelegt mit Link");
    const vorher = (await A.angebotLesen({ ref: s.alt.ref }))!;
    ok(S.garantieAufgehobenAus(vorher.schalter) === null, "vor der Unterschrift ist am bisherigen Angebot nichts vermerkt");
    const token = decodeURIComponent(neu.link.split("/business/angebot/")[1]);
    if (process.argv.includes("--saat")) { console.log(`\nLINK ${neu.link}\nREF ${neu.ref}\nALT ${s.alt.ref} · AKTE ${s.akte.ref} · E-MAIL ${s.kundeNeu.email}`); }
    else {
      const zeile = (await A.angebotLesen({ ref: neu.ref }))!;
      const sicht = await N.folgeKundenSicht(token, zeile);
      const b: any = sicht.body;
      ok(sicht.status === 200 && b.art === "folge" && b.annahmeBereit === true && b.annahme.knopf === "Vertrag unterschreiben", "Kundensicht bereit", b.gesperrtGrund);
      ok(!JSON.stringify(b).includes("1980-01-15"), "Kundensicht ohne Geburtsdatum");
      const altPdf = await N.folgeBisherPdf(token);
      ok(/\/bisheriger-vertrag\.pdf$/.test(String(b.bisherigerVertragPdf)) && altPdf.status === 200 && !!altPdf.pdf?.toString("latin1").startsWith("%PDF-1.4 bishe"), "bisheriger Vertrag lesbar, obwohl dessen Angebot abgelaufen ist", { s: altPdf.status, u: b.bisherigerVertragPdf });
      const fremd = await N.folgeBisherPdf(A.angebotTokenMitAblauf(s.alt.ref, Date.now() + 3600_000)); const faul = await N.folgeBisherPdf(token.slice(0, -2) + "00");
      ok(fremd.status !== 200 && !fremd.pdf && faul.status === 403, "nur über den Link des Folgevertrags, nicht mit fremdem oder verändertem Link", { fremd: fremd.status, faul: faul.status });
      const kontext: any = { ip: "203.0.113.7", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1", leitung: false };
      const gut = { textHash: b.textHash, llc: b.namen, garantieEntfaellt: true, gelesen: true, sofortBeginn: true, unterschrift: { art: "getippt", name: "Mara Muster" } };
      const ohne = await N.folgeAnnehmen(zeile, { ...gut, garantieEntfaellt: false }, kontext, { zuViel: () => false });
      const z1 = (await A.angebotLesen({ ref: neu.ref }))!;
      ok(ohne.status === 400 && String(z1.status) === "offen", "ohne Kästchen: nichts gespeichert", ohne.status);
      const [e1, e2] = await Promise.all([N.folgeAnnehmen(z1, gut, kontext, { zuViel: () => false }), N.folgeAnnehmen(z1, gut, kontext, { zuViel: () => false })]);
      ok(e1.status === 200 && e2.status === 200 && [e1, e2].filter((x) => (x.body as any).schon).length === 1, "zwei Klicks zugleich: ein Vertrag", [e1.status, e2.status, (e1.body as any).error]);
      await N.folgeNacharbeit(neu.id); await N.folgeFertigstellen(neu.id); await new Promise((r) => setTimeout(r, 1500));
      await nachsehen(neu.ref);
      const liste: any[] = [N.folgeListenEintrag((await A.angebotLesen({ ref: neu.ref }))!, { heute: "2026-12-28", aufrufe: null })];
      ok(liste[0].art === "folge" && liste[0].gesamtCents === 0, "Listeneintrag im Chefbüro");
    }
  }
} catch (e) { fehler++; console.error("ABBRUCH:", e); }
console.log(fehler ? `\n${fehler} FEHLER von ${n}` : `\nALLES GRÜN: ${n} Prüfungen`);
await sqlPool.end().catch(() => {});
process.exit(fehler ? 1 : 0);
