// ═══════════════════════════════════════════════════════════════════════════
// BROWSERTEST E-611 — „Leads anrufen“ ansehen, messen und bedienen (21.12.2026)
//
// Ohne Datenbank, ohne Twilio, ohne echten Anruf: Die gebaute Oberfläche (vite build) kommt von einem kleinen Server, JEDE
// Anfrage an /api/** beantwortet eine Attrappe (erfundene Leads: pruef-global-dialer-bild-daten.ts), alles andere im Netz ist
// gesperrt. „fiaon-anrufen“ geht an das echte Telefon; nur der Ausweis bleibt unterwegs (kein Twilio) — so steht auf den Fotos das
// Telefon, das Justin sieht, nicht ein eingehender Testruf. Was danach käme (klingelt, Gespräch, Ende), meldet der Prüfstand selbst.
// Das ganze Gespräch mit Telefon steht in pruef-global-dialer-hand.ts.
//
// Fotos am Rechner (1440 × 900) und am Handy (390 × 844): neuer Lead · Angebot draußen · abgelaufen · im Gespräch (Telefon links
// unten) · Nachbereitung wartet / mit KI · Rückruf-Wahl · ohne Website · leere Reihe · Fehler.
// Dazu Messungen: nichts ragt heraus, Tippflächen ≥ 44 px am Handy, kein Blau, keine Fehler in der Konsole.
// Aufruf: PRUEF_DIST=<vite-outDir> PRUEF_BILDER=<ordner> npx tsx scripts/pruef-global-dialer-bild.ts
// ═══════════════════════════════════════════════════════════════════════════
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { chromium, type Browser, type Page, type Route } from "playwright";
import { anrufAntwort, leadAntwort, listeAntwort, tagIn } from "./pruef-global-dialer-bild-daten";

const DIST = path.resolve(process.env.PRUEF_DIST || "dist/public");
const BILDER = path.resolve(process.env.PRUEF_BILDER || "reports/pruef-global-dialer-bilder");
let gruen = 0, rot = 0;
function ok(name: string, bedingung: boolean, hinweis: unknown = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); }
  else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis)}` : ""}`); }
}
const TYPEN: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".json": "application/json", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webm": "video/webm", ".ico": "image/x-icon",
};
const PFAD = "/chef/s/global-anrufen";

/** Was der Server gerade antwortet — je Lauf umschaltbar. */
interface Lage { liste: "voll" | "leer" | "luecke" | "fehler"; offen: ReturnType<typeof listeAntwort>["offen"]; anruf: Parameters<typeof anrufAntwort>[1]; mailFehler?: boolean; gesendet: { pfad: string; body: any }[] }

