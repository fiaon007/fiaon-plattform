// KLICKWEG IM BROWSER: „PRÜFUNG STARTEN, UNTERSCHREIBEN, DANN DUE DILIGENCE“ (E-660, 29.12.2026) — nur gegen den lokalen Server, mit dem
//   Link aus scripts/pruef-e660-due-diligence.ts --saat (erfundene Daten)
//   node scripts/pruef-e660-browser.mjs <link /business/pruefung/…> <ordner für Bilder> [handy|pc]
import { chromium } from "playwright";
const [link, ordner, art = "handy"] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+\/business\/pruefung\//.test(link || "") || !ordner) { console.error("Nur lokal, mit dem Link der Prüfungsseite und einem Ordner."); process.exit(2); }
const handy = art === "handy"; const USD = handy ? 300_000 : 120_000; const JAHRE = handy ? 12 : 7;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: handy ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: handy ? 2 : 1, isMobile: handy, hasTouch: handy, reducedMotion: "reduce", locale: "de-DE",
  userAgent: handy ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" });
const s = await ctx.newPage(); s.setDefaultTimeout(20_000);
// Der Server lehnt Unterschriften von der eigenen Maschine ab — der lokale Test spielt eine fremde Adresse (RFC 5737).
await s.route("**/annehmen", (r) => r.continue({ headers: { ...r.request().headers(), "x-forwarded-for": "203.0.113.7" } }));
let fehler = 0; const ok = (x, was, info) => { if (!x) fehler++; console.log(`${x ? "  ok    " : "  FEHLER"} ${was}${!x && info !== undefined ? ` → ${JSON.stringify(info)?.slice(0, 700)}` : ""}`); };
const konsole = []; s.on("pageerror", (e) => konsole.push(e.message)); s.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|favicon/.test(m.text())) konsole.push(m.text()); });
const bild = (n, voll = false) => s.screenshot({ path: `${ordner}/${art}-${n}.png`, fullPage: voll });
const senden = []; s.on("request", (r) => { if (r.method() === "POST" && /\/annehmen/.test(r.url())) senden.push(r.postDataJSON()); });
const breite = () => s.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
const zahl = (t) => Number(String(t).replace(/[^\d]/g, ""));
// Auf der Seite stehen der Rahmen in Euro (Kurs 1,0677, auf 10 € gerundet) und die Laufzeit in Worten.
const eigen = handy ? "280.980 €" : "112.390 €"; const worte = handy ? "zwölf Jahre" : "sieben Jahre";
const glatt = (x) => x.replace(/[\u00a0\u202f]/g, " ");

console.log("── 1 Prüfungsraum");
await s.goto(link, { waitUntil: "networkidle" }); await s.waitForSelector("#pr-regler"); await s.waitForTimeout(1200);
const cookie = s.locator("button", { hasText: /^Nur notwendige$/ }); if (await cookie.count()) { await cookie.first().click(); await s.waitForTimeout(500); }
await bild("1-kopf"); let br = await breite(); ok(br[0] <= br[1], "kein seitliches Scrollen", br);
const t1 = await s.evaluate(() => document.querySelector("main").innerText);
ok(/Muster Holding LLC/.test(t1) && /Due Diligence/.test(t1) && /ein bis drei Werktage/.test(t1), "Gesellschaft, Due Diligence, ein bis drei Werktage");
ok(!/wenige[rn]? Stunden|Namen Ihrer Gesellschaft|bis zu\b|unverbindlich|undefined|NaN|null/.test(t1), "keine Altsätze, keine Lücken", t1.match(/.{0,40}(wenige[rn]? Stunden|Namen Ihrer Gesellschaft|bis zu\b|unverbindlich|undefined|NaN|null).{0,40}/)?.[0]);
ok(/50\.000/.test(t1) && /750\.000/.test(t1), "Spanne 50.000 bis 750.000 US-$");
ok(/Monat 6/.test(t1) && /Nach Monat 18/i.test(t1) && /Sonst ab Monat 19/i.test(t1), "Zeitleiste vollständig");
const gross = await s.evaluate(() => { const px = (e) => parseFloat(getComputedStyle(e).fontSize); return { preise: Math.max(...[...document.querySelectorAll(".pr-leise-liste dd")].map(px)), rahmen: Math.max(...[...document.querySelectorAll(".pr-gross")].map(px)) }; });
ok(gross.preise <= 20 && gross.rahmen > gross.preise * 1.8, "Preise klein, der Rahmen groß", gross);
const honorarVor = await s.locator(".pr-leise-liste div:nth-child(2) dd").innerText();
await s.locator("#pr-regler").evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, String(v)); e.dispatchEvent(new Event("input", { bubbles: true })); }, USD);
await s.waitForSelector(".pr-gespeichert.gespeichert"); await s.locator(".pr-jahr", { hasText: new RegExp(`^${JAHRE}$`) }).click(); await s.waitForTimeout(1100);
const honorar = await s.locator(".pr-leise-liste div:nth-child(2) dd").innerText(); ok(zahl(honorar) !== zahl(honorarVor), `Rahmen ${USD.toLocaleString("de-DE")} US-$ gespeichert, Honorar folgt (${honorarVor} → ${honorar})`);
await s.locator("details.pr-alles summary").click(); await s.waitForTimeout(300);
const alles = glatt(await s.locator("details.pr-alles").innerText()); ok(alles.includes(eigen) && alles.includes(worte) && alles.includes(glatt(honorar).trim()) && /2\.099/.test(alles), "Übersicht zeigt Rahmen, Laufzeit, Übernahme und Honorar der Wahl", alles);
// Die Seite scrollt in einem inneren Rahmen — für das Gesamtbild wird das Fenster so hoch wie die Seite.
const fenster = s.viewportSize(); await s.setViewportSize({ width: fenster.width, height: await s.evaluate(() => Math.ceil(document.querySelector("main.pr-seite").getBoundingClientRect().height)) }); await s.waitForTimeout(700);
await bild("2-ganz"); await s.setViewportSize(fenster); await s.waitForTimeout(300);
const klein = await s.evaluate(() => [...document.querySelectorAll("main button, main summary, main a.pr-knopf")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 24).map((e) => e.textContent.trim().slice(0, 30))); ok(klein.length === 0, "Bedienflächen groß genug", klein);
const rate = await s.locator("#konditionen .pr-gross").innerText();

