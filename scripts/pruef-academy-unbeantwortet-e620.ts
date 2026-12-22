// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-620 (22.12.2026) — ACADEMY-PRÜFUNG: UNBEANTWORTET BLEIBT UNBEANTWORTET
//
// Ausfall: Läuft die Zeit einer Prüfungsfrage ab, schickt das Office `antwort: null`.
// Der Server machte mit Number(null) daraus 0 = „Antwort 1 gewählt“ — war die zufällig
// richtig, gab es einen Punkt für eine Frage, die niemand beantwortet hat.
//
//   env -i PATH="$PATH" HOME="$HOME" \
//     DATABASE_URL='postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_serverfunde?sslmode=require' \
//     node_modules/.bin/tsx scripts/pruef-academy-unbeantwortet-e620.ts
// ═══════════════════════════════════════════════════════════════════════════
const url = String(process.env.DATABASE_URL || "");
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) { console.error("Nur gegen eine lokale Datenbank (127.0.0.1)."); process.exit(3); }
process.env.CRONS = "aus";
import { readFileSync } from "node:fs";

let ok = 0, rot = 0;
const pruef = (name: string, b: boolean, hinweis = "") => {
  if (b) { ok++; console.log(`  ok    ${name}`); } else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
};

async function main() {
  const { pruefungsAntwortLesen } = await import("../server/routes/fiaon-office-academy");
  const { PRUEFUNGS_POOL } = await import("../server/lib/fiaon-academy-pruefung");

  console.log("\n1) Was als Antwort zählt");
  for (const [roh, soll] of [[null, null], [undefined, null], ["", null], ["  ", null], [false, null], [true, null],
    ["abc", null], [-1, null], [1.5, null], [NaN, null], [0, 0], [1, 1], [3, 3], ["2", 2]] as [unknown, number | null][]) {
    pruef(`${JSON.stringify(roh) ?? "undefined"} → ${soll}`, pruefungsAntwortLesen(roh) === soll, String(pruefungsAntwortLesen(roh)));
  }

  console.log("\n2) Bewertung wie in /pruefung/abschluss: eine abgelaufene Frage ist nie richtig");
  // Eine Frage so gemischt, dass die RICHTIGE Antwort an Stelle 1 (Index 0) steht — der schlimmste Fall.
  const q = PRUEFUNGS_POOL[0];
  const reihenfolge = [q.richtig, ...q.antworten.map((_, i) => i).filter((i) => i !== q.richtig)];
  const speichern = (roh: unknown) => {          // dieselbe Regel wie die Route
    const a = pruefungsAntwortLesen(roh);
    return a == null || a >= reihenfolge.length ? null : a;
  };
  const richtig = (a: number | null) => a != null && reihenfolge[a] === q.richtig;
  pruef("Zeit abgelaufen (null) → kein Punkt", richtig(speichern(null)) === false);
  pruef("Zeit abgelaufen (null) → als unbeantwortet gespeichert", speichern(null) === null);
  pruef("echte Wahl von Antwort 1 → Punkt", richtig(speichern(0)) === true);
  pruef("Index außerhalb der Antworten → unbeantwortet", speichern(reihenfolge.length) === null);
  pruef("Rotprobe: alte Regel Number(null) hätte gepunktet", richtig(Number.isInteger(Number(null)) ? Number(null) : null) === true);

  console.log("\n3) Quelltext der Route");
  const src = readFileSync("server/routes/fiaon-office-academy.ts", "utf8");
  pruef("kein Number(req.body?.antwort) mehr", !/Number\(req\.body\?\.antwort\)/.test(src));
  pruef("Route liest über pruefungsAntwortLesen", /antwort = pruefungsAntwortLesen\(req\.body\?\.antwort\)/.test(src));
  pruef("Bereich wird geprüft (antwort >= f.reihenfolge.length)", /antwort >= f\.reihenfolge\.length/.test(src));
  pruef("jsonb-Falle: keine JSON.stringify(…)::jsonb mehr bei Fragen/Antworten",
    !/JSON\.stringify\(sitzung\)\}::jsonb/.test(src) && !/JSON\.stringify\(antworten\)\}::jsonb/.test(src));
  pruef("jsonb-Falle: Fragen/Antworten werden tolerant gelesen", !/s\.fragen as SitzungsFrage\[\]/.test(src));

  console.log("\n4) Echte Route (lokale Datenbank): Zeit abgelaufen bei Frage 1, Antwort 1 bei Frage 2");
  const express = (await import("express")).default;
  const cookieParser = (await import("cookie-parser")).default;
  const { sqlPool } = await import("../server/lib/db-pool");
  const { signAgentToken, AGENT_COOKIE_NAME } = await import("../server/routes/fiaon-agent");
  const router = (await import("../server/routes/fiaon-office-academy")).default;
  const app = express(); app.use(cookieParser()); app.use(express.json()); app.use("/api/fiaon", router);
  const server = app.listen(0, "127.0.0.1"); await new Promise((r) => server.once("listening", r));
  const basis = `http://127.0.0.1:${(server.address() as any).port}/api/fiaon`;
  const [a] = (await sqlPool`INSERT INTO fiaon_agents (name, email, active, is_test_account, rolle)
    VALUES ('Prüfkonto E-620', ${`pruef-e620-${Date.now()}@fiaon.invalid`}, TRUE, TRUE, 'agent') RETURNING id, COALESCE(session_epoch, 0) AS epoch`) as any[];
  const id = Number(a.id);
  try {
    const hdr = { "Content-Type": "application/json", cookie: `${AGENT_COOKIE_NAME}=${signAgentToken(id, Number(a.epoch))}` };
    // Zwei Fragen, beide so gemischt, dass die RICHTIGE Antwort an Stelle 1 steht. Bewusst im ALTEN Format
    // gespeichert (JSON-Text in jsonb, wie die zwei hängenden Versuche in Produktion) — der Leser muss es verstehen.
    const [f1, f2] = PRUEFUNGS_POOL.slice(0, 2).map((q) => ({ id: q.id, reihenfolge: [q.richtig, ...q.antworten.map((_, i) => i).filter((i) => i !== q.richtig)] }));
    await (await fetch(`${basis}/agent/academy/pruefung/start`, { method: "POST", headers: hdr, body: "{}" })).text(); // legt die Tabellen an (403 ohne Kapitel, egal)
    const [s] = (await sqlPool`INSERT INTO fiaon_academy_pruefungen (agent_id, fragen, gestellt_am)
      VALUES (${id}, ${JSON.stringify([f1, f2])}::jsonb, NOW()) RETURNING id`) as any[];
    const r1 = await fetch(`${basis}/agent/academy/pruefung/antwort`, { method: "POST", headers: hdr, body: JSON.stringify({ sitzung: Number(s.id), frageId: f1.id, antwort: null }) });
    const r2 = await fetch(`${basis}/agent/academy/pruefung/antwort`, { method: "POST", headers: hdr, body: JSON.stringify({ sitzung: Number(s.id), frageId: f2.id, antwort: 0 }) });
    pruef("beide Antworten angenommen (200)", r1.status === 200 && r2.status === 200, `${r1.status}/${r2.status}`);
    const [z] = (await sqlPool`SELECT antworten FROM fiaon_academy_pruefungen WHERE id = ${s.id}`) as any[];
    pruef("Frage 1 gespeichert als unbeantwortet (a = null)", z.antworten?.[f1.id]?.a === null, JSON.stringify(z.antworten?.[f1.id]));
    pruef("Frage 2 gespeichert als Antwort 1 (a = 0)", z.antworten?.[f2.id]?.a === 0, JSON.stringify(z.antworten?.[f2.id]));
    const ab = await (await fetch(`${basis}/agent/academy/pruefung/abschluss`, { method: "POST", headers: hdr, body: JSON.stringify({ sitzung: Number(s.id) }) })).json();
    pruef("Abschluss: 1 von 2 Punkten (nicht 2)", ab?.punkte === 1 && ab?.gesamt === 2, JSON.stringify({ punkte: ab?.punkte, gesamt: ab?.gesamt }));
    const [t] = (await sqlPool`SELECT jsonb_typeof(antworten) AS t FROM fiaon_academy_pruefungen WHERE id = ${s.id}`) as any[];
    pruef("Antworten neu als echtes Objekt gespeichert (nicht als Text)", t?.t === "object", t?.t);
  } finally {
    await sqlPool`DELETE FROM fiaon_academy_pruefungen WHERE agent_id = ${id}`.catch(() => {});
    await sqlPool`DELETE FROM fiaon_academy_zertifikate WHERE agent_id = ${id}`.catch(() => {});
    await sqlPool`DELETE FROM fiaon_agents WHERE id = ${id}`.catch(() => {});
    server.close();
  }

  console.log(`\n${ok} ok, ${rot} rot`);
  process.exit(rot ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