async function lauf(browser: Browser, basis: string, handy: boolean): Promise<void> {
  const wo = handy ? "handy" : "rechner";
  console.log(`\n═══ ${handy ? "HANDY 390 × 844" : "RECHNER 1440 × 900"} ═══`);
  const lage: Lage = { liste: "voll", offen: [], anruf: "laeuft", gesendet: [] };
  const kontext = await browser.newContext({ viewport: handy ? { width: 390, height: 844 } : { width: 1440, height: 900 }, permissions: ["microphone"], isMobile: handy, hasTouch: handy, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
  // tsx umhüllt benannte Funktionen mit einem Helfer (__name), den es im Browser nicht gibt — ohne ihn scheitert jede Messung.
  await kontext.addInitScript({ content: "window.__name = (f) => f;" });
  await kontext.addInitScript(() => {
    const roh = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k: string) { return String(k).startsWith("fiaon_rundgang_") ? "ja" : roh.call(this, k); };
    // Zuerst angemeldet = zuerst gerufen.
    (window as any).__auftraege = [];
    window.addEventListener("fiaon-anrufen", (e) => { (window as any).__auftraege.push((e as CustomEvent).detail); });
    // Die Seite hört nur, was der Prüfstand meldet: Das Telefon bleibt bei „Verbinde …“ stehen, sein Stand widerspräche dem Spiel.
    for (const n of ["fiaon-anruf-stand", "fiaon-anruf-ende", "fiaon-anruf-abgelehnt"]) window.addEventListener(n, (e) => { if (!(e as CustomEvent).detail?.gespielt) e.stopImmediatePropagation(); });
  });
  const seite = await kontext.newPage();
  const konsole: string[] = [];
  // Absichtliche Absagen der Attrappe (500, 503) und das gesperrte Netz meldet der Browser selbst — das sind keine Fehler der Seite.
  seite.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR_/.test(m.text())) konsole.push(m.text().slice(0, 240)); });
  seite.on("pageerror", (e) => konsole.push(`ABSTURZ ${String(e).slice(0, 240)}`));

  const antwort = (route: Route, json: unknown, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(json) });
  await seite.route("**/*", (route) => (route.request().url().startsWith(basis) || /^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
  await seite.route("**/api/**", async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/fiaon/, "");
    let body: any = null;
    try { body = req.postDataJSON(); } catch { body = null; }
    const post = req.method() === "POST";
    if (post) lage.gesendet.push({ pfad: p, body });
    if (p === "/chef/global-anrufen") return lage.liste === "fehler" ? antwort(route, { ok: false, error: "Die Leads ließen sich gerade nicht laden." }, 500) : antwort(route, listeAntwort(lage.liste, lage.offen));
    if (post && /^\/chef\/global-anrufen\/anruf\/\d+\/uebernehmen$/.test(p)) return antwort(route, { ok: true, erledigt: ["Interesse eingetragen", "Rückruf eingetragen", "1 Aufgabe auf deinem Brett"] });
    if (post && /^\/chef\/global-anrufen\/anruf\/\d+\/entwurf$/.test(p)) return lage.mailFehler ? antwort(route, { ok: false, error: "Gmail antwortet gerade nicht." }, 502)
      : antwort(route, { ok: true, meldung: "Liegt als Entwurf in js@fiaon.com.", erledigt: ["Protokoll steht im Verlauf", "Mail-Entwurf liegt in js@"] });
    if (post && p.startsWith("/chef/global-anrufen/")) return antwort(route, { ok: true });
    const l = /^\/chef\/global-anrufen\/lead\/([ka]\d+)$/.exec(p);
    if (l) { const a = leadAntwort(l[1]); return a ? antwort(route, a) : antwort(route, { ok: false, error: "Diesen Lead gibt es nicht." }, 404); }
    const c = /^\/chef\/global-anrufen\/anruf\/(\d+)$/.exec(p);
    if (c) return antwort(route, anrufAntwort(Number(c[1]), lage.anruf));
    if (/^\/chef\/global-lage\/angebot\/\d+\/gueltigkeit$/.test(p)) return antwort(route, { ok: true, meldung: "Das Angebot gilt jetzt länger." });
    if (p === "/agent/me") return antwort(route, { ok: true, agent: { id: 5, name: "Prüf Stand", email: "pruef@fiaon.invalid", rolle: "vertriebsleiter" } });
    if (p === "/chef/status") return antwort(route, { ok: true, angemeldet: true, stufe: "inhaber", agentId: 5, name: "Prüf Stand", titel: null, quelle: "chef" });
    if (p === "/telefon/stand") return antwort(route, { ok: true, bereit: true, abgeschaltet: false, hinweis: "", maxMinuten: 60, offene: [], zuletzt: [], testkonto: false, agentId: 5, handy: null, kontingent: null });
    if (p === "/telefon/richtlinie") return antwort(route, { ok: true, offen: false, hinweisSatz: "Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet." });
    if (p === "/telefon/ausweis") return; // bleibt unterwegs
    if (p === "/telefon/eingehend/wer-ist-zustaendig") return antwort(route, { ok: true, kunde: { id: 1, name: "Mia Muster" }, grund: null, fuerMich: true });
    if (p === "/agent/arbeitszeiten") return antwort(route, { ok: true, bloecke: [{ wochentag: 1, von: "09:00", bis: "18:00" }], stundenProWoche: 40, vollstaendig: true });
    if (p === "/agent/rundgaenge") return antwort(route, { ok: true, gesehen: ["chef-global-anrufen"] });
    if (p.startsWith("/chef/") || p.startsWith("/admin/")) return antwort(route, { ok: false, error: "Attrappe" }, 500);
    return antwort(route, { ok: true, liste: [], treffer: [], zeilen: [] });
  });

  const foto = async (name: string) => { await seite.waitForTimeout(750); await seite.screenshot({ path: path.join(BILDER, `${wo}-${name}.png`) }); };
  /** Die ganze Seite auf einem Bild. Gerollt wird in einem Kasten, nicht im Fenster — `fullPage` sähe nur das erste Stück; darum wird das Fenster kurz hoch. */
  const ganz = async (name: string) => {
    const g = seite.viewportSize()!;
    await seite.setViewportSize({ width: g.width, height: handy ? 2600 : 2100 });
    await seite.waitForTimeout(900);
    await seite.screenshot({ path: path.join(BILDER, `${wo}-${name}.png`) });
    await seite.setViewportSize(g);
    await seite.waitForTimeout(300);
  };
  let erster = true;
  const oeffne = async (suche: string) => {
    await seite.goto(`${basis}${PFAD}${suche}`, { waitUntil: "domcontentloaded" });
    await seite.locator(".cga").first().waitFor({ timeout: 25_000 }).catch(() => {});
    // Der Auftakt des Chefbüros liegt beim ersten Eintritt einige Sekunden über allem.
    if (erster) { await seite.waitForTimeout(7_500); erster = false; }
    await seite.evaluate(() => document.getElementById("fi-start")?.remove());
    await seite.waitForTimeout(500);
  };
  /** Ragt etwas heraus, ist eine Tippfläche zu klein, gibt es Blau? */
  const messen = async (name: string) => {
    const m = await seite.evaluate((amHandy) => {
      const w = window.innerWidth;
      const sicht = (el: Element) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
      const rollt = (el: Element) => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") return true; } return false; };
      const alle = Array.from(document.querySelectorAll(".cga *")).filter(sicht);
      const was = (el: Element) => `${el.tagName.toLowerCase()}.${String((el as HTMLElement).className || "").split(" ")[0]} „${(el.textContent || "").trim().slice(0, 28)}“`;
      const raus = alle.filter((el) => { const r = el.getBoundingClientRect(); return (r.right > w + 1 || r.left < -1) && !rollt(el) && !el.closest(".cga-nur-vorlesen"); }).map(was);
      const klein = amHandy ? alle.filter((el) => el.matches("button, a, select, summary, input:not([type=checkbox])")).filter((el) => el.getBoundingClientRect().height < 43.5).map((el) => `${Math.round(el.getBoundingClientRect().height)}px ${was(el)}`) : [];
      const blau: string[] = [];
      for (const el of alle) {
        const s = getComputedStyle(el);
        for (const f of [s.color, s.backgroundColor, s.borderTopColor, s.backgroundImage, s.boxShadow]) {
          for (const t of Array.from(f.matchAll(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g))) {
            if (t[4] !== "0" && Number(t[3]) - Math.max(Number(t[1]), Number(t[2])) > 12) blau.push(`${was(el)} ${t[0]}`);
          }
        }
      }
      return { rollen: document.scrollingElement!.scrollWidth - w, raus: raus.slice(0, 5), klein: klein.slice(0, 6), blau: blau.slice(0, 4) };
    }, handy);
    ok(`${name}: nichts ragt heraus, kein seitliches Rollen`, m.rollen <= 0 && m.raus.length === 0, m);
    if (handy) ok(`${name}: jede Tippfläche ≥ 44 px`, m.klein.length === 0, m.klein);
    ok(`${name}: kein Blau`, m.blau.length === 0, m.blau);
  };
  const cga = (n: string) => seite.locator(`[data-cga="${n}"]`).first();
  const auftraege = () => seite.evaluate(() => (window as any).__auftraege as any[]);
  const melden = (name: string, detail: Record<string, unknown>) => seite.evaluate(([n, d]) => window.dispatchEvent(new CustomEvent(n as string, { detail: { ...(d as object), gespielt: true } })), [name, detail] as const);
  const stand = (phase: string, callId: number | null) => melden("fiaon-anruf-stand", { aktiv: phase !== "bereit", personId: null, phase, callId, nummer: "+491701110001", firmaId: 101, quelle: "global-dialer" });

  // ── 1. Die Liste mit einem neuen Lead ─────────────────────────────────────
  await oeffne(handy ? "" : "?lead=k101");
  ok("Die Seite ist da und zeigt die Reihe", (await seite.locator('[data-cga="zeile"]').count()) >= 9, String(await seite.locator('[data-cga="zeile"]').count()));
  if (handy) {
    await foto("1-liste"); await messen("Liste");
    await seite.locator('[data-key="k101"]').click();
    await seite.locator(".cga-zurueck").waitFor({ timeout: 5_000 }).catch(() => {});
    ok("Handy: ein Tipp öffnet den Lead, die Liste ist weg", !(await cga("liste").isVisible()) && (await seite.locator(".cga-zurueck").isVisible()));
    ok("Handy: der runde Telefon-Knopf liegt nicht über dem offenen Lead", !(await seite.locator(".fi-telefonknopf").first().isVisible().catch(() => false)));
    ok("Handy: der Lead beginnt oben", (await seite.locator(".cga-zurueck").boundingBox())!.y >= 0);
  }
  ok("Reihenfolge: Rückruf vor Neu vor Angebot vor Abgelaufen", handy || /Rückruf[\s\S]*Neu[\s\S]*Angebot drau(ß|ss)en[\s\S]*Angebot abgelaufen/i.test(await cga("liste").innerText()));
  ok("Stand-Satz, Name und Firma stehen da", /Noch nie kontaktiert, seit gestern/.test(await cga("stand").innerText()) && /Mia Muster/.test(await cga("lead-kopf").innerText()) && /Nordlicht Beispiel/.test(await cga("lead-kopf").innerText()));
  ok("Bestätigte Website mit Haken, öffnet neu", (await cga("website-knopf").getAttribute("target")) === "_blank" && (await cga("website-knopf").locator("svg").count()) === 1);
  const anrufen = cga("anrufen");
  for (let i = 0; i < 40 && !(await anrufen.isEnabled().catch(() => false)); i++) await seite.waitForTimeout(300);
  ok("Das Telefon ist bereit, der Knopf ist frei", await anrufen.isEnabled().catch(() => false), await anrufen.innerText().catch(() => "fehlt"));
  ok("Der Satz zur Aufzeichnung steht am Knopf", /aufgezeichnet/.test(await cga("anruf").innerText()));
  await foto("2-neuer-lead"); await messen("Neuer Lead"); await ganz("2-neuer-lead-ganz");

  // ── 2. Angebot draußen, abgelaufen, ohne Website, heute schon angerufen ───
  await oeffne("?lead=k103");
  ok("Angebot: Laufzeit, Öffnungen und Lesezeit", /gültig bis/.test(await cga("angebot").innerText()) && /3× geöffnet/.test(await cga("angebot").innerText()) && /4 Min\. gelesen/.test(await cga("angebot").innerText()), await cga("angebot").innerText());
  ok("Vermutete Website heißt „Vermutlich“ und nennt den Grund", /^Vermutlich /.test(await cga("website-knopf").innerText()) && /Domain seiner Mailadresse/.test(await cga("website").innerText()));
  await seite.locator(".cga-zeitleiste summary").first().click();
  ok("Protokoll klappt auf", await seite.getByText("Partner entscheidet mit").isVisible());
  await foto("3-angebot-draussen"); await messen("Angebot draußen"); await ganz("3-angebot-draussen-ganz");
  await oeffne("?lead=k104");
  await cga("verlaengern").click();
  await foto("4-abgelaufen"); await messen("Abgelaufen");
  await cga("verlaengern").scrollIntoViewIfNeeded(); await foto("4-abgelaufen-verlaengern");
  await seite.getByRole("button", { name: /^7 Tage/ }).click();
  await seite.getByText("Das Angebot gilt jetzt länger.").waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Verlängern schickt den Tag in 7 Tagen", lage.gesendet.some((g) => g.pfad.endsWith("/angebot/32/gueltigkeit") && g.body?.gueltigBis === tagIn(7)), lage.gesendet.at(-1));
  await oeffne("?lead=k105");
  ok("Heute schon angerufen: wer und wann", /Heute um \d\d:\d\d schon angerufen von Nora: Mailbox/.test(await cga("heute-schon").innerText().catch(() => "")), await cga("anruf").innerText());
  await oeffne("?lead=a7");
  ok("Angebot ohne Karte: Ortszeit und Englisch stehen dabei", /dort 03:40/.test(await cga("anruf").innerText()) && /Englisch/.test(await cga("anruf").innerText()));
  await oeffne("?lead=k110");
  ok("Nicht wählbare Nummer: Grund statt Knopf", (await cga("anrufen").count()) === 0 && /fehlen Ziffern/.test(await cga("anruf").innerText()));
  await oeffne("?lead=k102");
  ok("Ohne Website: Google-Suche als Knopf, LinkedIn daneben", /Bei Google suchen/.test(await cga("website-knopf").innerText()) && (await cga("website").getByText("LinkedIn").count()) === 1);
  await seite.getByRole("button", { name: "Adresse eintragen" }).click();
  await foto("5-ohne-website"); await messen("Ohne Website");
  await seite.getByRole("textbox", { name: "Website des Leads" }).fill("jonas-probe.invalid");
  await seite.getByRole("button", { name: "Eintragen", exact: true }).click();
  await seite.waitForTimeout(400);
  ok("Eintragen schickt die Adresse", lage.gesendet.some((g) => g.pfad.endsWith("/lead/k102/website") && g.body?.aktion === "eintragen" && /jonas-probe\.invalid/.test(g.body?.url)), lage.gesendet.at(-1));

  // ── 3. Anrufen und Gespräch ───────────────────────────────────────────────
  await oeffne("?lead=k101");
  for (let i = 0; i < 40 && !(await anrufen.isEnabled().catch(() => false)); i++) await seite.waitForTimeout(300);
  ok("Bis hierher hat die Seite nie von selbst gewählt", (await auftraege()).length === 0);
  // Rückt der Knopf beim Laden noch, ruhen er und die Tasten einen Moment (Sperrzeit) — ein Mensch braucht länger, bis er den Namen gelesen hat.
  await seite.waitForTimeout(1_300);
  if (handy) await anrufen.click(); else await seite.keyboard.press("Enter");
  const a = await auftraege();
  ok(`${handy ? "Ein Tipp" : "Enter"} = genau EIN Wählauftrag, sofort, mit Karte und Herkunft`, a.length === 1 && a[0].sofort === true && a[0].firmaId === 101 && a[0].nummer === "+491701110001" && a[0].quelle === "global-dialer", a);
  await stand("waehlt", null); await stand("klingelt", 8801);
  ok("Es klingelt …", /Es klingelt/.test(await cga("anruf-stand").innerText()));
  await foto("6-klingelt");
  await stand("gespraech", 8801);
  await seite.waitForTimeout(2_300);
  ok("Im Gespräch läuft die Uhr", /^0:0[1-9]/.test(await cga("anruf-stand").innerText()), await cga("anruf-stand").innerText());
  ok("Der Satz zur Aufzeichnung steht auch im Gespräch", /Sag zuerst: „Dieses Gespräch wird/.test(await cga("pflichtsatz").innerText()));
  if (handy) ok("Handy: Das Telefon ist die kleine Leiste, der Lead bleibt lesbar", (await seite.locator(".ab-pille").count()) === 1 && (await seite.locator(".ab-flaeche").count()) === 0);
  else {
    const t = await seite.locator(".ab-flaeche.konsole").first().boundingBox();
    const r = await cga("anruf").boundingBox();
    ok("Das Telefon liegt links unten und verdeckt den Lead nicht", !!t && !!r && t.x + t.width <= r.x, { t, r });
  }
  await messen("Im Gespräch");
  await seite.getByRole("textbox", { name: "Mitschreiben" }).fill("Partner kommt am Mittwoch dazu.");
  if (!handy) {
    // Als Ereignis, nicht als Mausklick: Über dieser Zeile liegt gerade das Telefon — genau dort soll es liegen.
    await seite.locator('[data-key="k103"]').dispatchEvent("click");
    ok("Anderer Lead im Gespräch: oben steht, wer am Telefon ist", /Im Gespräch mit\s+Mia Muster/.test(await cga("amtelefon").innerText().catch(() => "")));
    ok("… Anrufen ist gesperrt, und „Überspringen“ gibt es im Gespräch nicht", !(await anrufen.isEnabled()) && (await cga("ueberspringen").count()) === 0);
    await foto("7-gespraech-anderer-lead");
    await seite.getByRole("button", { name: "Zurück dorthin" }).click();
    await seite.keyboard.press("n"); await seite.waitForTimeout(200);
    ok("N springt im Gespräch nicht weiter", /lead=k101/.test(seite.url()), seite.url());
  }

  // ── 4. Nachbereitung ──────────────────────────────────────────────────────
  // Ein fremdes Gespräch endet (Meldung ohne unsere Herkunft): Das darf die Seite nicht beeindrucken.
  await melden("fiaon-anruf-ende", { callId: 4712, firmaId: null, angebotId: null, personId: 1, nummer: "+491701110099", dauerSek: 20, verbunden: true, mitAufnahme: true, weg: "browser", quelle: null });
  ok("Das Ende eines fremden Gesprächs beendet unseres nicht", (await cga("nachbereitung").count()) === 0 && (await cga("anruf-stand").count()) === 1);
  // Jetzt ist auch das Telefon frei.
  await seite.evaluate(() => window.dispatchEvent(new CustomEvent("fiaon-auflegen")));
  await seite.waitForTimeout(300);
  ok("Danach räumt das Telefon seinen Platz", (await seite.locator(".ab-flaeche, .ab-pille").count()) === 0);
  await stand("bereit", null);
  await melden("fiaon-anruf-ende", { callId: 8801, firmaId: 101, angebotId: null, personId: null, nummer: "+491701110001", dauerSek: 252, verbunden: true, mitAufnahme: true, weg: "browser", quelle: "global-dialer" });
  await cga("nachbereitung").waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Am selben Platz: „Die KI schreibt mit …“, die Schnellwahl ist sofort da", /Die KI schreibt mit/.test(await cga("nachbereitung").innerText()) && (await cga("ergebnis").getByRole("button").count()) === 6);
  ok("Was im Gespräch mitgeschrieben wurde, steht in der Notiz", (await cga("notiz").inputValue()) === "Partner kommt am Mittwoch dazu.");
  await foto("8-ki-schreibt"); await messen("KI schreibt");
  await cga("ergebnis").getByRole("button", { name: "Rückruf …" }).click();
  await seite.getByRole("button", { name: "Tag und Uhrzeit …" }).click();
  await foto("9-rueckruf-wahl"); await messen("Rückruf-Wahl");
  ok("Rückruf: heute, morgen 10:00, in 3 Tagen, eigene Zeit", /Morgen 10:00[\s\S]*In 3 Tagen/.test(await cga("rueckruf-wahl").innerText()));
  await cga("ergebnis").getByRole("button", { name: "Rückruf …" }).click();
  await cga("notiz").fill("");
  lage.anruf = "fertig";
  await cga("uebernehmen").waitFor({ timeout: 9_000 }).catch(() => {});
  ok("Die KI ist fertig: EIN Hauptknopf „Übernehmen und weiter“", /Übernehmen und weiter/.test(await cga("uebernehmen").innerText().catch(() => "")));
  ok("Jeder Vorschlag trägt den Satz aus dem Gespräch", (await cga("nachbereitung").locator("q").count()) >= 2, String(await cga("nachbereitung").locator("q").count()));
  await foto("10-nachbereitung"); await ganz("10-nachbereitung-ganz"); await messen("Nachbereitung mit KI");
  await cga("mail").locator("summary").click();
  await cga("mail").getByRole("textbox", { name: "Betreff" }).fill("Unser Gespräch von heute");
  await cga("entwurf").click();
  await seite.getByText("Liegt als Entwurf in js@fiaon.com.").waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Mail: der bearbeitete Text geht als ENTWURF", lage.gesendet.some((g) => g.pfad.endsWith("/anruf/8801/entwurf") && g.body?.betreff === "Unser Gespräch von heute" && /Beispielrechnung/.test(g.body?.text)), lage.gesendet.at(-1));
  ok("… und „Übernehmen“ legt sie danach nicht noch einmal ab", (await cga("mail-haken").count()) === 0);
  await cga("mail").scrollIntoViewIfNeeded(); await foto("11-mail-entwurf"); await messen("Mail-Entwurf");
  await cga("uebernehmen").click();
  await cga("quittung").waitFor({ timeout: 4_000 }).catch(() => {});
  const u = lage.gesendet.find((g) => g.pfad.endsWith("/anruf/8801/uebernehmen"))?.body;
  ok("Übernehmen schickt Ergebnis, Notiz, Rückruf und Aufgaben", u?.ergebnis === "erreicht_interesse" && u?.rueckrufZeit === "14:00" && u?.rueckrufTag === tagIn(2) && u?.aufgaben?.length === 1, u);
  ok("… der Nächste steht da, darüber die Haken-Liste", !/lead=k101/.test(seite.url()) && (await cga("quittung").locator("li").count()) === 3 && (await cga("anruf").count()) === 1, seite.url());
  ok("… und es klingelt nicht von selbst", (await auftraege()).length === 1);
  ok("… genau EIN Entwurf, und niemand behauptet, die KI schreibe noch", lage.gesendet.filter((g) => g.pfad.endsWith("/anruf/8801/entwurf")).length === 1 && (await seite.getByText("Die KI schreibt noch").count()) === 0);
  await foto("12-naechster"); await messen("Nächster Lead");

  // ── 4b. Was die Gegenprüfung ergab: verworfene Zusagen, KI-Pause, Nacht ───
  for (const [art, name, satz] of [["offen", "16-zusage-offen", /Zusage verpasst[\s\S]*Er wollte eine Mail/], ["pause", "17-ki-pause", /Die KI macht gerade Pause/]] as const) {
    lage.anruf = art;
    await oeffne("?lead=k101&anruf=8801");
    await cga("nachbereitung").waitFor({ timeout: 5_000 }).catch(() => {});
    await seite.waitForTimeout(400);
    ok(art === "offen" ? "Verworfene Zusagen stehen als Sätze da" : "KI-Pause: Der Grund steht da, nicht „schreibt mit …“", satz.test(await cga("nachbereitung").innerText()) && !/Die KI schreibt mit/.test(await cga("nachbereitung").innerText()), await cga("nachbereitung").innerText());
    await cga("nachbereitung").scrollIntoViewIfNeeded(); await foto(name); await messen(name);
  }
  await oeffne("?lead=a7");
  ok("Nacht beim Lead: Die Karte warnt, „Trotzdem anrufen“ statt Enter", /Nacht/.test(await cga("nachts").innerText()) && /Trotzdem anrufen/.test(await cga("anrufen").innerText()));
  await foto("18-nacht"); await messen("Nacht");
  if (!handy) { await cga("ki-schalter").scrollIntoViewIfNeeded(); await foto("19-ki-schalter"); ok("Der Schalter steht unter der Liste und ist aus", !(await cga("ki-schalter").locator("input").isChecked())); }

  // ── 5. Schnellwahl, Leiste „wartet auf dich“ ──────────────────────────────
  lage.anruf = "laeuft";
  await oeffne("?lead=k101");
  for (let i = 0; i < 40 && !(await anrufen.isEnabled().catch(() => false)); i++) await seite.waitForTimeout(300);
  await seite.waitForTimeout(1_300);
  await anrufen.click(); await stand("klingelt", 8802);
  await melden("fiaon-anruf-ende", { callId: 8802, firmaId: 101, angebotId: null, personId: null, nummer: "+491701110001", dauerSek: 0, verbunden: false, mitAufnahme: false, weg: "browser", quelle: "global-dialer" });
  await cga("nachbereitung").waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Nicht abgenommen: nie „Die KI schreibt mit“", !/KI schreibt/.test(await cga("nachbereitung").innerText()));
  await cga("ergebnis").getByRole("button", { name: "Mailbox" }).click();
  await cga("quittung").waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Ein Tipp auf „Mailbox“ speichert und springt weiter", lage.gesendet.some((g) => g.pfad.endsWith("/anruf/8802/ergebnis") && g.body?.ergebnis === "mailbox") && !/lead=k101/.test(seite.url()), seite.url());
  lage.offen = [{ callId: 8801, key: "k101", titel: "Mia Muster", am: new Date(Date.now() - 600_000).toISOString(), ergebnis: null }, { callId: 8803, key: "k103", titel: "Erika Beispiel", am: new Date(Date.now() - 1_500_000).toISOString(), ergebnis: "erreicht_interesse" }];
  lage.anruf = "fertig"; lage.liste = "luecke";
  await oeffne(handy ? "" : "?lead=k102");
  ok("Leiste oben: „2 Gespräche warten auf dich“", /2 Gespräche warten auf dich/.test(await cga("wartet").innerText().catch(() => "")));
  ok("Was beim Laden fehlte, steht ehrlich da", (await seite.getByText("Gerade nicht geladen: die Termine.").count()) === 1);
  await foto("13-wartet-auf-dich"); await messen("Wartet auf dich");
  await cga("wartet").getByRole("button", { name: /Mia Muster/ }).click();
  ok("Ein Klick darauf öffnet genau dieses Gespräch", /lead=k101&anruf=8801/.test(seite.url()) && (await cga("uebernehmen").waitFor({ timeout: 6_000 }).then(() => true).catch(() => false)), seite.url());

  // Diesmal ohne die Mail zu öffnen: Der Haken steht schon, „Übernehmen“ legt den Entwurf mit ab — auch wenn Gmail erst beim zweiten Mal mag.
  ok("Mail vorbereitet: der Haken ist gesetzt und sichtbar, ohne aufzuklappen", await cga("mail-haken").isChecked());
  lage.gesendet.length = 0; lage.mailFehler = true;
  await seite.route("**/api/fiaon/chef/global-anrufen/anruf/8801", (r) => antwort(r, anrufAntwort(8801, lage.gesendet.some((g) => g.pfad.endsWith("/uebernehmen")) ? "uebernommen" : "fertig")));
  await cga("uebernehmen").click();
  await cga("naechster").waitFor({ timeout: 5_000 }).catch(() => {});
  ok("Gmail streikt: alles andere ist eingetragen, er bleibt hier und liest warum", /Eingetragen\. Nur der Mail-Entwurf ging nicht: Gmail antwortet gerade nicht\./.test(await cga("nachbereitung").innerText()) && /lead=k101/.test(seite.url()), await cga("nachbereitung").innerText());
  ok("… der Kopf sagt es sofort", /Fast erledigt/.test(await cga("nachbereitung").locator("h3").innerText()));
  await foto("13-mail-ging-nicht"); await messen("Mail ging nicht");
  lage.mailFehler = false;
  ok("… die Mail steht schon offen da", await cga("entwurf").isVisible());
  await cga("entwurf").click();
  await seite.getByText("Mail liegt als Entwurf in Gmail").waitFor({ timeout: 4_000 }).catch(() => {});
  ok("… beim zweiten Mal klappt es, ohne noch einmal zu buchen", lage.gesendet.filter((g) => g.pfad.endsWith("/uebernehmen")).length === 1 && lage.gesendet.filter((g) => g.pfad.endsWith("/entwurf")).length === 2 && (await seite.getByText("Mail liegt als Entwurf in Gmail").count()) === 1);

  // ── 6. Leere Reihe und Fehler ─────────────────────────────────────────────
  lage.offen = []; lage.liste = "leer";
  await seite.evaluate(() => window.sessionStorage.clear());
  await oeffne("");
  ok("Leere Reihe: ein ruhiger Satz, kein leeres Blatt", handy ? /Niemand ist gerade dran/.test(await cga("liste").innerText()) : /Alles geschafft/.test(await cga("leer").innerText().catch(() => "")));
  await foto("14-leere-reihe"); await messen("Leere Reihe");
  lage.liste = "fehler";
  await oeffne("");
  ok("Fehler: Grund und „Nochmal versuchen“", /ließen sich gerade nicht laden/.test(await cga("fehler").innerText().catch(() => "")) && (await seite.getByRole("button", { name: "Nochmal versuchen" }).count()) >= 1);
  await foto("15-fehler"); await messen("Fehler");
  lage.liste = "voll";
  await seite.getByRole("button", { name: "Nochmal versuchen" }).first().click();
  ok("… und danach ist die Reihe wieder da", await seite.locator('[data-cga="zeile"]').first().waitFor({ timeout: 5_000 }).then(() => true).catch(() => false));

  ok("Nichts wurde gesendet, was hinausgeht (nur Ergebnis, Entwurf, Website, Gültigkeit, „liegt vor mir“)", lage.gesendet.filter((g) => g.pfad.startsWith("/chef/")).every((g) => /\/(ergebnis|uebernehmen|entwurf|website|gueltigkeit|offen)$/.test(g.pfad) || g.pfad === "/chef/office-sitzung"), lage.gesendet.map((g) => g.pfad));
  ok("Keine Fehler in der Konsole", konsole.length === 0, konsole.slice(0, 3));
  await kontext.close();
}

async function main(): Promise<void> {
  if (!existsSync(path.join(DIST, "index.html"))) throw new Error(`Kein Build unter ${DIST} — erst vite build.`);
  mkdirSync(BILDER, { recursive: true });
  const server = createServer((req, res) => {
    const pfad = decodeURIComponent(String(req.url || "/").split("?")[0]);
    let datei = path.join(DIST, pfad);
    if (!datei.startsWith(DIST) || !existsSync(datei) || statSync(datei).isDirectory()) datei = path.join(DIST, "index.html");
    res.writeHead(200, { "Content-Type": TYPEN[path.extname(datei)] ?? "application/octet-stream" });
    res.end(readFileSync(datei));
  });
  server.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", () => r()));
  const basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  try {
    if (process.env.PRUEF_NUR !== "handy") await lauf(browser, basis, false);
    if (process.env.PRUEF_NUR !== "rechner") await lauf(browser, basis, true);
  } finally { await browser.close(); server.close(); }
  console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot · Bilder: ${BILDER}`);
  process.exit(rot === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
