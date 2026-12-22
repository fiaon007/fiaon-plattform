// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-624 (22.12.2026) — SCHULUNG: „TEAM IN DER ACADEMY“ AUS DER OFFICE-QUELLE
//
// Ausfall: Die Kachel „Team in der Academy“ (Office › Academy › Schulung) zeigte „–“. Die Seite fragte
// /admin/academy/stand — eine Verwaltungs-Route, die mit Office-Anmeldung 403 liefert. Und sie zählte die
// alten Reisen, nicht die 10 Kapitel der Ausbildung, in denen das Team heute lernt.
// Fix: /agent/academy/uebersicht (Office, nur Vertriebsleitung/Admin — dieselben Rechte), + Feld `angefangen`.
//
// Teil 1 (immer): Quelltext. Teil 2 (mit BASIS): lokaler Prüfserver + Browser + lokale Datenbank.
//   BASIS=http://127.0.0.1:5619 DATABASE_URL=postgresql://…@127.0.0.1:…/… PRUEF_PASSWORT=… KONTO_LEITUNG=… KONTO_AGENT=… \
//     PLAYWRIGHT_BROWSERS_PATH=… npx tsx scripts/pruef-schulung-teamstand-e624.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";

let ok = 0, rot = 0;
const pruef = (name: string, b: boolean, hinweis = "") => {
  if (b) { ok++; console.log(`  ok    ${name}`); } else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
};

async function main() {
  console.log("\n1) Quelltext");
  const seite = readFileSync("client/src/pages/agent/schulung.tsx", "utf8");
  const server = readFileSync("server/routes/fiaon-office-academy.ts", "utf8");
  pruef("Seite fragt nicht mehr /admin/academy/stand", !/\/api\/fiaon\/admin\/academy\/stand/.test(seite));
  pruef("Seite fragt /agent/academy/uebersicht", /\/api\/fiaon\/agent\/academy\/uebersicht/.test(seite));
  pruef("Übersicht liefert „angefangen“", /angefangen: meine\.length > 0/.test(server));
  pruef("Rechte der Übersicht unverändert (vertriebsleiter, admin)", /\["vertriebsleiter", "admin"\]\.includes\(rolle\)/.test(server));

  const BASIS = process.env.BASIS;
  if (!BASIS) { console.log("\n(Teil 2 übersprungen: BASIS nicht gesetzt)"); return fertig(); }
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(BASIS) || !/@(127\.0\.0\.1|localhost)[:/]/.test(String(process.env.DATABASE_URL))) {
    console.error("Nur lokal."); process.exit(3);
  }
  const postgres = (await import("postgres")).default;
  const db = postgres(String(process.env.DATABASE_URL), { max: 1, onnotice: () => {} });
  const [n] = await db`SELECT count(*)::int AS team FROM fiaon_agents WHERE active AND COALESCE(is_test_account, FALSE) = FALSE`;
  const [m] = await db`SELECT count(DISTINCT a.id)::int AS dabei FROM fiaon_agents a JOIN fiaon_academy_lehrgang l ON l.agent_id = a.id
    WHERE a.active AND COALESCE(a.is_test_account, FALSE) = FALSE`.catch(() => [{ dabei: 0 }]);
  await db.end();

  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const PW = String(process.env.PRUEF_PASSWORT || "");
  const anmelden = async (konto: string) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "de-DE", reducedMotion: "reduce" });
    await ctx.addInitScript(() => { try { localStorage.setItem("fiaon_einfuehrung_gesehen", "ja"); } catch { /* egal */ } });
    const r = await ctx.request.post(`${BASIS}/api/fiaon/agent/login`, { data: { email: konto, password: PW } });
    pruef(`Anmeldung ${konto.split("@")[0]}`, r.ok(), String(r.status()));
    return ctx;
  };

  console.log("\n2) Vertriebsleitung: die Quellen");
  const ctx = await anmelden(String(process.env.KONTO_LEITUNG));
  const alt = await ctx.request.get(`${BASIS}/api/fiaon/admin/academy/stand`);
  pruef("Ursache belegt: alte Quelle mit Office-Anmeldung = 403", alt.status() === 403, String(alt.status()));
  const neu = await ctx.request.get(`${BASIS}/api/fiaon/agent/academy/uebersicht`);
  const j = await neu.json().catch(() => ({}));
  pruef("neue Quelle = 200", neu.status() === 200, String(neu.status()));
  pruef(`gleiche Menschen wie die alte Quelle (aktive, ohne Testkonten: ${n.team})`, Array.isArray(j.mitarbeiter) && j.mitarbeiter.length === n.team, String(j.mitarbeiter?.length));
  const dabei = (j.mitarbeiter ?? []).filter((x: any) => x.angefangen).length;
  pruef(`„angefangen“ = hat die Ausbildung geöffnet (Datenbank: ${m.dabei})`, dabei === m.dabei, String(dabei));

  console.log("\n3) Vertriebsleitung: die Seite");
  const page = await ctx.newPage();
  const fehler: string[] = [];
  page.on("response", (r: any) => { if (r.status() >= 400 && r.url().includes("/api/")) fehler.push(`${r.status()} ${r.url().replace(BASIS, "")}`); });
  await page.goto(`${BASIS}/agent/schulung`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(7000);
  const kachel = page.locator(".on-kennzahl", { hasText: "Team in der Academy" });
  const zahl = (await kachel.locator("b").innerText().catch(() => "")).trim();
  const klein = (await kachel.locator("small").innerText().catch(() => "")).trim();
  pruef("Kachel zeigt eine Zahl, nicht „–“", zahl !== "" && zahl !== "–" && /\d/.test(zahl), JSON.stringify(zahl));
  pruef(`Kachel: „${dabei}“ von ${n.team}`, zahl.replace(/\D/g, "") === String(dabei) && klein.includes(`von ${n.team}`), `${zahl} / ${klein}`);
  pruef("keine 403 auf der Seite", !fehler.some((f) => f.startsWith("403")), fehler.join(", "));
  await page.screenshot({ path: `${process.env.BILDER || "/tmp"}/e624-schulung.png`, fullPage: false });
  await ctx.close();

  console.log("\n4) Normaler Mitarbeiter: Rechte unverändert");
  const ctx2 = await anmelden(String(process.env.KONTO_AGENT));
  const v = await ctx2.request.get(`${BASIS}/api/fiaon/agent/academy/uebersicht`);
  pruef("Übersicht für Mitarbeiter weiter 403", v.status() === 403, String(v.status()));
  await ctx2.close();
  await browser.close();
  return fertig();
}
function fertig() { console.log(`\n${ok} ok, ${rot} rot`); process.exit(rot ? 1 : 0); }
main().catch((e) => { console.error(e); process.exit(2); });
