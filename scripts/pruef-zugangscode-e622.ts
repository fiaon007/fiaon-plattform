// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-622 (22.12.2026) — ZUGANGSCODE: IN PRODUKTION OHNE VARIABLE GESPERRT
//
// Ausfall: /admin-Tür und Inhaber-Anmeldung nahmen `ADMIN_ACCESS_CODE || "<fester Wert>"`. Das Repo ist
// öffentlich — fehlte die Variable auf einem Server, öffnete ein Code, den jeder lesen kann.
// Soll: Produktion ohne Variable → zu (fail closed). Lokal ohne Variable → Entwicklungs-Code wie bisher.
//       Variable gesetzt (so auf Render) → genau dieser Code, sonst keiner (Verhalten unverändert).
//
//   npx tsx scripts/pruef-zugangscode-e622.ts        (kein Netz, keine Datenbank)
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import express from "express";
import cookieParser from "cookie-parser";

let ok = 0, rot = 0;
const pruef = (name: string, b: boolean, hinweis = "") => {
  if (b) { ok++; console.log(`  ok    ${name}`); } else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
};
const ENTW = "20032017";        // der öffentlich bekannte Entwicklungs-Code
const ECHT = "48151623";        // ein erfundener „Render“-Code für diesen Prüfstand

async function main() {
  for (const k of ["ADMIN_ACCESS_CODE", "NODE_ENV", "RENDER", "RENDER_SERVICE_ID"]) delete process.env[k];
  const { zugangsCode, istProduktion } = await import("../server/lib/fiaon-zugangscode");

  console.log("\n1) Die Regel");
  pruef("lokal ohne Variable → Entwicklungs-Code", zugangsCode({}) === ENTW);
  pruef("lokal mit Variable → die Variable", zugangsCode({ ADMIN_ACCESS_CODE: ` ${ECHT} ` }) === ECHT);
  pruef("Produktion (NODE_ENV) ohne Variable → zu (null)", zugangsCode({ NODE_ENV: "production" }) === null);
  pruef("Produktion (RENDER) ohne Variable → zu (null)", zugangsCode({ RENDER: "true" }) === null);
  pruef("Produktion mit leerer Variable → zu (null)", zugangsCode({ NODE_ENV: "production", ADMIN_ACCESS_CODE: "   " }) === null);
  pruef("Produktion mit Variable → die Variable (wie heute auf Render)", zugangsCode({ NODE_ENV: "production", ADMIN_ACCESS_CODE: ECHT }) === ECHT);
  pruef("istProduktion lokal = nein", istProduktion({}) === false);

  console.log("\n2) Die /admin-Tür über HTTP (Mini-Server wie in server/routes.ts)");
  const zugang = (await import("../server/routes/fiaon-admin-zugang")).default;
  const { adminCodeGate } = await import("../server/routes/fiaon-admin-zugang");
  const app = express(); app.use(express.json()); app.use(cookieParser());
  app.use("/api/fiaon/zugang", zugang); app.use("/api/fiaon", adminCodeGate);
  app.get("/api/fiaon/admin/probe", (_q, r) => r.json({ ok: true }));
  const server = app.listen(0, "127.0.0.1"); await new Promise((r) => server.once("listening", r));
  const basis = `http://127.0.0.1:${(server.address() as any).port}`;
  let ip = 0;   // eigene „IP“ je Versuch, damit die Fehlversuch-Bremse nicht mitspielt
  const oeffnen = (code: string) => fetch(`${basis}/api/fiaon/zugang/oeffnen`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.0.${++ip}` }, body: JSON.stringify({ code }) });
  const keks = (r: Response) => (r.headers.get("set-cookie") || "").split(";")[0];

  // a) lokal ohne Variable
  let r = await oeffnen(ENTW);
  pruef("lokal ohne Variable: Entwicklungs-Code öffnet (200)", r.status === 200, String(r.status));
  const lokalKeks = keks(r);

  // b) Produktion ohne Variable
  process.env.NODE_ENV = "production";
  r = await oeffnen(ENTW);
  pruef("Produktion ohne Variable: öffentlicher Code öffnet NICHT (401)", r.status === 401, String(r.status));
  pruef("… und setzt kein Cookie", !r.headers.get("set-cookie"));
  const p = await fetch(`${basis}/api/fiaon/admin/probe`, { headers: { cookie: lokalKeks } });
  pruef("Produktion ohne Variable: auch ein altes Cookie öffnet nicht (401)", p.status === 401, String(p.status));
  const st = await (await fetch(`${basis}/api/fiaon/zugang/status`, { headers: { cookie: lokalKeks } })).json();
  pruef("Status meldet „gesperrt“", st.entsperrt === false);

  // c) Produktion mit Variable (so wie Render heute)
  process.env.ADMIN_ACCESS_CODE = ECHT;
  r = await oeffnen(ENTW);
  pruef("Produktion mit Variable: öffentlicher Code öffnet nicht (401)", r.status === 401, String(r.status));
  r = await oeffnen(ECHT);
  pruef("Produktion mit Variable: echter Code öffnet (200)", r.status === 200, String(r.status));
  const echtKeks = keks(r);
  pruef("… Cookie ist secure in Produktion", /Secure/i.test(r.headers.get("set-cookie") || ""));
  const p2 = await fetch(`${basis}/api/fiaon/admin/probe`, { headers: { cookie: echtKeks } });
  pruef("… und das Cookie öffnet die Verwaltung (200)", p2.status === 200, String(p2.status));
  server.close();
  delete process.env.ADMIN_ACCESS_CODE; delete process.env.NODE_ENV;

  console.log("\n3) Quelltext: kein fester Ersatzwert mehr in den Türen");
  for (const f of ["server/routes/fiaon-admin-zugang.ts", "server/routes/fiaon-chef-zugang.ts"]) {
    const q = readFileSync(f, "utf8");
    pruef(`${f.split("/").pop()}: kein „ADMIN_ACCESS_CODE || "…"“`, !/ADMIN_ACCESS_CODE \|\| "/.test(q));
    pruef(`${f.split("/").pop()}: Code nur über zugangsCode()`, /zugangsCode\(\)/.test(q));
  }
  const chef = readFileSync("server/routes/fiaon-chef-zugang.ts", "utf8");
  pruef("Inhaber-Anmeldung: ohne Code (null) immer „falsch“", /if \(soll === null \|\| !equalStr\(code, soll\)\)/.test(chef));
  const lib = readFileSync("server/lib/fiaon-zugangscode.ts", "utf8");
  pruef("Entwicklungs-Code nur hinter istProduktion()", /if \(istProduktion\(env\)\) return null;\s*\n\s*return LOKALER_ENTWICKLUNGS_CODE;/.test(lib));

  console.log(`\n${ok} ok, ${rot} rot`);
  process.exit(rot ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
