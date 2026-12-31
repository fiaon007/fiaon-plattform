// Prüfstand E-693 (31.12.2026): Post ans Team kommt an, auch wenn die Adresse als Kundin auf einer Prüfungsseite steht, und ein Lead mit
// offener Prüfungsseite bekommt die Bestätigung zu seinem selbst gebuchten Gespräch. Gegen eine LOKALE Prüfdatenbank, ohne Netz.
//   env -i HOME=$HOME PATH=$PATH TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null \
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e690?sslmode=require' node_modules/.bin/tsx scripts/pruef-e693-team-post.ts
import { readFileSync } from "node:fs";
const URL_ = process.env.DATABASE_URL ?? "";
if (!/@(127\.0\.0\.1|localhost):\d+\/fiaon_pruefstand/.test(URL_)) { console.error("Nur gegen eine lokale fiaon_pruefstand*-Datenbank."); process.exit(3); }
for (const k of ["MAKE_WEBHOOK_URL", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "TWILIO_AUTH_TOKEN", "AIRWALLEX_API_KEY", "GOOGLE_SA_KEY", "META_TOKEN"]) delete process.env[k];
process.env.CRONS = "aus"; process.env.SESSION_SECRET ||= "pruefstand-nur-lokal"; process.env.APP_BASE_URL = "https://fiaon.com"; process.env.BREVO_API_KEY = "pruef-lokal-kein-schluessel";
const BREVO: any[] = [];
const echt = globalThis.fetch;
globalThis.fetch = (async (eingabe: any, init?: any) => {
  const u = String(typeof eingabe === "string" ? eingabe : eingabe?.href ?? eingabe?.url ?? eingabe);
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)) return echt(eingabe, init);
  if (u.startsWith("https://api.brevo.com/")) { BREVO.push(JSON.parse(String(init?.body ?? "{}"))); return new Response(JSON.stringify({ messageId: `<e693-${BREVO.length}@lokal>` }), { status: 201, headers: { "Content-Type": "application/json" } }); }
  throw new Error(`Prüfstand: kein Netz (${u})`);
}) as typeof fetch;

let gut = 0, rot = 0;
const ok = (b: unknown, was: string, mehr?: unknown) => { if (b) { gut++; console.log(`  ok    ${was}`); } else { rot++; console.log(`  ROT   ${was}${mehr === undefined ? "" : `  →  ${JSON.stringify(mehr)}`}`); } };

