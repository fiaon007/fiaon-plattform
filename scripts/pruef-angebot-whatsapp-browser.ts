// ═══════════════════════════════════════════════════════════════════════════
// BROWSER-PRÜFSTAND — „Per WhatsApp“ an der Karte des Mandanten (E-615). NUR lokal: BASIS und DATABASE_URL auf localhost/127.0.0.1.
//   PLAYWRIGHT_BROWSERS_PATH=… BASIS=http://localhost:5319 PRUEF_CODE=<lokaler Code> DATABASE_URL=postgresql://…@127.0.0.1:54329/<kopie> \
//     node_modules/.bin/tsx scripts/pruef-angebot-whatsapp-browser.ts [fotoordner]
// WhatsApp selbst wird nie geöffnet: Jede Anfrage an wa.me fängt der Prüfstand ab und liest nur Nummer und Text.
// ═══════════════════════════════════════════════════════════════════════════
import { chromium } from "playwright";
import postgres from "postgres";
const BASIS = String(process.env.BASIS || ""), DB = String(process.env.DATABASE_URL || ""), CODE = String(process.env.PRUEF_CODE || ""), FOTOS = process.argv[2] || "";
const lokal = (u: string) => /^(https?|postgres(ql)?):\/\/([^@/]*@)?(127\.0\.0\.1|localhost)[:/]/.test(u);
if (!lokal(`${BASIS}/`) || !lokal(DB) || !CODE) { console.error("Nur lokal, mit PRUEF_CODE — abgebrochen."); process.exit(3); }
let gut = 0, schlecht = 0; const ok = (n: string, b: unknown, z = "") => { if (b) { gut++; return; } schlecht++; console.error(`  ✗ ${n}${z ? ` — ${z}` : ""}`); };
const sql = postgres(DB, { ssl: "require", max: 1, onnotice: () => {} }); const browser = await chromium.launch({ headless: true });
let vorher: { id: number; verlauf: any; kunde: any } | null = null; let sperre: number | null = null;
try {
  for (const [wo, viewport] of [["PC", { width: 1440, height: 1000 }], ["Handy", { width: 390, height: 844 }]] as const) {
    const ctx = await browser.newContext({ viewport }); const offen: string[] = []; const fehler: string[] = [];
    await ctx.route(/wa\.me|whatsapp\.com/, (r) => { offen.push(r.request().url()); return r.fulfill({ status: 200, contentType: "text/html", body: "abgefangen" }); });
    ok(`${wo}: Anmeldung`, (await ctx.request.post(`${BASIS}/api/fiaon/zugang/oeffnen`, { data: { code: CODE } })).status() === 200);
    const lage = await (await ctx.request.get(`${BASIS}/api/fiaon/chef/global-lage`)).json() as any;
    const ziel = lage.mandanten.find((m: any) => m.nachfass && m.link); ok(`${wo}: ein offenes Angebot ist da`, !!ziel); if (!ziel) break;
    if (!vorher) { const [z] = await sql`SELECT id, verlauf, kunde FROM fiaon_global_angebote WHERE id = ${ziel.angebotId}`; vorher = z as any;
      await sql`UPDATE fiaon_global_angebote SET kunde = jsonb_set(kunde, '{telefon}', '"0151 12345678"') WHERE id = ${ziel.angebotId}`; }
    await sql`UPDATE fiaon_global_angebote SET verlauf = '[]'::jsonb WHERE id = ${ziel.angebotId}`;
    const p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
    await p.goto(`${BASIS}/chef`, { waitUntil: "domcontentloaded" });
    await p.evaluate(() => { for (const k of ["chef-global-lage", "lagezimmer", "chef-global-kunden", "globalAuftraege"]) localStorage.setItem(`fiaon_rundgang_${k}`, "ja"); });
    await p.goto(`${BASIS}/chef`, { waitUntil: "domcontentloaded" });
    const karte = p.locator(`[data-cgl-mandant='${ziel.schluessel}']`); await karte.waitFor({ timeout: 45000 });
    const knopf = karte.locator("[data-cgl='whatsapp']"); ok(`${wo}: Knopf „Per WhatsApp“ steht an der Karte`, await knopf.count() === 1 && (await knopf.innerText()).trim() === "Per WhatsApp");
    await knopf.scrollIntoViewIfNeeded(); await knopf.click();
    const form = karte.locator("[data-cgl='whatsapp-form']"); const feld = form.locator("textarea"); await feld.waitFor({ timeout: 15000 });
    const text = await feld.inputValue();
    ok(`${wo}: Text mit Gruß, Link und Unterschrift`, /^Guten (Morgen|Tag|Abend)/.test(text) && text.includes(ziel.link) && text.endsWith("Justin Schwarzott"));
    ok(`${wo}: Empfänger mit Nummer`, (await form.innerText()).includes("+49 151 12345678"));
    const maß = await feld.evaluate((t) => ({ b: t.getBoundingClientRect(), w: innerWidth })); ok(`${wo}: Feld ragt nicht hinaus`, maß.b.left >= 0 && maß.b.right <= maß.w + 1, `${maß.b.left}–${maß.b.right} von ${maß.w}`);
    ok(`${wo}: Seite schiebt nicht seitlich`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    ok(`${wo}: der Hauptknopf ist gefüllt, Schrift weiß`, await form.locator("[data-cgl='whatsapp-oeffnen']").evaluate((x) => { const c = getComputedStyle(x); return c.color === "rgb(255, 255, 255)" && c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "rgb(255, 255, 255)"; }));
    if (FOTOS) { await form.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/wa-${wo}.png` }); }
    const neu = `${text}\n\nMein eigener Satz & „Gruß“.`; await feld.fill(neu);
    const vorKlick = await sql`SELECT jsonb_array_length(verlauf) n FROM fiaon_global_angebote WHERE id = ${ziel.angebotId}`; ok(`${wo}: Ansehen schreibt nichts`, Number(vorKlick[0].n) === 0);
    const [neuesFenster] = await Promise.all([ctx.waitForEvent("page", { timeout: 10000 }), form.locator("[data-cgl='whatsapp-oeffnen']").click()]);
    await neuesFenster.waitForLoadState("domcontentloaded").catch(() => null); const u = offen[0] ? new URL(offen[0]) : null;
    ok(`${wo}: WhatsApp geht an seine Nummer`, u?.pathname === "/4915112345678", offen[0]?.slice(0, 80)); ok(`${wo}: der geänderte Text kommt unverändert an`, u?.searchParams.get("text") === neu);
    await karte.locator("[role='status']").waitFor({ timeout: 10000 }).catch(() => null); ok(`${wo}: Meldung an der Karte`, (await karte.innerText()).includes("WhatsApp ist geöffnet"));
    const [nach] = await sql`SELECT verlauf->-1->>'was' was, jsonb_array_length(verlauf) n FROM fiaon_global_angebote WHERE id = ${ziel.angebotId}`; ok(`${wo}: ein Vermerk am Angebot`, Number(nach.n) === 1 && String(nach.was).startsWith("WhatsApp an den Kunden"));
    ok(`${wo}: keine Fehler im Browser`, fehler.length === 0, fehler.join(" | "));
    if (wo === "PC") {
      const fremd = await browser.newContext(); ok("Ohne Anmeldung kein Text und kein Vermerk", [401, 403].includes((await fremd.request.get(`${BASIS}/api/fiaon/chef/global-lage/angebot/${ziel.angebotId}/whatsapp`)).status()) && [401, 403].includes((await fremd.request.post(`${BASIS}/api/fiaon/chef/global-lage/angebot/${ziel.angebotId}/whatsapp`)).status())); await fremd.close();
      const { sperreSchluessel } = await import("../shared/fiaon-kontakt-sperre");
      const [s] = await sql`INSERT INTO fiaon_kontakt_sperren (telefon_norm, grund_art, grund_text, quelle, gesetzt_von_name) VALUES (${sperreSchluessel({ telefon: "+4915112345678" }).telefonNorm}, 'sonstiges', 'Prüfstand', 'pruefstand', 'Prüfstand') RETURNING id`; sperre = Number(s.id);
      const g = await ctx.request.get(`${BASIS}/api/fiaon/chef/global-lage/angebot/${ziel.angebotId}/whatsapp`); ok("„Nicht mehr kontaktieren“ sperrt den Weg", g.status() === 409 && (await g.json()).error.includes("Nicht mehr kontaktieren"), String(g.status()));
      await sql`DELETE FROM fiaon_kontakt_sperren WHERE id = ${sperre}`; sperre = null;
    }
    await ctx.close();
  }
} finally {
  if (sperre) await sql`DELETE FROM fiaon_kontakt_sperren WHERE id = ${sperre}`;
  if (vorher) await sql`UPDATE fiaon_global_angebote SET verlauf = ${sql.json(vorher.verlauf)}, kunde = ${sql.json(vorher.kunde)} WHERE id = ${vorher.id}`;
  await sql.end(); await browser.close();
}
console.log(`pruef-angebot-whatsapp-browser: ${gut} gut, ${schlecht} schlecht`); process.exit(schlecht ? 1 : 0);
