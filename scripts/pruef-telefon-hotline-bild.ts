// ═══════════════════════════════════════════════════════════════════════════
// BROWSERTEST E-585 — die neuen Bedienknöpfe FINDEN und DRÜCKEN
//
// Ohne Datenbank, ohne Twilio, ohne echte Anrufe: Die gebaute Oberfläche
// (vite build) wird von einem kleinen Server ausgeliefert, und JEDE Anfrage an
// /api/** beantwortet eine Attrappe (page.route). Geprüft wird, was ein Mensch
// sieht und anklickt:
//   1. Profil › „Dein Handy": Nummer eintragen, speichern, Antwort sehen.
//   2. Telefon › „Leitungstest": Knopf drücken, Ergebnissatz sehen.
//   3. Telefon › „Über mein Handy": Knopf drücken → „Dein Handy klingelt …"
//      → „Das Gespräch läuft über dein Handy" → nach dem Auflegen SOFORT
//      wieder wählbar, nur eine freiwillige Karte „Letztes Gespräch"
//      (E-585 Nachtrag 3: kein Pflicht-Ergebnis mehr).
//   4. Anrufliste „Zuletzt": verpasster Anruf rot, Tipp füllt die Nummer,
//      der grüne Hörer ruft zurück.
//   5. Eingehender Anruf: Klingelfenster (am Handy unten), Annehmen,
//      Gesprächsansicht, Auflegen → wieder bereit.
//   6. Handy: kein seitliches Rollen, grüner Knopf ohne Rollen sichtbar,
//      keine Schrift unter 13 px im Telefon.
// Aufruf: PRUEF_DIST=<vite-outDir> npx tsx scripts/pruef-telefon-hotline-bild.ts
// ═══════════════════════════════════════════════════════════════════════════
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { chromium, type Route } from "playwright";

// path.resolve glättet doppelte Schrägstriche ($TMPDIR endet am Mac auf „/") — sonst
// scheitert der startsWith-Vergleich unten und jede Datei käme als index.html zurück.
const DIST = path.resolve(process.env.PRUEF_DIST || "dist/public");
const BILDER = process.env.PRUEF_BILDER || path.resolve("reports/pruef-hotline-bilder");
/** Vorsilbe der Bilder, z. B. „v3-handy-" (Abnahme-Ordner). */
const VOR = process.env.PRUEF_VORSILBE || "";

