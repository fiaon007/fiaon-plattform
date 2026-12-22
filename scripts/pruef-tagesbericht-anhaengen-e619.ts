// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-619 (22.12.2026) — TAGESBERICHT: NACHTRÄGE UND ZUSAGEN ANHÄNGEN
//
// Ausfall: Beim zweiten Speichern schickt das Office nur die NEUEN Zeilen; der Server
// ersetzte damit die Listen `nachgetragen` und `zusagen` → die Leitung sah 0 Nachträge.
// Soll: anhängen, gleiche Zeile nur einmal, Reihenfolge des ersten Eintrags.
//
// Nur gegen eine LOKALE Datenbank (127.0.0.1), alles in einem Testkonto, am Ende gelöscht.
//   env -i PATH="$PATH" HOME="$HOME" \
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_serverfunde?sslmode=require' \
//     node_modules/.bin/tsx scripts/pruef-tagesbericht-anhaengen-e619.ts
// ═══════════════════════════════════════════════════════════════════════════
const url = String(process.env.DATABASE_URL || "");
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) { console.error("Nur gegen eine lokale Datenbank (127.0.0.1)."); process.exit(3); }
for (const k of ["BREVO_API_KEY", "WHATSAPP_TOKEN", "TWILIO_AUTH_TOKEN", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"]) {
  if (process.env[k]) { console.error(`${k} ist gesetzt — Abbruch.`); process.exit(3); }
}
process.env.CRONS = "aus";
globalThis.fetch = (async (u: any) => { throw new Error(`Prüfstand: kein Netz (${String(u)})`); }) as typeof fetch;

import { readFileSync } from "node:fs";

let ok = 0, rot = 0;
const pruef = (name: string, b: boolean, hinweis = "") => {
  if (b) { ok++; console.log(`  ok    ${name}`); } else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
};

async function main() {
  const { sqlPool } = await import("../server/lib/db-pool");
  const { berichtAbgeben, berichtFuer } = await import("../server/lib/fiaon-tagesbericht");

  // Testkonto anlegen (lokal)
  const mail = `pruef-e619-${Date.now()}@fiaon.invalid`;
  const [a] = (await sqlPool`
    INSERT INTO fiaon_agents (name, email, active, is_test_account, rolle)
    VALUES ('Prüfkonto E-619', ${mail}, TRUE, TRUE, 'agent') RETURNING id`) as any[];
  const agent = { id: Number(a.id), name: "Prüfkonto E-619" };
  const tag = "2026-12-21";
  try {
    // Personen, die es nicht gibt: Die Buchung scheitert still (gefangen), die Listen werden trotzdem gespeichert.
    const g1 = { personId: 990001, ergebnis: "erreicht_interesse" };
    const g2 = { personId: 990002, ergebnis: "erreicht_kein_interesse" };
    const z1 = { personId: 990003, datum: "2026-12-28" };
    const z2 = { personId: 990004, datum: "2026-12-30" };

    console.log("\n1) Erstes Speichern: ein Gespräch, eine Zusage");
    await berichtAbgeben(agent, tag, { anrufeSelbst: 3, nachgetragen: [g1], zusagen: [z1], gut: "erst" });
    let b = await berichtFuer(agent.id, tag);
    pruef("nach 1×: 1 Nachtrag", b?.nachgetragen?.length === 1, JSON.stringify(b?.nachgetragen));
    pruef("nach 1×: 1 Zusage", b?.zusagen?.length === 1, JSON.stringify(b?.zusagen));

    console.log("\n2) Zweites Speichern: nur die NEUEN Zeilen (so schickt es das Office)");
    await berichtAbgeben(agent, tag, { anrufeSelbst: 5, nachgetragen: [g2], zusagen: [z2], gut: "zweit" });
    b = await berichtFuer(agent.id, tag);
    pruef("nach 2×: 2 Nachträge (angehängt, nicht ersetzt)", b?.nachgetragen?.length === 2, JSON.stringify(b?.nachgetragen));
    pruef("nach 2×: 2 Zusagen (angehängt, nicht ersetzt)", b?.zusagen?.length === 2, JSON.stringify(b?.zusagen));
    pruef("Reihenfolge bleibt: erst g1, dann g2",
      b?.nachgetragen?.[0]?.personId === g1.personId && b?.nachgetragen?.[1]?.personId === g2.personId);
    pruef("Freitext folgt weiter dem letzten Speichern", b?.gut === "zweit" && Number(b?.anrufe_selbst) === 5);

    console.log("\n3) Drittes Speichern mit einer Doppel-Zeile");
    await berichtAbgeben(agent, tag, { anrufeSelbst: 5, nachgetragen: [g1, { ...g2 }], zusagen: [z1], gut: "dritt" });
    b = await berichtFuer(agent.id, tag);
    pruef("ohne Doppel: weiter 2 Nachträge", b?.nachgetragen?.length === 2, JSON.stringify(b?.nachgetragen));
    pruef("ohne Doppel: weiter 2 Zusagen", b?.zusagen?.length === 2, JSON.stringify(b?.zusagen));

    console.log("\n4) Leeres Speichern (nur Text geändert) löscht nichts");
    await berichtAbgeben(agent, tag, { anrufeSelbst: 5, nachgetragen: [], zusagen: [], gut: "viert" });
    b = await berichtFuer(agent.id, tag);
    pruef("nach leerem Speichern: 2 Nachträge, 2 Zusagen", b?.nachgetragen?.length === 2 && b?.zusagen?.length === 2);

    console.log("\n5) Gleiche Person, anderes Ergebnis = eigene Zeile (kein Doppel)");
    await berichtAbgeben(agent, tag, { anrufeSelbst: 5, nachgetragen: [{ personId: g1.personId, ergebnis: "rueckruf_termin" }], zusagen: [], gut: null });
    b = await berichtFuer(agent.id, tag);
    pruef("3 Nachträge", b?.nachgetragen?.length === 3, JSON.stringify(b?.nachgetragen));
  } finally {
    await sqlPool`DELETE FROM fiaon_tagesbericht WHERE agent_id = ${agent.id}`.catch(() => {});
    await sqlPool`DELETE FROM fiaon_contact_log WHERE agent_id = ${agent.id}`.catch(() => {});
    await sqlPool`DELETE FROM fiaon_agent_feedback WHERE agent_id = ${agent.id}`.catch(() => {});
    await sqlPool`DELETE FROM fiaon_agents WHERE id = ${agent.id}`.catch(() => {});
  }

  console.log("\n6) Quelltext: kein „= EXCLUDED.nachgetragen“ mehr");
  const q = readFileSync("server/lib/fiaon-tagesbericht.ts", "utf8");
  pruef("Liste wird nicht mehr ersetzt", !/nachgetragen\s*=\s*EXCLUDED\.nachgetragen/.test(q) && !/zusagen\s*=\s*EXCLUDED\.zusagen/.test(q));

  console.log(`\n${ok} ok, ${rot} rot`);
  await sqlPool.end?.({ timeout: 2 }).catch?.(() => {});
  process.exit(rot ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
