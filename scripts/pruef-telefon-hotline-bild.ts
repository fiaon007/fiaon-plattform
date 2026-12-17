// ═══════════════════════════════════════════════════════════════════════════
// BROWSERTEST E-585 — die neuen Bedienknöpfe FINDEN und DRÜCKEN
//
// Ohne Datenbank, ohne Twilio, ohne echte Anrufe: Die gebaute Oberfläche
// (vite build) wird von einem kleinen Server ausgeliefert, und JEDE Anfrage an
// /api/** beantwortet eine Attrappe (page.route). Geprüft wird, was ein Mensch
// sieht und anklickt:
//   1. Profil › „Dein Handy": Nummer eintragen, speichern, Antwort sehen.
//   2. Telefon › „Leitungstest": Knopf drücken, Ergebnissatz sehen.
//   3. Telefon › „Über mein Handy anrufen": Knopf drücken → „Dein Handy
//      klingelt …" → „Das Gespräch läuft über dein Handy" → Ergebnis-Schritt.
// Aufruf: PRUEF_DIST=<vite-outDir> npx tsx scripts/pruef-telefon-hotline-bild.ts
// ═══════════════════════════════════════════════════════════════════════════
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { chromium, type Route } from "playwright";

const DIST = process.env.PRUEF_DIST || path.resolve("dist/public");
const BILDER = process.env.PRUEF_BILDER || path.resolve("reports/pruef-hotline-bilder");

let gruen = 0;
let rot = 0;
function ok(name: string, bedingung: boolean, hinweis = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); }
  else { rot++; console.log(`  ROT   ${name}${hinweis ? `  → ${hinweis}` : ""}`); }
}