let gruen = 0;
let rot = 0;
const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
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
  // ── 0. E-585 Nachtrag 9: Halten — Justin 18.12.: „Ich will den Kunden weiter hören, der Kunde soll mich nicht hören.“
  console.log("\n0. Halten (Quelltext + Datei)");
  {
    const halten = readFileSync(path.resolve("client/src/lib/fiaon-halten.ts"), "utf8");
    const telefon = readFileSync(path.resolve("client/src/components/Softphone.tsx"), "utf8");
    ok("Beim Halten bleibt der Kunde hörbar (keine Fernspur stumm)", !/getAudioTracks|enabled\s*=\s*!an/.test(halten) && !/getRemoteStream\?\.\(\)/.test(telefon.slice(telefon.indexOf("const haltenUmschalten"), telefon.indexOf("const haltenUmschalten") + 1200)));
    ok("… das Mikrofon geht zu (Regler auf 0)", /blenden\(this\.mikRegler, 0/.test(halten));
    ok("Die FIAON-Warteschleife liegt im Build (DE + EN, neue Fassung)", existsSync(path.join(DIST, "ton/halten_de_v2.mp3")) && existsSync(path.join(DIST, "ton/halten_en_v2.mp3")) && /halten_\$\{sprache\}_v2\.mp3/.test(halten));
  }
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
    if (p === "/agent/me") return antwort(route, { ok: true, agent: { id: 5, name: "Prüf Stand", email: "pruef@fiaon.invalid", rolle: "agent" } });
    // Chefbüro (E-585 Nachtrag 4): dieselbe Person ist im Chefbüro angemeldet.
    if (p === "/chef/status") return antwort(route, { ok: true, angemeldet: true, stufe: "inhaber", agentId: 5, name: "Prüf Stand", titel: null, quelle: "chef" });
    if (p === "/agent/onboarding") return antwort(route, { ok: true, status: { complete: true } });
    if (p === "/agent/profile") return antwort(route, { ok: true, profile: { name: "Prüf Stand", email: "pruef@fiaon.invalid", phone: null, avatar: null, hasBank: false } });
    if (p === "/agent/profile/phone") {
      const roh = String(body?.phone || "");
      return roh.replace(/\D/g, "").endsWith("1701234567")
        ? antwort(route, { ok: true, phone: "+491701234567" })
        : antwort(route, { ok: false, error: "Bitte deine Handynummer mit Ländervorwahl eintragen (Deutschland, Österreich, Schweiz, USA oder Großbritannien), z. B. +49 170 1234567." }, 400);
    }
    if (p === "/telefon/stand") {
      // Die Anrufliste: Fantasie-Daten (kein Kunde, keine echte Nummer).
      const jetzt = Date.now();
      const vor = (min: number) => new Date(jetzt - min * 60_000).toISOString();
      const zuletzt = [
        { id: 901, richtung: "eingehend", nummer: "+491701110001", name: "Beispiel Handel GmbH", personId: null, beginn: vor(12), dauer: null, status: "verpasst", nachricht: true },
        { id: 902, richtung: "ausgehend", nummer: "+491701112223", name: "Erika Beispiel", personId: 1, beginn: vor(48), dauer: 134, status: "beendet", nachricht: false },
        { id: 903, richtung: "eingehend", nummer: "+436601234500", name: null, personId: null, beginn: vor(95), dauer: 312, status: "beendet", nachricht: false },
        { id: 904, richtung: "ausgehend", nummer: "+41791234500", name: "Max Muster", personId: 2, beginn: vor(60 * 26), dauer: null, status: "beendet", nachricht: false },
        { id: 905, richtung: "eingehend", nummer: "+491701110009", name: null, personId: null, beginn: vor(60 * 30), dauer: null, status: "verpasst", nachricht: false },
        { id: 906, richtung: "ausgehend", nummer: "+491701110010", name: "Muster Bau AG", personId: 3, beginn: vor(60 * 72), dauer: 61, status: "beendet", nachricht: false },
      ];
      return antwort(route, { ok: true, bereit: true, abgeschaltet: false, hinweis: "", maxMinuten: 60, offene: [], zuletzt, testkonto: false, agentId: 5, handy: "+491701234567", kontingent: null });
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
    // E-595: Kundensuche fürs Zuordnen und das Zuordnen selbst.
    if (p === "/telefon/suche" && new URL(req.url()).searchParams.get("waehlen") === "1") {
      // E-585 Nachtrag 9: Namenssuche im Wählfeld — Treffer ohne Nummer darf das Telefon nicht zeigen.
      return antwort(route, { ok: true, treffer: [
        { personId: 77, name: "Karl Beispiel", nummer: "+4915112345678", art: "Kunde" },
        { personId: 78, name: "Karla Global", nummer: "+17865550100", art: "Global-Klient" },
        { personId: 79, name: "Ohne Nummer Beispiel", nummer: "", art: "Kunde" },
        { personId: null, firmaId: 5, name: "Karlsson GmbH · Frau Beispiel", nummer: "+4930123456", art: "Firma" },
      ] });
    }
    if (p === "/telefon/suche") return antwort(route, { ok: true, treffer: [{ personId: 77, name: "Karl Beispiel", nummer: "" }] });
    // E-585 Nachtrag 9: Absender mit Preis (Werte wie die echten Twilio-Preise vom 18.12. für ein deutsches Handy).
    if (p === "/telefon/absender") return antwort(route, { ok: true, nummer: "+4915112345678", empfohlen: "+498941434379", liste: [
      { tel: "+498941434379", anzeige: "+49 89 41434379", land: "DE", landDe: "Deutschland", preis: 0.042 },
      { tel: "+442045382727", anzeige: "+44 20 4538 2727", land: "GB", landDe: "UK · London", preis: 0.042 },
      { tel: "+17864225549", anzeige: "+1 786 422 5549", land: "US", landDe: "USA · Miami", preis: 0.3763 },
      { tel: "+19516182692", anzeige: "+1 951 618 2692", land: "US", landDe: "USA · Kalifornien", preis: 0.3763 },
    ] });
    if (/^\/telefon\/\d+\/zuordnen$/.test(p)) return antwort(route, { ok: true, name: "Karl Beispiel", ref: "FIAON-PRUEF-0001", inAkte: true, meldung: "Zugeordnet — das Gespräch steht jetzt in der Akte." });
    // E-585 Nachtrag 9 (Teil 2): Weiterleiten
    if (p === "/telefon/kollegen") return antwort(route, { ok: true, kollegen: [
      { agentId: 7, name: "Zweite Beispiel", frei: true }, { agentId: 8, name: "Dritte Beispiel", frei: false } ] });
    if (p === "/telefon/4712/weiterleiten") return antwort(route, body?.an === 7 ? { ok: true, name: "Zweite Beispiel" } : { ok: false, error: "Attrappe: falscher Kollege" }, body?.an === 7 ? 200 : 409);
    // Wie ein echter Server: kurz warten — sonst ist der Zwischenstand „läuft …“ weg, bevor der Test ihn liest (wackelte 2 von 4 Läufen).
    if (p === "/telefon/leitungstest") { await warte(400); return antwort(route, { ok: false, error: "Attrappe: Im Prüfstand gibt es keinen echten Leitungstest." }, 503); }
    if (req.method() === "GET" && /\/(liste|treffer|offene|zeilen|eintraege|aufgaben)/.test(p)) return antwort(route, { ok: true, liste: [], treffer: [], zeilen: [] });
    return antwort(route, { ok: true });
  };

  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  // PRUEF_HANDY=1: dieselben Schritte in Handygröße (390 × 844) — das Telefon ist dort Vollbild.
  const handyAnsicht = process.env.PRUEF_HANDY === "1";
  // PRUEF_HANDY_GROESSE=360x740 (oder 375x812): andere Handygrößen.
  const [breite, hoehe] = String(process.env.PRUEF_HANDY_GROESSE || "390x844").split("x").map(Number);
  const kontext = await browser.newContext({
    viewport: handyAnsicht ? { width: breite, height: hoehe } : { width: 1280, height: 860 },
    permissions: ["microphone"], isMobile: handyAnsicht, hasTouch: handyAnsicht,
  });
  // Rundgänge gelten als gesehen — sonst legt sich die Erklärung über die Knöpfe, die hier geprüft werden.
  await kontext.addInitScript(() => {
    const roh = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k: string) { return String(k).startsWith("fiaon_rundgang_") ? "ja" : roh.call(this, k); };
  });
  const seite = await kontext.newPage();
  // Seitenfehler sichtbar machen: Ein weißer Bildschirm ohne Grund ist kein Befund.
  const seitenFehler: string[] = [];
  seite.on("pageerror", (e) => { seitenFehler.push(String(e).slice(0, 300)); console.log("  SEITENFEHLER:", String(e).slice(0, 300)); });
  await seite.route("**/api/**", attrappe);
  // ── 1. Profil › Dein Handy ────────────────────────────────────────────────
  console.log("\n1. Profil › „Dein Handy“");
  await seite.goto(`${basis}/agent/more/profil`, { waitUntil: "domcontentloaded" });
  const handyFeld = seite.getByRole("textbox", { name: "Deine Handynummer" });
  const da = await handyFeld.waitFor({ timeout: 20_000 }).then(() => true).catch(() => false);
  ok("Feld „Deine Handynummer“ ist da", da);
  if (!da) console.log("  SEITE:", (await seite.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 600));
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

  // ── 2. Telefon › Bereit: Anrufliste und Leitungstest ──────────────────────
  console.log("\n2. Telefon › Bereit (Anrufliste) und „Leitungstest“");
  await seite.getByRole("button", { name: "Telefon öffnen" }).click();
  const test = seite.getByRole("button", { name: /^Leitungstest$/ });
  ok("Knopf „Leitungstest“ ist da", await test.waitFor({ timeout: 10_000 }).then(() => true).catch(() => false));
  const liste = seite.locator("section.fi-tel-liste");
  ok("Anrufliste „Zuletzt“ ist da", await liste.waitFor({ timeout: 6_000 }).then(() => true).catch(() => false));
  ok("… mit fünf Zeilen (Rest hinter „Alle 6 zeigen“)", (await liste.locator("li").count()) === 5, String(await liste.locator("li").count()));
  ok("… der verpasste Anruf steht rot markiert", (await liste.locator('li[data-verpasst="1"]').count()) >= 1);
  ok("… mit „Nachricht“, wenn eine Mailbox-Nachricht da ist", /Nachricht/.test(await liste.locator("li").first().innerText().catch(() => "")));
  ok("… und „heute“ als Zeitangabe", /heute \d{2}:\d{2}/.test(await liste.locator("li").first().innerText().catch(() => "")));
  ok("Kein Zähler „ohne Ergebnis“ mehr", (await seite.getByText(/ohne Ergebnis/i).count()) === 0);
  ok("Der grüne Knopf drängelt nicht mit „Erst Sprechprobe“", (await seite.getByText("Erst Sprechprobe").count()) === 0);
  if (handyAnsicht) {
    await seite.waitForTimeout(700); // das Telefon gleitet herein — erst danach messen
    const ueberlauf = await seite.evaluate(() => {
      const el = document.scrollingElement!;
      const inhalt = document.querySelector(".ab-inhalt") as HTMLElement | null;
      return { seite: el.scrollWidth - window.innerWidth, telefon: inhalt ? inhalt.scrollWidth - inhalt.clientWidth : 0 };
    });
    ok("Handy: kein seitliches Rollen (Seite und Telefon)", ueberlauf.seite <= 0 && ueberlauf.telefon <= 0, JSON.stringify(ueberlauf));
    const fl = await seite.locator(".ab-flaeche").boundingBox();
    ok("Handy: das Telefon füllt den ganzen Bildschirm", !!fl && fl.y <= 1 && fl.height >= hoehe - 4, JSON.stringify(fl));
    await seite.getByRole("textbox", { name: "Rufnummer" }).fill("+49 170 1112223");
    const gruen = await seite.locator("button.fi-tel-gruen").boundingBox();
    ok("Handy: grüner Anrufknopf ohne Rollen sichtbar", !!gruen && gruen.y + gruen.height <= hoehe, JSON.stringify(gruen));
    const tasten = await seite.locator(".fi-tel .fi-tast-taste").first().boundingBox();
    ok("Handy: Tasten 52–60 px hoch", !!tasten && tasten.height >= 52 && tasten.height <= 60, JSON.stringify(tasten));
    const klein = await seite.evaluate(() => {
      const wurzel = document.querySelector(".ab-flaeche");
      if (!wurzel) return ["keine Bühne"];
      const funde: string[] = [];
      wurzel.querySelectorAll("*").forEach((el) => {
        const h = el as HTMLElement;
        const eigenerText = Array.from(h.childNodes).some((n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0);
        if (!eigenerText || !h.offsetParent) return;
        const gr = parseFloat(getComputedStyle(h).fontSize);
        if (gr < 12.95) funde.push(`${h.className || h.tagName}: ${gr}px „${(h.textContent || "").trim().slice(0, 24)}“`);
      });
      return funde;
    });
    ok("Handy: keine Schrift unter 13 px im Telefon", klein.length === 0, klein.slice(0, 6).join(" | "));
    await seite.getByRole("textbox", { name: "Rufnummer" }).fill("");
  }
  await seite.waitForTimeout(700);
  await seite.screenshot({ path: path.join(BILDER, `${VOR}1-bereit-anrufliste.png`) });
  await test.click();
  const satz = seite.locator('[data-fiaon="leitungstest-ergebnis"]');
  await satz.waitFor({ timeout: 8_000 }).catch(() => {});
  ok("Sofort nach dem Klick: „Leitungstest läuft …“", /läuft/.test(await satz.innerText().catch(() => "")), await satz.innerText().catch(() => "—"));
  // Erst warten, dann messen: das Endergebnis (hier die Absage der Attrappe) muss den Zwischenstand ersetzen.
  for (let i = 0; i < 40 && /läuft/.test(await satz.innerText().catch(() => "läuft")); i++) await seite.waitForTimeout(200);
  ok("Danach steht das Ergebnis da (hier: die Absage des Servers)", /Attrappe/.test(await satz.innerText().catch(() => "")), await satz.innerText().catch(() => "—"));
  ok("Der Leitungstest wurde beim Server angefragt", gesendet.some((g) => g.pfad === "/telefon/leitungstest"));

  // ── 2b. E-585 Nachtrag 11: Telefon verschieben (nur am Rechner) ────────────
  if (!handyAnsicht) {
    console.log("\n2b. Telefon verschieben");
    const flaeche = seite.locator(".ab-flaeche").first();
    const griff = seite.locator(".fi-tel-statuszeile").first();
    const vor = await flaeche.boundingBox();
    const g = await griff.boundingBox();
    if (vor && g) {
      const sx = g.x + 30, sy = g.y + g.height / 2;
      await seite.mouse.move(sx, sy);
      await seite.mouse.down();
      await seite.mouse.move(sx - 120, sy + 60, { steps: 8 });
      await seite.mouse.move(sx - 240, sy + 120, { steps: 8 });
      await seite.mouse.up();
    }
    const nach = await flaeche.boundingBox();
    ok("An der Statuszeile ziehen verschiebt das Telefon", !!vor && !!nach && Math.abs((vor.x - nach.x) - 240) <= 12 && Math.abs((nach.y - vor.y) - 120) <= 12, JSON.stringify({ vor, nach }));
    ok("… die Stelle wird gemerkt", await seite.evaluate(() => !!localStorage.getItem("fiaon-tel-pos")));
    await seite.screenshot({ path: path.join(BILDER, `${VOR}2b-verschoben.png`) });
    await griff.dblclick({ position: { x: 30, y: 10 } });
    await seite.waitForTimeout(700); // es gleitet sanft zurück
    const zurueck = await flaeche.boundingBox();
    ok("Doppelklick auf die Zeile → zurück an den Standardplatz", !!vor && !!zurueck && Math.abs(zurueck.x - vor.x) <= 4 && Math.abs(zurueck.y - vor.y) <= 4
      && await seite.evaluate(() => !localStorage.getItem("fiaon-tel-pos")), JSON.stringify({ vor, zurueck }));
  }

  // ── 3a. E-585 Nachtrag 9: Namen suchen, Absender wählen ────────────────────
  console.log("\n3a. Namen suchen, Absender wählen");
  const feld = seite.getByRole("textbox", { name: "Rufnummer" });
  await feld.fill("Karl");
  const suchZeilen = seite.locator('[data-fiaon="tel-suche"] .fi-tel-suche-zeile');
  await suchZeilen.first().waitFor({ timeout: 6_000 }).catch(() => {});
  ok("Namen tippen zeigt Treffer mit Nummer (Kunde, Global-Klient, Firma)", (await suchZeilen.count()) === 3, String(await suchZeilen.count()));
  ok("… mit Art-Marke (Global-Klient, Firma)", (await seite.locator(".fi-tel-suche-art", { hasText: "Global-Klient" }).count()) === 1
    && (await seite.locator(".fi-tel-suche-art", { hasText: "Firma" }).count()) === 1);
  ok("Treffer ohne Telefonnummer erscheinen nicht", (await seite.getByText("Ohne Nummer Beispiel").count()) === 0);
  ok("Mit Buchstaben im Feld ist der Anrufknopf gesperrt („Treffer wählen“)",
    (await seite.getByRole("button", { name: /Treffer wählen/ }).count()) === 1 && !(await seite.getByRole("button", { name: /Treffer wählen/ }).isEnabled()));
  await seite.screenshot({ path: path.join(BILDER, `${VOR}3a-suche.png`) });
  await suchZeilen.first().click();
  ok("Ein Tipp setzt die Nummer", (await feld.inputValue()) === "+4915112345678", await feld.inputValue());
  const abs = seite.locator('[data-fiaon="absender"]');
  await abs.waitFor({ timeout: 6_000 }).catch(() => {});
  const absText = async () => (await abs.innerText().catch(() => "")).replace(/\s+/g, " ");
  ok("„Anrufen als …“ über dem Anrufknopf, Empfehlung Deutschland (089) mit Preis", /Anrufen als/.test(await absText()) && /Deutschland/.test(await absText()) && /0,04 \$\/Min/.test(await absText()), await absText());
  await abs.locator(".fi-tel-absender-knopf").click();
  ok("Die Liste zeigt Automatisch + vier eigene Nummern (mit voller Nummer)", (await abs.getByRole("option").count()) === 5 && /\+49 89 41434379/.test(await absText()) && /\+44 20 4538 2727/.test(await absText()), String(await abs.getByRole("option").count()));
  await seite.screenshot({ path: path.join(BILDER, `${VOR}3a-absender-liste.png`) });
  await abs.getByRole("option", { name: /Miami/ }).click();
  ok("Miami gewählt → Hinweis: hier teurer (0,38 statt 0,04 $/Min)", /kostet die Minute 0,38 \$\/Min statt 0,04 \$\/Min/.test(await absText()), await absText());
  // E-585 Nachtrag 11: Lehnt der Server ab, steht die Begründung AM Anrufknopf (vorher unten außerhalb des Bildes —
  // Justin sah nur ein Flackern).
  await seite.getByRole("button", { name: /^Anrufen$/ }).click();
  const meldungKnopf = seite.locator('[data-fiaon="tel-meldung"]');
  await meldungKnopf.waitFor({ timeout: 6_000 }).catch(() => {});
  const mBox = await meldungKnopf.boundingBox().catch(() => null);
  const aBox = await seite.getByRole("button", { name: /^Anrufen$/ }).boundingBox().catch(() => null);
  const hoeheFenster = seite.viewportSize()?.height ?? 800;
  ok("Ablehnung: Begründung steht direkt über dem Anrufknopf und im Bild",
    /Attrappe/.test(await meldungKnopf.innerText().catch(() => "")) && !!mBox && !!aBox && mBox.y < aBox.y && mBox.y >= 0 && mBox.y + mBox.height <= hoeheFenster,
    JSON.stringify({ m: mBox, a: aBox }));
  ok("… und der Ausweis bekam die gewählte Absendernummer", gesendet.some((g) => g.pfad === "/telefon/ausweis" && !g.body?.weg && g.body?.absender === "+17864225549"));
  await seite.screenshot({ path: path.join(BILDER, `${VOR}3b-meldung-am-knopf.png`) });

  // ── 3. Telefon › Über mein Handy ──────────────────────────────────────────
  console.log("\n3. Telefon › „Über mein Handy“");
  await seite.getByRole("textbox", { name: "Rufnummer" }).fill("+49 170 1112223");
  const handyKnopf = seite.getByRole("button", { name: /^Über mein Handy$/ });
  ok("Knopf „Über mein Handy“ ist da und frei", await handyKnopf.isEnabled().catch(() => false));
  await handyKnopf.click();
  ok("Der Server bekam weg=handy mit der Nummer",
    gesendet.some((g) => g.pfad === "/telefon/ausweis" && g.body?.weg === "handy" && String(g.body?.nummer).includes("1112223")));
  ok("… und die gewählte Absendernummer (Miami)",
    gesendet.some((g) => g.pfad === "/telefon/ausweis" && g.body?.weg === "handy" && g.body?.absender === "+17864225549"));
  // Für die übrigen Schritte wieder „Automatisch“.
  await seite.evaluate(() => { try { localStorage.setItem("fiaon-tel-absender", "auto"); } catch { /* egal */ } });
  const stand = seite.locator('[data-fiaon="bruecke-stand"]');
  await stand.waitFor({ timeout: 6_000 }).catch(() => {});
  ok("Anzeige „Dein Handy klingelt (…567). Nimm ab und drück die 1.“", /Dein Handy klingelt \(…567\)\. Nimm ab und drück die 1\./.test(await stand.innerText().catch(() => "")), await stand.innerText().catch(() => "—"));
  await seite.getByText(/Das Gespräch läuft über dein Handy/).waitFor({ timeout: 15_000 }).catch(() => {});
  ok("Danach: „Das Gespräch läuft über dein Handy“ mit Uhr", (await seite.getByText(/Das Gespräch läuft über dein Handy/).count()) > 0);
  await seite.screenshot({ path: path.join(BILDER, `${VOR}3-gespraech.png`) });
  const karte = seite.locator('[data-ansicht="nach"]');
  await karte.waitFor({ timeout: 12_000 }).catch(() => {});
  ok("Nach dem Auflegen: KEIN Pflicht-Schritt „Wie lief es?“", (await seite.getByText("Wie lief es?").count()) === 0);
  ok("… sondern die freiwillige Karte „Letztes Gespräch“", (await karte.count()) === 1 && /Letztes Gespräch/i.test(await karte.innerText().catch(() => "")));
  ok("… mit Name und dem Satz zur Akte", /Erika Beispiel/.test(await karte.innerText().catch(() => "")) && /automatisch in der Akte/.test(await karte.innerText().catch(() => "")), await karte.innerText().catch(() => "—"));
  const wieder = seite.locator("button.fi-tel-gruen");
  ok("… und der grüne Knopf ist SOFORT wieder frei (Wahlwiederholung)", await wieder.isEnabled().catch(() => false) && /Anrufen/.test(await wieder.innerText().catch(() => "")));
  ok("Nur eine Hauptansicht gleichzeitig", (await seite.locator("[data-ansicht]").count()) <= 1, String(await seite.locator("[data-ansicht]").count()));
  await seite.screenshot({ path: path.join(BILDER, `${VOR}4-nach-gespraech.png`) });
  // Freiwillig ein Ergebnis: „Nicht erreicht“ → die Wege erscheinen in der Karte.
  await karte.getByRole("button", { name: "Nicht erreicht" }).click();
  ok("Ein Tipp auf „Nicht erreicht“ zeigt die genaueren Wege (freiwillig)", (await karte.locator("button.fi-tel-nach-chip").count()) >= 2);
  await karte.getByRole("button", { name: "Karte schließen" }).click();
  ok("Das „ד schließt die Karte, ohne etwas zu verlangen", (await seite.locator('[data-ansicht="nach"]').count()) === 0);

  // ── 4. Anrufliste: Tipp = Nummer ins Feld, Hörer = Rückruf ───────────────
  console.log("\n4. Anrufliste „Zuletzt“ › Rückruf");
  const ersteZeile = seite.locator("section.fi-tel-liste li").first();
  await ersteZeile.locator("button.fi-tel-liste-wahl").click();
  ok("Tipp auf die Zeile setzt die Nummer ins Wählfeld", (await seite.getByRole("textbox", { name: "Rufnummer" }).inputValue()) === "+491701110001");
  await seite.getByRole("button", { name: /Alle 6 zeigen/ }).click();
  ok("„Alle 6 zeigen“ zeigt alle Zeilen", (await seite.locator("section.fi-tel-liste li").count()) === 6);
  const vorher = gesendet.length;
  await seite.locator("section.fi-tel-liste li").nth(2).getByRole("button", { name: /zurückrufen/ }).click();
  await seite.waitForTimeout(600);
  ok("Der grüne Hörer ruft sofort zurück (Ausweis mit genau dieser Nummer)",
    gesendet.slice(vorher).some((g) => g.pfad === "/telefon/ausweis" && g.body?.nummer === "+436601234500"),
    JSON.stringify(gesendet.slice(vorher).map((g) => g.body)));
  ok("… und im Wählfeld steht die Rückrufnummer", (await seite.getByRole("textbox", { name: "Rufnummer" }).inputValue()) === "+436601234500");

  // ── 4b. Unbekannte Nummer zuordnen (E-595) ───────────────────────────────
  const zuordnenKnopf = seite.locator('[data-fiaon="anruf-zuordnen"]').first();
  ok("Anrufliste: bei unbekannter Nummer steht „Zuordnen“", await zuordnenKnopf.isVisible().catch(() => false));
  await zuordnenKnopf.click().catch(() => {});
  await seite.getByRole("textbox", { name: "Kunden suchen" }).fill("Karl").catch(() => {});
  const trefferKnopf = seite.getByRole("button", { name: /Karl Beispiel/ }).first();
  await trefferKnopf.waitFor({ state: "visible", timeout: 5_000 }).catch(() => {});
  const vorZuordnen = gesendet.length;
  await trefferKnopf.click().catch(() => {});
  await seite.waitForTimeout(600);
  // Die erste Zeile ohne Kunden in der Attrappe ist Anruf 901 (verpasst, unbekannte Nummer).
  ok("Zuordnen schickt den Anruf ohne Kunden (901) an Kunde 77", gesendet.slice(vorZuordnen).some((g) => g.pfad === "/telefon/901/zuordnen" && Number(g.body?.personId) === 77),
    JSON.stringify(gesendet.slice(vorZuordnen).map((g) => g.pfad)));
  await seite.screenshot({ path: path.join(BILDER, `${VOR}4b-zuordnen.png`) });

  // ── 5. Eingehender Anruf: Klingelfenster → Gespräch → Auflegen ───────────
  console.log("\n5. Eingehender Anruf");
  await seite.evaluate(() => (window as any).__fiaonTelefonTest?.("+491701110001", 4712));
  const ein = seite.locator(".fi-ein");
  ok("Das Klingelfenster erscheint", await ein.waitFor({ timeout: 5_000 }).then(() => true).catch(() => false));
  const an = ein.getByRole("button", { name: "Annehmen" });
  const ab = ein.getByRole("button", { name: "Weitergeben" });
  ok("… mit Annehmen und Weitergeben", (await an.count()) === 1 && (await ab.count()) === 1);
  await seite.waitForTimeout(450);
  const obenauf = await seite.evaluate(() => {
    const k = document.querySelector(".fi-ein-an") as HTMLElement | null;
    if (!k) return "kein Knopf";
    const r = k.getBoundingClientRect();
    const oben = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return oben && (oben === k || k.contains(oben)) ? "ja" : `verdeckt von ${(oben as HTMLElement | null)?.className || oben?.tagName} @${Math.round(r.left)},${Math.round(r.top)}`;
  });
  ok("Das Klingelfenster liegt OBENAUF (nichts verdeckt „Annehmen“)", obenauf === "ja", obenauf);
  if (handyAnsicht) {
    const b = await an.boundingBox();
    ok("Handy: Annehmen liegt in der Daumenzone (untere Hälfte) und ist ≥ 56 px hoch", !!b && b.y > hoehe / 2 && b.height >= 56, JSON.stringify(b));
  }
  await seite.screenshot({ path: path.join(BILDER, `${VOR}2-klingelt.png`) });
  await an.click();
  const gesp = seite.locator('[data-ansicht="gespraech"]');
  ok("Nach dem Annehmen: die Gesprächsansicht", await gesp.waitFor({ timeout: 5_000 }).then(() => true).catch(() => false));
  ok("… mit Stumm, Tastatur, Notiz und Auflegen",
    (await gesp.getByRole("button", { name: "Stumm" }).count()) === 1 && (await gesp.getByRole("button", { name: "Tastatur" }).count()) === 1
    && (await gesp.getByRole("button", { name: "Notiz" }).count()) === 1 && (await gesp.getByRole("button", { name: "Auflegen" }).count()) === 1);
  if (handyAnsicht) {
    const rot = await gesp.getByRole("button", { name: "Auflegen" }).boundingBox();
    ok("Handy: Auflegen ohne Rollen erreichbar", !!rot && rot.y + rot.height <= hoehe, JSON.stringify(rot));
  }
  await seite.screenshot({ path: path.join(BILDER, `${VOR}5-eingehend-gespraech.png`) });
  // E-585 Nachtrag 9: Halten / Fortsetzen
  const halten = gesp.getByRole("button", { name: "Halten", exact: true });
  ok("Knopf „Halten“ ist da und frei", (await halten.count()) === 1 && await halten.isEnabled().catch(() => false));
  await halten.click();
  const haltZeile = seite.locator('[data-fiaon="gehalten"]');
  await haltZeile.waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Nach „Halten“: Anzeige „Gehalten · …“", /^Gehalten · /.test(await haltZeile.innerText().catch(() => "")), await haltZeile.innerText().catch(() => "—"));
  ok("… und der Knopf heißt „Fortsetzen“", (await gesp.getByRole("button", { name: "Fortsetzen", exact: true }).count()) === 1);
  await seite.screenshot({ path: path.join(BILDER, `${VOR}5b-gehalten.png`) });
  await gesp.getByRole("button", { name: "Fortsetzen", exact: true }).click();
  ok("Nach „Fortsetzen“: Anzeige weg, Knopf wieder „Halten“", (await haltZeile.count()) === 0 && (await gesp.getByRole("button", { name: "Halten", exact: true }).count()) === 1);
  // E-585 Nachtrag 9 (Teil 2): Weiterleiten
  const weiterKnopf = gesp.getByRole("button", { name: "Weiterleiten", exact: true });
  ok("Knopf „Weiterleiten“ ist da und frei", (await weiterKnopf.count()) === 1 && await weiterKnopf.isEnabled().catch(() => false));
  await weiterKnopf.click();
  const weiterListe = seite.locator('[data-fiaon="weiter-liste"]');
  await weiterListe.locator(".fi-tel-weiter-zeile").first().waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Liste der Kollegen, „am Rechner“ sichtbar", (await weiterListe.locator(".fi-tel-weiter-zeile").count()) === 2 && /am Rechner/.test(await weiterListe.innerText().catch(() => "")));
  await seite.screenshot({ path: path.join(BILDER, `${VOR}5c-weiterleiten.png`) });
  await weiterListe.getByRole("button", { name: /Zweite Beispiel/ }).click();
  await weiterListe.locator('[data-phase="fertig"]').waitFor({ timeout: 4_000 }).catch(() => {});
  ok("Nach dem Tipp: „Weitergeleitet an …“ und Auftrag beim Server", /Weitergeleitet an Zweite Beispiel/.test(await weiterListe.innerText().catch(() => ""))
    && gesendet.some((g) => g.pfad === "/telefon/4712/weiterleiten" && g.body?.an === 7), await weiterListe.innerText().catch(() => "—"));
  await gesp.getByRole("button", { name: "Auflegen" }).click();
  ok("Auflegen erreicht den ANGENOMMENEN Ruf (vorher ging es ins Leere)", await seite.evaluate(() => (window as any).__fiaonTestAufgelegt === true));
  await seite.locator('[data-ansicht="nach"]').waitFor({ timeout: 5_000 }).catch(() => {});
  ok("Nach dem Auflegen: sofort bereit, Karte „Letztes Gespräch“", (await seite.locator('[data-ansicht="nach"]').count()) === 1
    && (await seite.locator('[data-ansicht="gespraech"]').count()) === 0);
  ok("Nirgends ein Pflicht-Schritt", (await seite.getByText("Wie lief es?").count()) === 0);

  // ── 6. Chefbüro: das Telefon ist auch unter /chef da (E-585 Nachtrag 4) ──
  const chef = await kontext.newPage();
  chef.on("pageerror", (e) => { seitenFehler.push(String(e).slice(0, 300)); console.log("  SEITENFEHLER (Chefbüro):", String(e).slice(0, 300)); });
  // Chefbüro-Inhalte bekommen eine ehrliche Absage (500) statt eines leeren { ok: true } — die Seiten zeigen dann ihren
  // Fehlerzustand, statt an fehlenden Listen zu stolpern. Status, Office-Sitzung und Telefon laufen über die Attrappe.
  await chef.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/fiaon/, "");
    if ((p.startsWith("/chef/") || p.startsWith("/admin/")) && p !== "/chef/status" && p !== "/chef/office-sitzung") {
      return route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "Attrappe" }) });
    }
    return attrappe(route);
  });
  // Eine schlichte Chefbüro-Seite (Aufgaben): Die Startseite (Global-Lage) braucht echte Lage-Daten, die die
  // Attrappe nicht liefert — geprüft wird hier nur, dass der Rahmen das Telefon mitbringt.
  await chef.goto(`${basis}/chef/s/aufgaben`);
  const knopf = chef.locator(".fi-telefonknopf").first();
  await knopf.waitFor({ state: "visible", timeout: 20_000 }).catch(() => {});
  // Das Chefbüro spielt beim Eintritt kurz den FIAON-Auftakt — erst danach ist die Seite frei.
  await chef.waitForTimeout(7_000);
  await chef.screenshot({ path: path.join(BILDER, `${VOR}6a-chefbuero.png`) });
  ok("Chefbüro: der Telefon-Knopf ist SICHTBAR", await knopf.isVisible().catch(() => false));
  await knopf.click().catch(() => {});
  const chefListe = chef.locator('section[aria-label="Zuletzt"]').first();
  await chefListe.waitFor({ state: "visible", timeout: 8_000 }).catch(() => {});
  ok("Chefbüro: Telefon öffnet mit Tastatur und Anrufliste (sichtbar)", await chefListe.isVisible().catch(() => false));
  await chef.waitForTimeout(1_500);
  await chef.screenshot({ path: path.join(BILDER, `${VOR}6b-chefbuero-telefon-offen.png`) });

  // ── 7. Chefbüro mit der ALTEN Inhaber-Anmeldung (E-585 Nachtrag 6) ──────
  // /chef/status meldet „quelle: alt“ ohne Person, /agent/me ist erst nach /chef/office-sitzung offen.
  const alt = await kontext.newPage();
  let ssoAlt = false;
  alt.on("pageerror", (e) => { seitenFehler.push(String(e).slice(0, 300)); });
  await alt.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/fiaon/, "");
    if (p === "/chef/status") return antwort(route, { ok: true, angemeldet: true, stufe: "inhaber", agentId: null, name: null, quelle: "alt" });
    if (p === "/chef/office-sitzung") { ssoAlt = true; return antwort(route, { ok: true, agent: { id: 5, name: "Prüf Stand", email: "pruef@fiaon.invalid" } }); }
    if (p === "/agent/me" && !ssoAlt) return antwort(route, { ok: false, error: "Nicht angemeldet" }, 401);
    if ((p.startsWith("/chef/") || p.startsWith("/admin/"))) return route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "Attrappe" }) });
    return attrappe(route);
  });
  await alt.context().clearCookies();
  await alt.goto(`${basis}/chef/s/aufgaben`);
  const altKnopf = alt.locator(".fi-telefonknopf").first();
  await altKnopf.waitFor({ state: "visible", timeout: 20_000 }).catch(() => {});
  ok("Chefbüro mit alter Anmeldung: Office-Sitzung geholt", ssoAlt);
  ok("Chefbüro mit alter Anmeldung: Telefon-Knopf SICHTBAR", await altKnopf.isVisible().catch(() => false));

  ok("Keine Seitenfehler (Absturz im Browser)", seitenFehler.length === 0, seitenFehler.slice(0, 2).join(" | "));
  await browser.close();
  server.close();
  console.log(`\n${rot === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${rot} rot · Bilder: ${BILDER}`);
  process.exit(rot === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