console.log("── 2 Vertragsseite");
await s.locator("a.pr-knopf-hell").click(); await s.waitForSelector("[data-fiaon='kapital-c-annahme']"); await s.waitForTimeout(1500);
ok(new RegExp(`laufzeit=${JAHRE}`).test(s.url()), "Laufzeit kommt mit", s.url()); br = await breite(); ok(br[0] <= br[1], "kein seitliches Scrollen", br);
const t2 = await s.evaluate(() => document.querySelector("[data-fiaon='angebot-kapital-c']").innerText);
ok(!/wenige[rn]? Stunden|Eintragung Ihrer Gesellschaft|undefined|NaN/.test(t2), "keine Altsätze", t2.match(/.{0,50}(wenige[rn]? Stunden|Eintragung Ihrer Gesellschaft|undefined|NaN).{0,40}/)?.[0]);
ok((await s.locator("#gkc-name input, #gkc-annahme-namen input").count()) === 0, "kein Namensfeld — die Gesellschaft steht fest");
await bild("3-vertrag-ganz", true);
const fuell = { geburtsdatum: "1970-05-04", strasse: "Musterweg 5", plz: "80331", ort: "München" };
for (const [k, v] of Object.entries(fuell)) { const f = s.locator(`#gkc-ang-${k}`); await f.fill(v); if (k === "strasse") { await s.keyboard.press("Escape"); } }
await s.locator("#gkc-angaben").screenshot({ path: `${ordner}/${art}-4-angaben.png` });
await s.locator("[data-fiaon='kapital-c-angaben-speichern']").click(); await s.waitForSelector(".gkc-angaben.fertig"); ok(true, "Angaben gespeichert");
const knopf = s.locator("[data-fiaon='kapital-c-annehmen']"); ok(/Prüfung starten/.test(await knopf.innerText()) && !/zahlungspflichtig/i.test(await knopf.innerText()), "Knopf „Prüfung starten“", await knopf.innerText());
ok(!(await s.locator("#gkc-sofort input").isChecked()), "Kästchen nicht vorangekreuzt");
await knopf.click(); await s.waitForTimeout(700); ok(senden.length === 0, "ohne Haken und Unterschrift geht nichts raus"); await s.locator("#annahme").screenshot({ path: `${ordner}/${art}-5-fehlt.png` });
const ueb = glatt(await s.locator("#annahme .gaf-uebersicht").innerText()); ok(ueb.includes(eigen) && ueb.includes(worte) && ueb.includes(glatt(honorar).trim()) && ueb.includes(glatt(rate).trim()), "Pflichtübersicht: dieselbe Wahl, dasselbe Honorar, dieselbe Rate", { ueb, honorar, rate });
await s.locator("#gkc-sofort .gaf-haken-kasten").click(); await s.locator("#annahme button", { hasText: "Namen tippen" }).first().click();
await s.locator("#gaf-unterschrift input[type=text], #annahme input[type=text]:not([name=firma_webseite])").last().fill("Max Muster");
await s.locator("#annahme").screenshot({ path: `${ordner}/${art}-6-bereit.png` });
await knopf.click();
await s.waitForSelector("[data-fiaon='angebot-fertig']", { timeout: 60_000 }).catch(async () => { await bild("X"); console.log("  FEHLER nicht gestartet", await s.evaluate(() => [...document.querySelectorAll("[role=alert]")].map((e) => e.innerText))); process.exit(1); });
await s.waitForTimeout(2500); ok(senden.length === 1, "genau einmal gesendet", senden.length);

console.log("── 3 Eingang");
const t3 = await s.locator("[data-fiaon='angebot-fertig']").innerText(); await bild("7-eingang", true); await bild("7-eingang-kopf");
ok(/Due Diligence/.test(t3) && /Priorität/.test(t3) && !/wenige[rn]? Stunden|undefined/.test(t3), "Eingang: Due Diligence mit Priorität", t3.slice(0, 900)); console.log(t3.slice(0, 1500).replace(/^/gm, "     "));
await s.goto(link, { waitUntil: "networkidle" }); await s.waitForSelector("[data-fiaon='angebot-fertig']"); ok(true, "der Link aus der Mail führt danach zum Stand der Prüfung");
ok(konsole.length === 0, "keine Fehler in der Konsole", konsole.slice(0, 4));
await b.close(); console.log(fehler ? `\n${fehler} FEHLER (${art})` : `\nKLICKWEG GRÜN (${art})`); process.exit(fehler ? 1 : 0);