const TYPEN: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json",
  ".wav": "audio/wav", ".mp4": "video/mp4", ".webm": "video/webm", ".ico": "image/x-icon",
};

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

  // ── Die Attrappen ─────────────────────────────────────────────────────────
  const gesendet: { pfad: string; body: any }[] = [];
  let lageZaehler = 0;
  const antwort = (route: Route, json: unknown, status = 200) =>
    route.fulfill({ status, contentType: "application/json", body: JSON.stringify(json) });
  const attrappe = async (route: Route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/fiaon/, "");
    let body: any = null;
    try { body = req.postDataJSON(); } catch { body = req.postData(); }
    if (req.method() === "POST") gesendet.push({ pfad: p, body });
    if (p === "/agent/me") return antwort(route, { ok: true, agent: { name: "Prüf Stand", email: "pruef@fiaon.invalid", rolle: "agent" } });
    if (p === "/agent/onboarding") return antwort(route, { ok: true, status: { complete: true } });
    if (p === "/agent/profile") return antwort(route, { ok: true, profile: { name: "Prüf Stand", email: "pruef@fiaon.invalid", phone: null, avatar: null, hasBank: false } });
    if (p === "/agent/profile/phone") {
      const roh = String(body?.phone || "");
      return roh.replace(/\D/g, "").endsWith("1701234567")
        ? antwort(route, { ok: true, phone: "+491701234567" })
        : antwort(route, { ok: false, error: "Bitte eine deutsche, österreichische oder Schweizer Handynummer eintragen, z. B. +49 170 1234567." }, 400);
    }
    if (p === "/telefon/stand") {
      return antwort(route, { ok: true, bereit: true, abgeschaltet: false, hinweis: "", maxMinuten: 60, offene: [], testkonto: false, agentId: 5, handy: "+491701234567", kontingent: null });
    }
    // Der Wochenplan ist vollständig — sonst legt sich die Erinnerung „Deine Verfügbarkeit fehlt" über alles.
    if (p === "/agent/arbeitszeiten") return antwort(route, { ok: true, bloecke: [{ wochentag: 1, von: "09:00", bis: "18:00" }], stundenProWoche: 40, vollstaendig: true });
    if (p === "/telefon/richtlinie") return antwort(route, { ok: true, offen: false, hinweisSatz: "Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet." });
    if (p === "/telefon/wem") return antwort(route, { ok: true, nummer: "+491701112223", waehlbar: true, person: { id: 1, name: "Erika Beispiel" }, mehrdeutig: false, anzeige: "Du rufst Erika Beispiel an" });
    if (p === "/telefon/ausweis") {
      if (body?.weg === "handy") {
        return antwort(route, { ok: true, weg: "handy", callId: 4711, nummer: "+491701112223", maxMinuten: 60, handyEnde: "567",
          anruftPerson: { id: 1, name: "Erika Beispiel", ref: null }, anzeige: "", mehrdeutig: false, zuordnungPflicht: false });
      }
      // Kein Browser-Gerät im Prüfstand: Der Ausweis wird verweigert (keine Verbindung zu Twilio).
      return antwort(route, { ok: false, error: "Attrappe: kein Twilio im Prüfstand." }, 503);
    }
    if (p === "/telefon/4711/lage") {
      lageZaehler += 1;
      const stand = lageZaehler <= 2 ? { status: "gewaehlt", angenommen: null }
        : lageZaehler <= 4 ? { status: "laeuft", angenommen: null }
        : lageZaehler <= 6 ? { status: "laeuft", angenommen: "mensch" }
        : { status: "beendet", angenommen: "mensch" };
      return antwort(route, { ok: true, dauer: null, grund: null, ...stand });
    }
    if (p === "/telefon/leitungstest") return antwort(route, { ok: false, error: "Attrappe: Im Prüfstand gibt es keinen echten Leitungstest." }, 503);
    if (req.method() === "GET" && /\/(liste|treffer|offene|zeilen|eintraege|aufgaben)/.test(p)) return antwort(route, { ok: true, liste: [], treffer: [], zeilen: [] });
    return antwort(route, { ok: true });
  };

  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  // PRUEF_HANDY=1: dieselben Schritte in Handygröße (390 × 844) — das Telefon ist dort Vollbild.
  const handyAnsicht = process.env.PRUEF_HANDY === "1";
  const kontext = await browser.newContext({
    viewport: handyAnsicht ? { width: 390, height: 844 } : { width: 1280, height: 860 },
    permissions: ["microphone"], isMobile: handyAnsicht, hasTouch: handyAnsicht,
  });
  const seite = await kontext.newPage();
  await seite.route("**/api/**", attrappe);
  // ── 1. Profil › Dein Handy ────────────────────────────────────────────────
  console.log("\n1. Profil › „Dein Handy“");
  await seite.goto(`${basis}/agent/more/profil`, { waitUntil: "domcontentloaded" });
  const handyFeld = seite.getByRole("textbox", { name: "Deine Handynummer" });
  const da = await handyFeld.waitFor({ timeout: 20_000 }).then(() => true).catch(() => false);
  ok("Feld „Deine Handynummer“ ist da", da);
  // Überlagerungen (Einführung, Rundgang) schließen, falls offen.
  for (let i = 0; i < 4; i++) {
    const zu = seite.getByRole("button", { name: /überspringen|schließen|später|verstanden/i }).first();
    if (await zu.isVisible().catch(() => false)) await zu.click().catch(() => {}); else break;
  }
  await seite.screenshot({ path: path.join(BILDER, "1-profil-handy.png"), fullPage: false });
  ok("Erklärung „Hotline“ steht im Block", (await seite.getByText(/Ruft ein Kunde die FIAON-Hotline an/i).count()) > 0);
  ok("Leeres Feld ohne gespeicherte Nummer: Knopf gesperrt (nichts zu entfernen)",
    await seite.getByRole("button", { name: /Handynummer speichern/i }).isDisabled().catch(() => false));
  await handyFeld.fill("0170 1234567");
  await seite.getByRole("button", { name: /Handynummer speichern/i }).click();
  await seite.getByText("Handynummer gespeichert").waitFor({ timeout: 8_000 }).catch(() => {});
  ok("Speichern meldet „Handynummer gespeichert“", (await seite.getByText("Handynummer gespeichert").count()) > 0);
  ok("Gespeichert wird die eingetippte Nummer", gesendet.some((g) => g.pfad === "/agent/profile/phone" && g.body?.phone === "0170 1234567"));
  ok("Das Feld zeigt danach die Nummer mit Ländervorwahl", (await handyFeld.inputValue()) === "+491701234567", await handyFeld.inputValue());

  // ── 2. Telefon › Leitungstest ─────────────────────────────────────────────
  console.log("\n2. Telefon › „Leitungstest“");
  await seite.getByRole("button", { name: "Telefon öffnen" }).click();
  const test = seite.getByRole("button", { name: /^Leitungstest$/ });
  ok("Knopf „Leitungstest“ ist da", await test.waitFor({ timeout: 10_000 }).then(() => true).catch(() => false));
  await test.click();
  const satz = seite.locator('[data-fiaon="leitungstest-ergebnis"]');
  await satz.waitFor({ timeout: 8_000 }).catch(() => {});
  ok("Sofort nach dem Klick: „Leitungstest läuft …“", /läuft/.test(await satz.innerText().catch(() => "")), await satz.innerText().catch(() => "—"));
  // Erst warten, dann messen: das Endergebnis (hier die Absage der Attrappe) muss den Zwischenstand ersetzen.
  for (let i = 0; i < 40 && /läuft/.test(await satz.innerText().catch(() => "läuft")); i++) await seite.waitForTimeout(200);
  ok("Danach steht das Ergebnis da (hier: die Absage des Servers)", /Attrappe/.test(await satz.innerText().catch(() => "")), await satz.innerText().catch(() => "—"));
  ok("Der Leitungstest wurde beim Server angefragt", gesendet.some((g) => g.pfad === "/telefon/leitungstest"));
  await seite.screenshot({ path: path.join(BILDER, "2-telefon-knoepfe.png") });

  // ── 3. Telefon › Über mein Handy anrufen ──────────────────────────────────
  console.log("\n3. Telefon › „Über mein Handy anrufen“");
  await seite.getByRole("textbox", { name: "Rufnummer" }).fill("+49 170 1112223");
  const handyKnopf = seite.getByRole("button", { name: "Über mein Handy anrufen" });
  ok("Knopf „Über mein Handy anrufen“ ist da und frei", await handyKnopf.isEnabled().catch(() => false));
  await handyKnopf.click();
  ok("Der Server bekam weg=handy mit der Nummer",
    gesendet.some((g) => g.pfad === "/telefon/ausweis" && g.body?.weg === "handy" && String(g.body?.nummer).includes("1112223")));
  const stand = seite.locator('[data-fiaon="bruecke-stand"]');
  await stand.waitFor({ timeout: 6_000 }).catch(() => {});
  ok("Anzeige „Dein Handy klingelt (…567). Nimm ab und drück die 1.“", /Dein Handy klingelt \(…567\)\. Nimm ab und drück die 1\./.test(await stand.innerText().catch(() => "")), await stand.innerText().catch(() => "—"));
  await seite.screenshot({ path: path.join(BILDER, "3-handy-klingelt.png") });
  await seite.getByText(/Das Gespräch läuft über dein Handy/).waitFor({ timeout: 15_000 }).catch(() => {});
  ok("Danach: „Das Gespräch läuft über dein Handy“ mit Uhr", (await seite.getByText(/Das Gespräch läuft über dein Handy/).count()) > 0);
  await seite.screenshot({ path: path.join(BILDER, "4-handy-gespraech.png") });
  await seite.getByText("Wie lief es?").first().waitFor({ timeout: 12_000 }).catch(() => {});
  ok("Nach dem Auflegen: Ergebnis-Schritt „Wie lief es?“", (await seite.getByText("Wie lief es?").count()) > 0);
  await seite.screenshot({ path: path.join(BILDER, "5-ergebnis.png") });
  const nurEine = await seite.locator("[data-ansicht]").count();
  ok("Nur eine Hauptansicht gleichzeitig", nurEine <= 1, String(nurEine));

  await browser.close();
  server.close();
  console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot · Bilder: ${BILDER}`);
  process.exit(rot === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
