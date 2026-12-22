// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-623 (22.12.2026) — WHATSAPP: DER 404-SATZ NENNT DEN KNOPF, DEN ES GIBT
//
// Ausfall: Öffnet man aus Akte oder Aufgabe eine Nummer ohne Gespräch, sagte der Server „Ein neues beginnst du
// über das Plus neben der Suche“. Im neuen Raum (Office › WhatsApp) und im Chefbüro heißt der Knopf
// „Neues Gespräch“; das Office überschrieb den Satz deshalb selbst (zweite Quelle).
// Fix: Der Server sagt es richtig, das Office zeigt den Satz des Servers.
//
// Teil 1: Quelltext. Teil 2 (mit BASIS): echte Antwort eines lokalen Prüfservers + Knopf im Raum.
//   BASIS=http://127.0.0.1:5619 PRUEF_PASSWORT=… KONTO=… PLAYWRIGHT_BROWSERS_PATH=… npx tsx scripts/pruef-wa-404-text-e623.ts
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";

let ok = 0, rot = 0;
const pruef = (name: string, b: boolean, hinweis = "") => {
  if (b) { ok++; console.log(`  ok    ${name}`); } else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
};
const SATZ = "Mit dieser Nummer gibt es noch kein WhatsApp-Gespräch. Ein neues beginnst du oben mit „Neues Gespräch“.";

async function main() {
  console.log("\n1) Quelltext");
  const server = readFileSync("server/routes/fiaon-whatsapp-postfach.ts", "utf8");
  const neu = readFileSync("client/src/pages/agent/whatsapp-neu.tsx", "utf8");
  const liste = readFileSync("client/src/components/whatsapp/Gespraechsliste.tsx", "utf8");
  pruef("Server: kein „Plus neben der Suche“ mehr im Satz", !/error: "[^"]*Plus neben der Suche/.test(server));
  pruef("Server: nennt „Neues Gespräch“", server.includes(SATZ));
  pruef("Office-Raum hat den Knopf „Neues Gespräch“", /<span>Neues Gespräch<\/span>/.test(neu));
  pruef("Chefbüro-Raum hat den Knopf „Neues Gespräch beginnen“", /aria-label="Neues Gespräch beginnen"/.test(liste));
  pruef("Office überschreibt den Server-Satz nicht mehr (eine Quelle)", !neu.includes("Ein neues beginnst du oben mit"));

  const BASIS = process.env.BASIS;
  if (!BASIS) { console.log("\n(Teil 2 übersprungen: BASIS nicht gesetzt)"); return fertig(); }
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(BASIS)) { console.error("BASIS nur lokal."); process.exit(3); }
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "de-DE", reducedMotion: "reduce" });
  await ctx.addInitScript(() => { try { localStorage.setItem("fiaon_einfuehrung_gesehen", "ja"); } catch { /* egal */ } });
  const r = await ctx.request.post(`${BASIS}/api/fiaon/agent/login`, { data: { email: String(process.env.KONTO), password: String(process.env.PRUEF_PASSWORT || "") } });
  pruef("Anmeldung", r.ok(), String(r.status()));

  console.log("\n2) Echte Antwort für eine Nummer ohne Gespräch");
  const leer = "+491555000" + String(Date.now()).slice(-4);   // erfundene Nummer, nie angeschrieben
  const a = await ctx.request.get(`${BASIS}/api/fiaon/agent/whatsapp/gespraech/${encodeURIComponent(leer)}`);
  const j = await a.json().catch(() => ({}));
  pruef("404", a.status() === 404, String(a.status()));
  pruef("Satz nennt „Neues Gespräch“", j.error === SATZ, String(j.error));

  console.log("\n3) Im Raum: Direktsprung ?nummer=… zeigt den Satz, und den Knopf gibt es");
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/agent/whatsapp?nummer=${encodeURIComponent(leer)}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(7000);
  const text = await page.locator("body").innerText();
  pruef("Satz steht im Raum", text.includes("Ein neues beginnst du oben mit „Neues Gespräch“"), "nicht gefunden");
  pruef("Knopf „Neues Gespräch“ ist da", (await page.getByRole("button", { name: /Neues Gespräch/ }).count()) > 0);
  await page.screenshot({ path: `${process.env.BILDER || "/tmp"}/e623-whatsapp.png` });
  await browser.close();
  return fertig();
}
function fertig() { console.log(`\n${ok} ok, ${rot} rot`); process.exit(rot ? 1 : 0); }
main().catch((e) => { console.error(e); process.exit(2); });
