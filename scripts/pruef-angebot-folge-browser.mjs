// KLICKWEG IM BROWSER: FOLGEVERTRAG (E-646, 28.12.2026) — nur gegen den lokalen Server, mit dem Link aus
//   scripts/pruef-angebot-folge-lokal.ts --saat   (erfundene Daten)
//   node scripts/pruef-angebot-folge-browser.mjs <link> <ordner für Bilder> [handy|pc]
import { chromium } from "playwright";
const [link, ordner, art = "handy"] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(link || "")) { console.error("Nur lokal."); process.exit(2); }
const handy = art === "handy";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: handy ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: handy ? 2 : 1, isMobile: handy, hasTouch: handy, reducedMotion: "reduce", locale: "de-DE",
  userAgent: handy ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" });
const s = await ctx.newPage();
// Der Server lehnt Unterschriften von der eigenen Maschine ab (istRoboterUnterschrift) — der lokale Test spielt eine fremde Adresse (RFC 5737).
await s.route("**/annehmen", (r) => r.continue({ headers: { ...r.request().headers(), "x-forwarded-for": "203.0.113.7" } }));
let fehler = 0; const ok = (x, was, info) => { if (!x) fehler++; console.log(`${x ? "  ok    " : "  FEHLER"} ${was}${!x && info !== undefined ? ` → ${JSON.stringify(info)}` : ""}`); };
const konsole = []; s.on("pageerror", (e) => konsole.push(e.message)); s.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|favicon/.test(m.text())) konsole.push(m.text()); });
const bild = (n, voll = false) => s.screenshot({ path: `${ordner}/${art}-${n}.png`, fullPage: voll });
const senden = []; s.on("request", (r) => { if (r.method() === "POST" && /\/annehmen|\/annahme/.test(r.url())) senden.push(r.postDataJSON()); });
await s.goto(link, { waitUntil: "networkidle" }); await s.waitForSelector("[data-fiaon='angebot-folge']"); await s.waitForTimeout(2500);
await bild("1-ganz", true); await bild("1-kopf");
const breit = await s.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(breit[0] <= breit[1], "kein seitliches Scrollen", breit);
const text = await s.evaluate(() => document.querySelector("[data-fiaon='angebot-folge']").innerText);
ok((text.match(/Garantie/g) || []).length <= 4 && !/Zu Ziffer 6|Ich habe verstanden/.test(text) && /Vertrag unterschreiben/.test(text) && !/zahlungspflichtig/i.test(text), "Seite: Garantie nur im Vertrag, kein Baustein bei der Unterschrift", (text.match(/.{0,30}Garantie/g) || []));
const box = (m) => s.locator(`[data-fiaon="${m}"]`); const haken = async (m) => { await s.locator(`label:has([data-fiaon="${m}"]) .gaf-haken-kasten`).click(); };
ok((await box("folge-garantie").count()) === 0 && !(await box("folge-gelesen").isChecked()) && !(await box("folge-sofort").isChecked()), "kein Kästchen zu Ziffer 6, die beiden anderen nicht vorangekreuzt");
const klein = await s.evaluate(() => [...document.querySelectorAll("[data-fiaon='angebot-folge'] button, [data-fiaon='angebot-folge'] label:has(input[type=checkbox])")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 24).map((e) => e.textContent.trim().slice(0, 30))); ok(klein.length === 0, "Bedienflächen groß genug", klein);
const offenPdf = await s.evaluate(async () => { const r = []; for (const h of new Set([...document.querySelectorAll("a[href*='vertrag.pdf']")].map((x) => x.href))) { const x = await fetch(h); r.push([h.split("/").pop(), x.status, x.headers.get("content-type")]); } return r; });
ok(offenPdf.length === 2 && offenPdf.some((x) => x[0] === "bisheriger-vertrag.pdf") && offenPdf.every((x) => x[1] === 200 && /pdf/.test(x[2])), "neuer und bisheriger Vertrag vor der Unterschrift abrufbar", offenPdf);
const knopf = s.locator("[data-fiaon='folge-unterschreiben']");
await s.locator("button", { hasText: "Namen tippen" }).first().click(); await knopf.click(); await s.waitForTimeout(900);
ok(senden.length === 0, "ohne „gelesen“ wird nichts gesendet"); await bild("2-fehlt");
// Namen tauschen und tippen
await s.locator("button", { hasText: "Als erste Wahl" }).first().click(); await s.waitForTimeout(300);
const zuerst = await s.evaluate(() => document.querySelector("#gfo-namen input").value); ok(/Betahaus/.test(zuerst), "„Als erste Wahl“ tauscht", zuerst); await s.locator("#gfo-namen").screenshot({ path: `${ordner}/${art}-3-namen.png` });
await s.locator("#annahme input[type=text]").last().fill("Mara Muster"); await knopf.click(); await s.waitForTimeout(900);
ok(senden.length === 0, "nur die Unterschrift genügt nicht"); await bild("4-gelesen-fehlt");
const meldung = await s.evaluate(() => [...document.querySelectorAll("[role=alert]")].map((e) => e.innerText).join(" | ")); ok(/gelesen/.test(meldung) && !/Ziffer 6/.test(meldung), "Hinweis nennt nur „gelesen“", meldung);
await haken("folge-gelesen"); if (handy) await haken("folge-sofort");
ok(await box("folge-gelesen").isChecked(), "„Gelesen“ angekreuzt"); await s.locator("#annahme").screenshot({ path: `${ordner}/${art}-5-unterschrift.png` });
await knopf.click(); await s.waitForSelector("[data-fiaon='folge-fertig']", { timeout: 60000 }).catch(async () => { await bild("X"); console.log(await s.evaluate(() => [...document.querySelectorAll("[role=alert]")].map((e) => e.innerText))); process.exit(1); }); await s.waitForTimeout(2000);
ok(senden.length === 1 && !("garantieEntfaellt" in senden[0]) && senden[0].gelesen === true, "genau eine Unterschrift gesendet", senden.map((x) => Object.keys(x)));
await bild("6-fertig", true); const fertig = await s.evaluate(() => document.querySelector("[data-fiaon='folge-fertig']").innerText); console.log("── fertig:\n" + fertig.slice(0, 1200));
await s.reload({ waitUntil: "networkidle" }); await s.waitForSelector("[data-fiaon='folge-fertig']", { timeout: 20000 }); ok(true, "nach Neuladen: unterschrieben");
const pdf = await s.evaluate(async () => { const a = [...document.querySelectorAll("a")].map((x) => x.href).filter((h) => /vertrag\.pdf/.test(h)); const r = []; for (const h of a) { const x = await fetch(h); r.push([x.status, x.headers.get("content-type"), (await x.arrayBuffer()).byteLength]); } return r; });
ok(pdf.length && pdf.every((x) => x[0] === 200 && /pdf/.test(x[1])), "Vertrag als PDF abrufbar", pdf); ok(konsole.length === 0, "keine Fehler in der Konsole", konsole.slice(0, 4));
await b.close(); console.log(fehler ? `\n${fehler} FEHLER` : "\nKLICKWEG GRÜN"); process.exit(fehler ? 1 : 0);
