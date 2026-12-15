// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-572 (15.12.2026): Verrechnung auf eine teilbezahlte FIAON-Global-Rechnung (Empfehlungsprämie).
// NUR gegen das lokale Postgres 127.0.0.1:54329 (eigene Kopie). Fährt den ECHTEN Code (verrechnungBuchen → teilzahlungAbschliessen
// → alsBezahltBuchen; Umsatz-Quelle) mit erfundenen Datensätzen (Marke Q572, Adressen *.invalid). Netz und Mail abgeklemmt.
//   V1 Vorschau schreibt nichts · V2 ohne Bankeingang abgelehnt · V3 zu viel abgelehnt · V4 Grund/Datum Pflicht
//   V5 Verrechnung schließt ab: bezahlt genau einmal, Zahltag = letzter Bankeingang · V6 Umsatz zählt nur das Bankgeld
//   V7 zweite Verrechnung auf bezahlte Rechnung abgelehnt · V8 Datenbank-Wand: Art/Bankeingang passen zusammen
// ═════════════════════════════════════════════════════════════════════════
import postgres from "postgres";

const URL = String(process.env.DATABASE_URL || "");
if (!/@127\.0\.0\.1:54329\/fiaon_pruefstand_/.test(URL)) throw new Error("Nur gegen den lokalen Prüfstand 127.0.0.1:54329/fiaon_pruefstand_…!");
process.env.CRONS = "aus";
process.env.WISE_AUS = "1";
process.env.NODE_ENV = "development";
for (const k of ["BREVO_API_KEY", "MAKE_WEBHOOK_URL", "TWILIO_AUTH_TOKEN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "META_CAPI_TOKEN", "AIRWALLEX_API_KEY", "WHATSAPP_TOKEN"]) delete process.env[k];

const sql = postgres(URL, { ssl: "require", max: 2, onnotice: () => {} });
const M = "Q572";
const AG = 99572;

let blockiert = 0;
globalThis.fetch = (async (url: any) => { blockiert++; return new Response(`blockiert: ${String(url).split("?")[0]}`, { status: 599 }); }) as any;
// „Als bezahlt markiert“ zählen — der normale Bezahlt-Weg darf je Rechnung genau einmal laufen.
const bezahltLog: string[] = [];
const logOrig = console.log.bind(console);
console.log = (...a: unknown[]) => { const t = a.map(String).join(" "); if (t.includes("[FIAON-PAYMENT] Als bezahlt markiert:")) bezahltLog.push(t); logOrig(...a); };

let fehler = 0;
const ok = (name: string, bed: boolean, info: unknown = "") => {
  if (!bed) fehler++;
  logOrig(`${bed ? "  ok  " : "  ROT "} ${name}${info !== "" ? `  — ${typeof info === "string" ? info : JSON.stringify(info)}` : ""}`);
};
const tag = (versatz: number) => new Date(Date.now() + versatz * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function bis<T>(frage: () => Promise<T>, fertig: (x: T) => boolean, ms = 12_000): Promise<T> {
  const ende = Date.now() + ms;
  let x = await frage();
  while (!fertig(x) && Date.now() < ende) { await warte(250); x = await frage(); }
  return x;
}

async function aufraeumen() {
  const refs = (await sql`SELECT ref FROM fiaon_applications WHERE ref LIKE ${`FIAON-${M}%`}`).map((r: any) => r.ref);
  await sql`DELETE FROM fiaon_teilzahlungen WHERE ref = ANY(${refs})`.catch(() => {});
  if (refs.length) {
    await sql`DELETE FROM fiaon_provision_vormerkung WHERE ref = ANY(${refs})`.catch(() => {});
    await sql`DELETE FROM fiaon_commissions WHERE ref = ANY(${refs})`.catch(() => {});
    await sql`DELETE FROM fiaon_abo_raten WHERE ref = ANY(${refs})`;
    await sql`DELETE FROM fiaon_contact_log WHERE ref = ANY(${refs})`;
    await sql`DELETE FROM fiaon_global_verlauf WHERE ref = ANY(${refs})`.catch(() => {});
    await sql`DELETE FROM fiaon_global_auftraege WHERE ref = ANY(${refs})`.catch(() => {});
  }
  await sql`DELETE FROM fiaon_bank_txns WHERE txn_id LIKE ${`AWX-${M.toLowerCase()}-%`}`;
  const todos = (await sql`SELECT id FROM fiaon_betreiber_todos WHERE schluessel LIKE ${`%awx-${M.toLowerCase()}-%`} OR schluessel LIKE ${`%FIAON-${M}%`} OR link LIKE ${`%${M}%`}`.catch(() => [])).map((r: any) => Number(r.id));
  if (todos.length) {
    await sql`DELETE FROM fiaon_betreiber_todo_beitraege WHERE todo_id = ANY(${todos})`.catch(() => {});
    await sql`DELETE FROM fiaon_betreiber_todos WHERE id = ANY(${todos})`.catch(() => {});
  }
  const personen = (await sql`SELECT id FROM fiaon_persons WHERE person_ref LIKE ${`PRUEF-${M}-%`}`).map((r: any) => Number(r.id));
  await sql`DELETE FROM fiaon_mail_log WHERE empfaenger LIKE ${`%@${M.toLowerCase()}.invalid`}`.catch(() => {});
  if (personen.length) await sql`DELETE FROM fiaon_mail_log WHERE person_id = ANY(${personen})`.catch(() => {});
  await sql`DELETE FROM fiaon_applications WHERE ref LIKE ${`FIAON-${M}%`}`;
  if (personen.length) {
    await sql`DELETE FROM fiaon_contact_log WHERE person_id = ANY(${personen})`.catch(() => {});
    await sql`DELETE FROM fiaon_persons WHERE id = ANY(${personen})`;
  }
  const ang = (await sql`SELECT id FROM fiaon_global_angebote WHERE angebot_ref LIKE ${`IA-${M}-%`}`.catch(() => [])).map((r: any) => Number(r.id));
  if (ang.length) {
    await sql`DELETE FROM fiaon_global_angebot_teile WHERE angebot_id = ANY(${ang})`;
    await sql`DELETE FROM fiaon_global_angebote WHERE id = ANY(${ang})`;
  }
  await sql`DELETE FROM fiaon_agents WHERE id = ${AG}`;
}

async function kunde(x: string, o: { pr: string; cents: number; pack: string; vorname: string; nachname: string; faellig: string }) {
  const ref = `FIAON-${M}${x}XXX-TEST`;
  const [p] = await sql`
    INSERT INTO fiaon_persons (person_ref, first_name, last_name, primary_email, assigned_agent_id)
    VALUES (${`PRUEF-${M}-${x}`}, ${o.vorname}, ${o.nachname}, ${`kunde-${x.toLowerCase()}@${M.toLowerCase()}.invalid`}, ${AG}) RETURNING id`;
  if (o.pack === "global_individuell") {
    // Ein Individualangebot misst sich am angenommenen Teil (Datenbank-Wand fiaon_katalogpreis_wand) — also erst Angebot und Teil.
    const [g] = await sql`
      INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, auftrag_ref)
      VALUES (${`IA-${M}-${x}`}, 'IA-2026-10-01-KG', ${sql.json({ vorname: o.vorname, nachname: o.nachname, email: `kunde-${x.toLowerCase()}@${M.toLowerCase()}.invalid` })},
              ${sql.json({})}, ${sql.json({ name: "Prüf Bürgin" })}, 'angenommen', ${tag(30)}, ${ref}) RETURNING id`;
    await sql`INSERT INTO fiaon_global_angebot_teile (angebot_id, nr, titel, betrag_cents, faelligkeit, zahlungsziel_tage, bestell_ref)
              VALUES (${g.id}, 1, 'Gründung', ${o.cents}, 'sofort', 0, ${ref})`;
  }
  await sql`
    INSERT INTO fiaon_applications (ref, payment_reference, payment_status, status, type, pack_key, pack_name, amount_due, invoice_number,
                                    email, first_name, last_name, company_name, person_id, assigned_agent_id, created_at, payment_due_date)
    VALUES (${ref}, ${o.pr}, 'pending_payment', 'submitted', 'business', ${o.pack}, ${`FIAON Global – Prüf ${x}, Teil 1: Gründung`}, ${o.cents / 100},
            ${`FIAON-INV-${M}-${x}`}, ${`kunde-${x.toLowerCase()}@${M.toLowerCase()}.invalid`}, ${o.vorname}, ${o.nachname}, ${`Prüf ${x} GmbH`},
            ${p.id}, ${AG}, NOW() - INTERVAL '20 days', (${o.faellig}::date + INTERVAL '1 day' - INTERVAL '1 second') AT TIME ZONE 'Europe/Berlin')`;
  return { ref, personId: Number(p.id) };
}
const eingang = async (x: string, datum: string, cents: number, zweck: string, zahler: string) => {
  const txnId = `AWX-${M.toLowerCase()}-${x}`;
  const [r] = await sql`
    INSERT INTO fiaon_bank_txns (txn_id, booked_at, amount_cents, currency, payer_name, reference_raw, extracted_ref, match_status, applied, note)
    VALUES (${txnId}, ${`${datum}T00:00:00Z`}, ${cents}, 'EUR', ${zahler}, ${zweck}, NULL, 'unmatched', FALSE, 'Prüfstand E-572')
    RETURNING id`;
  return { id: Number(r.id), txnId };
};
const bank = async (id: number) => (await sql`SELECT applied, matched_ref, match_status, note FROM fiaon_bank_txns WHERE id = ${id}`)[0] as any;
const app = async (ref: string) => (await sql`SELECT payment_status, status, paid_at, completed_at FROM fiaon_applications WHERE ref = ${ref}`)[0] as any;

async function main() {
  const T = await import("../server/lib/fiaon-teilzahlung");
  await T.ensureTeilzahlungen();
  await aufraeumen();
  await sql`INSERT INTO fiaon_agents (id, name, email, active, commission_rate_bp) VALUES (${AG}, 'Prüf Betreuer E572', 'betreuer@q572.invalid', TRUE, 2500)`;
  await sql`INSERT INTO fiaon_settings (key, value) VALUES ('provision_automatik', 'aus') ON CONFLICT (key) DO UPDATE SET value = 'aus'`;
  const { UMSATZ_QUELLE_SQL } = await import("../server/lib/fiaon-umsatz-quelle");
  const umsatz = async (ref: string) => (await sql.unsafe(`WITH q AS (${UMSATZ_QUELLE_SQL}) SELECT cents FROM q WHERE ref = $1`, [ref])) as any[];
  const faellig = tag(7);

  logOrig("\nV  Global-Rechnung 6.890 €: 4.790,30 € per Bank, 2.099,70 € Verrechnung (Empfehlungsprämie)");
  const prV = `FIAON-${M}V1`;
  const V = await kunde("V", { pr: prV, cents: 689000, pack: "global_banking", vorname: "Vera", nachname: "Quandtler", faellig });
  const ohne = await T.verrechnungBuchen({ ref: V.ref, cents: 209970, am: tag(-3), grund: "Empfehlungsprämie (Zusage vom 03.11.)", wer: "Prüfstand", schreiben: true });
  ok("V2 ohne echten Bankeingang abgelehnt", !ohne.ok && /Bankeingang/.test(String(ohne.error)), ohne.error);
  const e1 = await eingang("v1", tag(-3), 479030, prV, "VERA QUANDTLER");
  const b1 = await T.teilzahlungBuchen(e1.id, { ziel: prV, wer: "Prüfstand" });
  ok("V Bankeingang 4.790,30 € als Teilzahlung gebucht, Rechnung offen", b1.ok && b1.abschluss === false && (await app(V.ref)).payment_status === "pending_payment", b1.error);
  const g1 = await T.verrechnungBuchen({ ref: V.ref, cents: 209970, am: tag(-3), grund: "kurz", wer: "Prüfstand", schreiben: true });
  ok("V4 Grund Pflicht", !g1.ok && /Grund/.test(String(g1.error)), g1.error);
  const g2 = await T.verrechnungBuchen({ ref: V.ref, cents: 209970, am: tag(2), grund: "Empfehlungsprämie (Zusage vom 03.11.)", wer: "Prüfstand", schreiben: true });
  ok("V4 Datum in der Zukunft abgelehnt", !g2.ok && /Zukunft/.test(String(g2.error)), g2.error);
  const zuviel = await T.verrechnungBuchen({ ref: V.ref, cents: 209971, am: tag(-3), grund: "Empfehlungsprämie (Zusage vom 03.11.)", wer: "Prüfstand", schreiben: true });
  ok("V3 ein Cent zu viel abgelehnt", !zuviel.ok && /Zu viel/.test(String(zuviel.error)), zuviel.error);
  const vor = await T.verrechnungBuchen({ ref: V.ref, cents: 209970, am: tag(-3), grund: "Empfehlungsprämie (Zusage vom 03.11.)", wer: "Prüfstand" });
  ok("V1 Vorschau: schließt ab, bisher 4.790,30 €, nichts geschrieben", vor.ok && vor.vorschau?.schliesstAb === true && vor.vorschau.bisherCents === 479030 && (await T.teilSummeCents(V.ref)) === 479030, vor.vorschau);
  const echt = await T.verrechnungBuchen({ ref: V.ref, cents: 209970, am: tag(-3), grund: "Empfehlungsprämie (Zusage vom 03.11.)", wer: "Prüfstand", schreiben: true });
  ok("V5 Verrechnung gebucht + Abschluss + Bezahlt-Weg ok", echt.ok && echt.abschluss === true && echt.bezahlt?.ok === true, echt.error ?? echt.bezahlt);
  const a = await app(V.ref);
  ok("V5 Rechnung bezahlt, Zahltag = Tag des Bankeingangs", a.payment_status === "paid" && new Date(a.paid_at).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" }) === tag(-3), a);
  ok("V5 Bezahlt-Weg genau einmal", bezahltLog.filter((t) => t.includes(prV)).length === 1, bezahltLog);
  const st = (await T.teilzahlungenLesen([V.ref])).get(V.ref);
  ok("V Stand: 6.890 € beglichen, Art je Zeile, letzter Zahltag = Bankeingang", st?.bezahltCents === 689000 && st.zahlungen.map((z) => z.art).join(",") === "bank,verrechnung" && st.letzteAm === tag(-3), st);
  const u = await umsatz(V.ref);
  ok("V6 Umsatz zählt nur das Bankgeld (4.790,30 €)", u.length === 1 && Number(u[0].cents) === 479030, u);
  const log = await sql`SELECT note FROM fiaon_contact_log WHERE ref = ${V.ref} AND note LIKE 'Verrechnung%'`;
  ok("V Akte: Satz mit Grund und „Zählt nicht als Umsatz“", log.length === 1 && /Empfehlungsprämie/.test(log[0].note) && /nicht als Umsatz/.test(log[0].note), log);
  const nochmal = await T.verrechnungBuchen({ ref: V.ref, cents: 100, am: tag(-1), grund: "Empfehlungsprämie (Zusage vom 03.11.)", wer: "Prüfstand", schreiben: true });
  ok("V7 zweite Verrechnung auf bezahlte Rechnung abgelehnt", !nochmal.ok && nochmal.status === 409, nochmal.error);
  let wand = false;
  try { await sql`INSERT INTO fiaon_teilzahlungen (ref, bank_txn_id, txn_id, betrag_cents, eingang_am, soll_cents, summe_nachher_cents, gebucht_von, art) VALUES (${V.ref}, NULL, ${`x-${M}`}, 1, ${tag(0)}::date, 1, 1, 'x', 'bank')`; } catch { wand = true; }
  ok("V8 Datenbank-Wand: „bank“ ohne Bankeingang verweigert", wand);
  await aufraeumen();
  logOrig(`\n${fehler ? `ROT: ${fehler} Prüfung(en) fehlgeschlagen` : "GRÜN: alle Prüfungen bestanden"}`);
}

main().catch((e) => { fehler++; logOrig("ABBRUCH:", e); }).finally(async () => {
  await warte(500);
  await sql.end({ timeout: 5 }).catch(() => {});
  const { sqlPool } = await import("../server/lib/db-pool").catch(() => ({ sqlPool: null as any }));
  await sqlPool?.end?.({ timeout: 5 }).catch(() => {});
  process.exit(fehler ? 1 : 0);
});
