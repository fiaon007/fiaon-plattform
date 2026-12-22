// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-621 (22.12.2026) — OFFICE-SCHRANKE: ZÄHLER ERST NACH DEM ONBOARDING,
// FEHLER HEISST SCHRANKE (client/src/pages/agent/shared.tsx)
//
// Ausfall 1: Die Zähler der Office-Hülle (Anliegen, Space, Feedback, Kunden, Rolle, Aufgaben) starteten schon
//   hinter der Pflicht-Schranke → 403 vom Server + Konsolenfehler bei jedem neuen Mitarbeiter.
// Ausfall 2: Schlug /agent/onboarding fehl, setzte die Hülle „fertig“ → das Office ging auf statt der Schranke.
//
// Teil 1 (immer): Quelltext. Teil 2 (mit BASIS): echter Browser gegen einen LOKALEN Prüfserver.
//   npx tsx scripts/pruef-office-schranke-e621.ts
//   BASIS=http://127.0.0.1:5619 PRUEF_PASSWORT=… KONTO_NEU=… KONTO_FERTIG=… \
//     PLAYWRIGHT_BROWSERS_PATH=… npx tsx scripts/pruef-office-schranke-e621.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";

let ok = 0, rot = 0;
const pruef = (name: string, b: boolean, hinweis = "") => {
  if (b) { ok++; console.log(`  ok    ${name}`); } else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
};
const ZAEHLER = ["/agent/tickets/zaehler", "/agent/space/ungelesen", "/agent/feedback/state", "/agent/crm/dashboard", "/agent/start", "/agent/vermerke/zahlen"];

async function main() {
  console.log("\n1) Quelltext der Hülle");
  const q = readFileSync("client/src/pages/agent/shared.tsx", "utf8");
  for (const weg of ZAEHLER) {
    const i = q.indexOf(`api("${weg}")`);
    const davor = i > 0 ? q.slice(Math.max(0, q.lastIndexOf("useEffect(", i)), i) : "";
    pruef(`${weg}: startet erst im Office (imOffice)`, i > 0 && /if \(!agent \|\| !imOffice\) return;/.test(davor), i > 0 ? "Bedingung fehlt" : "Aufruf nicht gefunden");
  }
  pruef("imOffice = angemeldet UND Onboarding bestätigt fertig", /const imOffice = !!agent && onboardingComplete === true;/.test(q));
  pruef("kein „Fehler = fertig“ mehr (.catch(() => setOnboardingComplete(true)))", !/\.catch\(\(\) => setOnboardingComplete\(true\)\)/.test(q));
  pruef("kein „r.ok ? … : true“ mehr", !/r\.ok \? !!r\.json\.status\?\.complete : true/.test(q));
  pruef("Fehler-Schranke mit „Nochmal laden“", /Nochmal laden/.test(q) && /<ZugangNichtGeprueft/.test(q));

  const BASIS = process.env.BASIS;
  if (!BASIS) { console.log("\n(Teil 2 übersprungen: BASIS nicht gesetzt)"); return fertig(); }
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(BASIS)) { console.error("BASIS nur lokal."); process.exit(3); }
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const PW = String(process.env.PRUEF_PASSWORT || "");

  async function sitzung(konto: string, vorher?: (p: any) => Promise<void>) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "de-DE", timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    await ctx.addInitScript(() => { try { localStorage.setItem("fiaon_einfuehrung_gesehen", "ja"); } catch { /* egal */ } });
    const page = await ctx.newPage();
    const antworten: string[] = [], konsole: string[] = [];
    page.on("response", (r: any) => { const u = r.url().replace(BASIS!, ""); if (u.startsWith("/api/")) antworten.push(`${r.status()} ${u.split("?")[0]}`); });
    page.on("console", (m: any) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
    const r = await ctx.request.post(`${BASIS}/api/fiaon/agent/login`, { data: { email: konto, password: PW } });
    pruef(`Anmeldung ${konto.split("@")[0]}`, r.ok(), String(r.status()));
    if (vorher) await vorher(page);
    await page.goto(`${BASIS}/agent/start`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(6000);
    return { ctx, page, antworten, konsole };
  }
  const zaehlerAufrufe = (a: string[]) => a.filter((z) => ZAEHLER.some((w) => z.endsWith(`/api/fiaon${w}`)));

  console.log("\n2) Neuer Mitarbeiter (Onboarding offen): Schranke, keine Zähler, keine 403");
  {
    const s = await sitzung(String(process.env.KONTO_NEU));
    const z = zaehlerAufrufe(s.antworten);
    pruef("keine Zähler-Anfrage hinter der Schranke", z.length === 0, z.join(", "));
    pruef("keine 403 im Netz", !s.antworten.some((a) => a.startsWith("403")), s.antworten.filter((a) => a.startsWith("403")).join(", "));
    pruef("keine Konsolenfehler mit 403", !s.konsole.some((k) => /403/.test(k)), s.konsole.join(" | "));
    pruef("die Office-Leiste ist NICHT da", (await s.page.locator("aside.fi-leiste, nav.fi-leiste, [data-fiaon='office-leiste']").count()) === 0);
    await s.page.screenshot({ path: `${process.env.BILDER || "/tmp"}/e621-neu-schranke.png` });
    await s.ctx.close();
  }

  console.log("\n3) Onboarding-Abfrage scheitert (500): Schranke mit „Nochmal laden“, nie das Office");
  {
    let kaputt = true;
    const s = await sitzung(String(process.env.KONTO_FERTIG), async (p) => {
      await p.route("**/api/fiaon/agent/onboarding", (route: any) => kaputt ? route.fulfill({ status: 500, contentType: "application/json", body: '{"ok":false}' }) : route.continue());
    });
    const knopf = s.page.getByRole("button", { name: "Nochmal laden" });
    pruef("Fehler-Schranke steht da", await knopf.isVisible().catch(() => false));
    pruef("keine Zähler-Anfrage, solange ungeprüft", zaehlerAufrufe(s.antworten).length === 0, zaehlerAufrufe(s.antworten).join(", "));
    await s.page.screenshot({ path: `${process.env.BILDER || "/tmp"}/e621-fehler-schranke.png` });
    kaputt = false;
    await knopf.click();
    await s.page.waitForTimeout(6000);
    pruef("nach „Nochmal laden“: Schranke weg", !(await knopf.isVisible().catch(() => false)));
    pruef("nach „Nochmal laden“: Zähler laufen (fertiges Konto)", zaehlerAufrufe(s.antworten).some((a) => a.startsWith("200")), zaehlerAufrufe(s.antworten).join(", "));
    await s.page.screenshot({ path: `${process.env.BILDER || "/tmp"}/e621-nach-nochmal.png` });
    await s.ctx.close();
  }

  console.log("\n4) Fertiges Konto ohne Störung: Zähler laufen wie vorher");
  {
    const s = await sitzung(String(process.env.KONTO_FERTIG));
    const z = zaehlerAufrufe(s.antworten);
    pruef("Zähler-Anfragen kommen (mind. 4 Wege)", new Set(z.map((a) => a.split(" ")[1])).size >= 4, z.join(", "));
    pruef("keine 403", !z.some((a) => a.startsWith("403")), z.join(", "));
    await s.ctx.close();
  }
  await browser.close();
  return fertig();
}
function fertig() { console.log(`\n${ok} ok, ${rot} rot`); process.exit(rot ? 1 : 0); }
main().catch((e) => { console.error(e); process.exit(2); });