(async () => {
  const { sqlPool } = await import("../server/lib/db-pool");
  const FP = await import("../server/lib/fiaon-global-firma-post");
  const { sendMakeWebhookMitGrund } = await import("../server/make-webhook");
  const lauf = Date.now().toString(36);
  const adr = (n: string) => `${n}.${lauf}@e693.invalid`;
  const refs: string[] = [];
  const seite = async (email: string, fassung: string, status: string, schalter: string | null = null) => {
    const ref = `E693-${lauf}-${refs.length}`; refs.push(ref);
    await sqlPool`INSERT INTO fiaon_global_angebote (angebot_ref, fassung, kunde, parameter, buergin, status, gueltig_bis, schalter)
      VALUES (${ref}, ${fassung}, ${JSON.stringify({ email, name: "Muster" })}::jsonb, '{}'::jsonb, '{}'::jsonb, ${status}, CURRENT_DATE + 10, ${schalter}::jsonb)`;
  };
  try {
    // ── Rein: was ist Team-Post? ──
    for (const e of ["aufgabe_zugewiesen", "agent_callback_reminder", "agent_payment_reminder", "agent_password_reset", "agent_payout_done", "finanzauswertung_mitarbeiter", "commission_statement_issued", "contract_signed"]) ok(FP.istTeamPost(e), `Team-Post: ${e}`);
    for (const e of ["global_termin", "global_neuigkeiten", "payment_details", "abo_payment_reminder", "global_zahlung_erinnerung", "bewerbung_zusage", ""]) ok(!FP.istTeamPost(e), `keine Team-Post: ${e || "(leer)"}`);

    // ── Mitarbeiterin mit einer Test-Prüfungsseite auf ihren Namen ──
    const team = adr("team"); await seite(team, "IA-KAPITAL-2026-10-27-C", "abgelaufen");
    ok(await FP.firmaKundinAdresse(team), "Ausgangslage: Die Wand hält die Adresse für eine Kundin");
    const auf = await sendMakeWebhookMitGrund("aufgabe_zugewiesen" as any, { email: team, vorname: "Muster", titel: "Prüfaufgabe", aufgabe_titel: "Prüfaufgabe", aufgabe_url: "https://fiaon.com/agent/aufgaben" } as any);
    ok(!/E-301/.test(String(auf.grund ?? "")), "Aufgaben-Mail an die Mitarbeiterin: nicht mehr an der Wand", auf);
    ok(BREVO.some((b) => b.to?.[0]?.email === team), "… und sie geht wirklich hinaus");
    const rr = await sendMakeWebhookMitGrund("agent_callback_reminder" as any, { email: team, vorname: "Muster" } as any);
    ok(!/E-301/.test(String(rr.grund ?? "")), "Rückruf-Erinnerung an die Mitarbeiterin: nicht mehr an der Wand", rr.grund);
    const kp = await sendMakeWebhookMitGrund("abo_payment_reminder" as any, { email: team, vorname: "Muster" } as any);
    ok(!kp.ok && /E-301/.test(String(kp.grund)), "Gegenprobe: Kundenpost an dieselbe Adresse bleibt gesperrt", kp.grund);

    // ── Lead mit offener Prüfungsseite, der selbst ein Gespräch bucht ──
    const lead = adr("lead"); await seite(lead, "IA-KAPITAL-2026-10-27-C", "offen");
    ok(await FP.nurPruefungsLead(lead.toUpperCase()), "Nur eine offene Prüfungsseite: Lead");
    const termin = { email: lead, vorname: "Muster", nachname: "Muster", termin_datum: "Montag, 04.01.2027", termin_uhrzeit: "10:00" } as any;
    for (const e of ["global_termin", "global_termin_erinnerung", "global_termin_kurz", "global_termin_absage"]) {
      const m = await sendMakeWebhookMitGrund(e as any, termin);
      ok(!/E-301/.test(String(m.grund ?? "")), `${e} an den Lead: nicht mehr an der Wand`, m.grund);
    }
    const nk = await sendMakeWebhookMitGrund("global_neuigkeiten" as any, termin);
    ok(!nk.ok && /E-301/.test(String(nk.grund)), "Gegenprobe: Neuigkeiten an den Lead bleiben gesperrt", nk.grund);

    // ── Kundin: eingereicht, angenommen, Firmenangebot, geprüft und zurückgezogen, ohne Seite ──
    for (const [n, f, s, sch] of [["ein", "IA-KAPITAL-2026-10-27-C", "eingereicht", null], ["an", "IA-KAPITAL-2026-10-27-C", "angenommen", null], ["firma", "IA-FIRMA-2026-10-07", "offen", null], ["zu", "IA-KAPITAL-2026-10-27-C", "zurueckgezogen", '{"pruefung":true}']] as const) {
      const a = adr(n); await seite(a, "IA-KAPITAL-2026-10-27-C", "offen"); await seite(a, f, s, sch);
      ok(!(await FP.nurPruefungsLead(a)), `${n}: kein bloßer Lead mehr`);
      const m = await sendMakeWebhookMitGrund("global_termin" as any, { ...termin, email: a });
      ok(!m.ok && /E-301/.test(String(m.grund)), `${n}: Terminpost weiter nur von Hand`, m.grund);
    }
    ok(!(await FP.nurPruefungsLead(adr("fremd"))) && !(await FP.nurPruefungsLead("")), "Ohne Prüfungsseite oder ohne Adresse: kein Lead");

    // ── Quelltext: die Wand steht noch, und beide Ausnahmen stehen davor ──
    const mw = readFileSync("server/make-webhook.ts", "utf8");
    ok(/!payload\.test && !opts\.manuell/.test(mw) && /istTeamPost\(eventType\)/.test(mw) && /GESPRAECH_POST\.has\(eventType\)/.test(mw), "Mail-Tür: Wand und beide Ausnahmen im Quelltext");
  } finally {
    for (const r of refs) await sqlPool`DELETE FROM fiaon_global_angebote WHERE angebot_ref = ${r}`;
    await sqlPool`DELETE FROM fiaon_mail_log WHERE empfaenger LIKE ${`%.${lauf}@e693.invalid`}`.catch(() => {});
  }
  console.log(`E-693 Team-Post: ${gut} grün, ${rot} rot`);
  process.exit(rot ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
