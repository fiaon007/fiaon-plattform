// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 — ECHTE HANDGRIFFE auf „Leads anrufen“ (21.12.2026)
//
// Die echte Seite UND das echte Telefon in einem Browser, bedient mit echter Maus, echtem Finger und echter Tastatur. Nur Twilio
// (pruef-dialer-attrappe.ts) und der Server sind Attrappen. Kein Anruf, keine Mail, keine Datenbank, kein vite.
//
// ── WARUM ES IHN GIBT ──────────────────────────────────────────────────────
// Der Bild-Prüfstand spielt die Meldungen des Telefons selbst und klickt einmal. Die Fehler, die Menschen angerufen hätten, stecken
// dazwischen: der Kunde legt auf, während Justin noch tippt; der zweite Klick eines Doppelklicks trifft den Knopf, der gerade erst
// erschienen ist; „Anrufen“ rutscht beim Laden unter den Finger. Jeder Fall hier ist ein Fund der Gegenprüfung.
//
//   bash …/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-global-dialer-hand.ts [Teil des Namens …]
//   E611_BILD=<Ordner> legt Bilder ab.
// Alle Menschen, Firmen und Nummern sind erfunden (pruef-global-dialer-bild-daten.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { chromium, type Page, type Route } from "playwright";
import type { DialerListe, DialerOffen } from "../shared/fiaon-global-dialer";
import { TWILIO_ATTRAPPE } from "./pruef-dialer-attrappe";
import { anrufAntwort, leadAntwort, listeAntwort } from "./pruef-global-dialer-bild-daten";

const BAUM = path.resolve(import.meta.dirname, "..");
const BILD = process.env.E611_BILD ? path.resolve(process.env.E611_BILD) : null;
const SEITE = "/chef/s/global-anrufen";
let gruen = 0;
const fehler: string[] = [];
function ok(name: string, bedingung: boolean, hinweis: unknown = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); return; }
  fehler.push(name);
  console.log(`  ROT   ${name}${hinweis !== "" ? `  → ${(typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis) ?? "").slice(0, 700)}` : ""}`);
}

async function buendeln(): Promise<{ js: string; css: string }> {
  const finde = (p: string): string => ["", ".tsx", ".ts", ".jsx", ".js", "/index.tsx", "/index.ts"].map((e) => p + e).find((q) => existsSync(q) && statSync(q).isFile()) ?? p;
  const r = await build({
    stdin: {
      contents: `
        import { createRoot } from "react-dom/client";
        import { useLocation } from "wouter";
        import { QueryClientProvider } from "@tanstack/react-query";
        import { queryClient } from "@/lib/queryClient";
        import ChefGlobalAnrufen from "@/components/admin/ChefGlobalAnrufen";
        import { SoftphoneHost } from "@/components/SoftphoneHost";
        import { agentSitzung } from "@/lib/office-zustand";
        agentSitzung.setzen({ email: "pruef@fiaon.invalid", name: "Prüf" });
        function App() {
          const [p, nav] = useLocation();
          window.__nav = nav;
          return <>{p.startsWith("/chef") ? <ChefGlobalAnrufen /> : <p>draußen</p>}<SoftphoneHost /></>;
        }
        createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><App /></QueryClientProvider>);`,
      resolveDir: BAUM, loader: "tsx", sourcefile: "pruef-hand-eintrag.tsx",
    },
    bundle: true, write: false, outdir: "/aus", format: "iife", platform: "browser", jsx: "automatic", target: "es2022", logLevel: "error",
    define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env": "{}" },
    loader: Object.fromEntries([".png", ".jpg", ".jpeg", ".webp", ".svg", ".woff2", ".woff", ".mp4", ".mp3", ".wav", ".pdf"].map((x) => [x, "empty" as const])),
    external: ["/fonts/*", "/assets/*", "*.ttf", "/bilder/*", "/img/*", "/*.webp", "/*.png", "/*.jpg", "/*.svg", "/*.woff2"],
    plugins: [{
      name: "wege",
      setup(b) {
        b.onResolve({ filter: /^@twilio\/voice-sdk$/ }, () => ({ path: "twilio", namespace: "attrappe" }));
        b.onLoad({ filter: /.*/, namespace: "attrappe" }, () => ({ contents: TWILIO_ATTRAPPE, loader: "js" }));
        b.onResolve({ filter: /^@shared\// }, (a) => ({ path: finde(path.join(BAUM, "shared", a.path.slice(8))) }));
        b.onResolve({ filter: /^@assets\// }, (a) => ({ path: a.path, external: true }));
        b.onResolve({ filter: /^@\// }, (a) => ({ path: finde(path.join(BAUM, "client/src", a.path.slice(2))) }));
      },
    }],
  });
  return { js: r.outputFiles.find((f) => f.path.endsWith(".js"))!.text, css: r.outputFiles.find((f) => f.path.endsWith(".css"))?.text ?? "" };
}
/** Der Grundstock, den sonst Tailwind liefert — ohne ihn hätten Knöpfe Ränder und Überschriften Abstände, und die Maße stimmten nicht. */
const GRUND = "*,::before,::after{box-sizing:border-box;border-width:0;border-style:solid}html{line-height:1.5}body{margin:0;line-height:inherit}h1,h2,h3,h4{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}button,input,select,textarea{font-family:inherit;font-size:100%;font-weight:inherit;line-height:inherit;color:inherit;margin:0;padding:0}button{background-color:transparent;background-image:none}blockquote,dl,dd,h1,h2,h3,p,fieldset,ol,ul{margin:0}ol,ul{list-style:none;padding:0}textarea{resize:vertical}svg,video,img{display:block}";

type AnrufStand = "laeuft" | "fertig" | "technik" | "uebernommen";
interface Lage {
  anruf: AnrufStand; offen: DialerOffen[]; leadMs: number; ausweisMs: number; ergebnisMs: number; handy: () => unknown; gesendet: { p: string; b: any }[];
  /** Verändert die Liste, bevor sie hinausgeht (jemand wird fällig, ist nicht mehr dran …). */
  liste: (l: DialerListe) => DialerListe;
  ausweis: Record<string, unknown>;
  /** Alter Schlüssel → neuer: Der Server antwortet mit der Karte. */
  umzug: Record<string, string>;
}

async function main(): Promise<void> {
  const { js, css } = await buendeln();
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const abstuerze: string[] = [];
  let naechste = 9000;

  const oeffnen = async (o: { lead?: string | null; handy?: boolean; uhr?: boolean; vorher?: Partial<Lage> } = {}) => {
    const lage: Lage = { anruf: "laeuft", offen: [], leadMs: 0, ausweisMs: 60, ergebnisMs: 60, handy: () => ({ ok: true, status: "gewaehlt" }), gesendet: [], liste: (l) => l, ausweis: {}, umzug: {}, ...o.vorher };
    const k = await browser.newContext({ viewport: o.handy ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: !!o.handy, hasTouch: !!o.handy, permissions: ["microphone", "clipboard-write"], locale: "de-DE", timezoneId: "Europe/Berlin" });
    const s = await k.newPage();
    s.setDefaultTimeout(5_000);
    s.on("pageerror", (e) => { abstuerze.push(String(e).slice(0, 220)); });
    if (o.uhr) await s.clock.install();
    await s.addInitScript("globalThis.__name = (f) => f;");
    await s.addInitScript(() => {
      const w = window as any;
      w.__e = [];
      for (const n of ["fiaon-anrufen", "fiaon-auflegen", "fiaon-anruf-stand", "fiaon-anruf-ende", "fiaon-anruf-abgelehnt"]) window.addEventListener(n, (e) => w.__e.push({ n: n.slice(6), d: { ...(e as CustomEvent).detail } }));
      const roh = Storage.prototype.getItem;
      Storage.prototype.getItem = function (x: string) { return String(x).startsWith("fiaon_rundgang_") ? "ja" : roh.call(this, x); };
    });
    await s.route("**/*", async (route: Route) => {
      const q = route.request(), u = new URL(q.url());
      const json = (j: unknown, st = 200) => route.fulfill({ status: st, contentType: "application/json", body: JSON.stringify(j) }).catch(() => {});
      const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));
      if (u.pathname === "/app.js") return route.fulfill({ contentType: "text/javascript; charset=utf-8", body: js });
      if (!u.pathname.startsWith("/api/")) return /\.[a-z0-9]{2,5}$/.test(u.pathname) || u.host !== "p.invalid" ? route.fulfill({ status: 200, contentType: "text/html", body: "<title>anderswo</title>" })
        : route.fulfill({ contentType: "text/html; charset=utf-8", body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${GRUND}</style><style>${css}</style><div id="root"></div><script src="/app.js"></script>` });
      const p = u.pathname.replace(/^\/api\/fiaon/, "");
      let b: any = null;
      try { b = q.postDataJSON(); } catch { b = null; }
      const post = q.method() === "POST";
      if (post) lage.gesendet.push({ p, b });
      if (p === "/chef/global-anrufen") return json(lage.liste(listeAntwort("voll", lage.offen)));
      const l = /^\/chef\/global-anrufen\/lead\/([ka]\d+)$/.exec(p);
      if (l) { if (lage.leadMs) await warte(lage.leadMs); const a = leadAntwort(lage.umzug[l[1]] ?? l[1]); return json(a ? { ...a, angefragt: l[1] } : { ok: false, error: "Diesen Lead gibt es hier nicht." }, a ? 200 : 404); }
      const c = /^\/chef\/global-anrufen\/anruf\/(\d+)$/.exec(p);
      if (c) return json(anrufAntwort(Number(c[1]), lage.anruf));
      if (/\/(ergebnis|uebernehmen|entwurf|notiz|aktivitaet)$/.test(p)) { await warte(lage.ergebnisMs); return json({ ok: true, erledigt: ["Eingetragen"] }); }
      if (p === "/telefon/stand") return json({ ok: true, bereit: true, abgeschaltet: false, hinweis: "", maxMinuten: 60, offene: [], zuletzt: [], testkonto: false, agentId: 5, handy: "+491700000001", kontingent: null });
      if (p === "/telefon/ausweis") {
        if (b?.nurVerlaengern) return json({ ok: true, token: "t0" });
        await warte(lage.ausweisMs);
        return json({ ok: true, token: "t", nummer: b.nummer, callId: ++naechste, anruftPerson: null, anruftFirma: b.firmaId ? { id: b.firmaId, name: "Muster Handel GmbH" } : null, zuordnungPflicht: false, weg: b.weg, handyEnde: "001", ...lage.ausweis });
      }
      if (/^\/telefon\/\d+\/lage$/.test(p)) return json(lage.handy());
      if (p === "/telefon/richtlinie") return json({ ok: true, offen: false, hinweisSatz: "x" });
      if (p === "/telefon/eingehend/wer-ist-zustaendig") return json({ ok: true, kunde: null, grund: null, fuerMich: true });
      return json({ ok: true, liste: [], treffer: [], zeilen: [] });
    });
    const auf = async (lead: string | null) => {
      await s.goto(`https://p.invalid${SEITE}${lead ? `?lead=${lead}` : ""}`);
      if (lead) await bereit();
      else await s.locator('[data-cga="zeile"]').first().waitFor();
    };
    /** Der Knopf ist da, frei und nicht mehr in der Ruhezeit — ab hier zählt jeder Klick. */
    const bereit = async () => {
      for (let i = 0; i < 120; i++) {
        if (o.uhr) await s.clock.fastForward(200);
        if (await s.evaluate(() => { const b = document.querySelector('[data-cga="anrufen"]') as HTMLButtonElement | null; return !!b && !b.disabled && !b.dataset.ruht; })) return;
        await s.waitForTimeout(o.uhr ? 60 : 100);
      }
      throw new Error("„Anrufen“ wird nicht frei");
    };
    const ev = (n: string): Promise<any[]> => s.evaluate((x) => (window as any).__e.filter((e: any) => e.n === x).map((e: any) => e.d), n);
    const twilio = (): Promise<number> => s.evaluate(() => (window as any).__tel?.anrufe.length ?? 0);
    const amRuf = (w: "ringing" | "accept" | "ende") => s.evaluate((x) => { const c = (window as any).__tel.anrufe.at(-1); if (x === "ende") c.ende(); else c.emit(x); }, w);
    const lead = () => new URL(s.url()).searchParams.get("lead");
    const cga = (n: string) => s.locator(`[data-cga="${n}"]`).first();
    const bis = async (f: () => Promise<boolean>, ms = 4_000) => { for (let i = 0; i < ms / 50; i++) { if (await f()) return true; await s.waitForTimeout(50); } return false; };
    /** Zwei echte Klicks an DERSELBEN Stelle — was dort nach dem ersten liegt, bekommt den zweiten. */
    const doppelt = async (sel: string, abstand: number) => {
      const el = s.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      const r = (await el.boundingBox())!, x = r.x + r.width / 2, y = r.y + r.height / 2;
      await s.mouse.move(x, y); await s.mouse.down(); await s.mouse.up();
      await s.waitForTimeout(abstand);
      await s.mouse.down({ clickCount: 2 }); await s.mouse.up({ clickCount: 2 });
    };
    /** Anrufen, der andere nimmt ab, es wird gesprochen. */
    const gespraech = async () => {
      await cga("anrufen").click();
      await bis(async () => (await twilio()) > 0);
      await amRuf("ringing"); await amRuf("accept");
      await bis(async () => /^\d+:\d\d/.test(await cga("anruf-stand").innerText().catch(() => "")));
    };
    const bild = async (name: string) => { if (BILD) { mkdirSync(BILD, { recursive: true }); await s.waitForTimeout(600); await s.screenshot({ path: path.join(BILD, `hand-${name}.png`) }); } };
    await auf(o.lead === undefined ? "k101" : o.lead);
    return { s, k, lage, auf, bereit, ev, twilio, amRuf, lead, cga, bis, doppelt, gespraech, bild };
  };

  type Welt = Awaited<ReturnType<typeof oeffnen>>;
  const nur = process.argv.slice(2);
  const fall = async (name: string, opt: Parameters<typeof oeffnen>[0], f: (w: Welt) => Promise<void>) => {
    if (nur.length && !nur.some((n) => name.toLowerCase().includes(n.toLowerCase()))) return;
    console.log(`\n── ${name}`);
    try { const w = await oeffnen(opt); try { await f(w); } finally { await w.k.close(); } }
    catch (e) { ok(`${name}: läuft durch`, false, String((e as Error)?.message ?? e).split("\n")[0]); }
  };
  const post = (w: Welt, re: RegExp) => w.lage.gesendet.filter((g) => re.test(g.p));

  // ── DIE TASTEN ────────────────────────────────────────────────────────────
  await fall("Er tippt noch, während der Kunde auflegt", {}, async (w) => {
    await w.gespraech();
    await w.s.getByRole("textbox", { name: "Mitschreiben" }).click();
    await w.s.keyboard.type("Partner kommt dazu, er will ", { delay: 20 });
    await w.amRuf("ende");
    await w.s.keyboard.type("noch die Unterlagen ansehen und dann anrufen", { delay: 60 });
    ok("Kein Buchstabe geht verloren: Er schreibt in der Notiz einfach weiter", (await w.cga("notiz").inputValue()) === "Partner kommt dazu, er will noch die Unterlagen ansehen und dann anrufen", await w.cga("notiz").inputValue().catch(() => "keine Nachbereitung"));
    ok("… kein „n“ heißt „Später“ oder „Überspringen“", w.lead() === "k101" && !(await w.s.evaluate(() => sessionStorage.getItem("cga-uebersprungen"))));
    await w.s.keyboard.press("Enter"); await w.s.waitForTimeout(400);
    ok("… und Enter macht eine neue Zeile, keinen Anruf", (await w.twilio()) === 1 && /anrufen\n$/.test(await w.cga("notiz").inputValue()));
    // Auch ohne Feld: Wer beim Umschalten auf der Seite landet und weitertippt, gibt keine Befehle.
    await w.s.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    await w.s.keyboard.type("noch einmal nennen", { delay: 60 });
    ok("… mitten im Satz ist ein „n“ nie ein Befehl, auch ohne Feld", w.lead() === "k101" && (await w.cga("nachbereitung").count()) === 1);
  });
  await fall("Enter auf dem Ergebnis, gleich noch ein Enter", {}, async (w) => {
    await w.gespraech(); await w.amRuf("ende"); await w.cga("nachbereitung").waitFor(); await w.s.waitForTimeout(900);
    await w.cga("ergebnis").getByRole("button", { name: "Mailbox" }).focus();
    await w.s.keyboard.press("Enter"); await w.s.waitForTimeout(450); await w.s.keyboard.press("Enter"); await w.s.waitForTimeout(500);
    ok("Der Nächste steht da, aber es klingelt nicht", w.lead() !== "k101" && (await w.twilio()) === 1 && (await w.ev("anrufen")).length === 1, { lead: w.lead(), n: await w.twilio() });
    await w.s.waitForTimeout(800); await w.s.keyboard.press("Enter");
    ok("… eine Sekunde später ruft Enter ihn an", await w.bis(async () => (await w.twilio()) === 2));
  });
  await fall("Website ansehen, dann Tasten", {}, async (w) => {
    const [tab] = await Promise.all([w.k.waitForEvent("page"), w.cga("website-knopf").click()]); await tab.close(); await w.s.bringToFront();
    let tabs = 0; w.k.on("page", () => { tabs++; });
    await w.s.waitForTimeout(150); await w.s.keyboard.press("Enter");
    ok("Enter ruft an und öffnet die Website nicht noch einmal", (await w.bis(async () => (await w.twilio()) === 1)) && tabs === 0, { n: await w.twilio(), tabs });
    await w.amRuf("ende"); await w.cga("nachbereitung").waitFor(); await w.s.waitForTimeout(1_100);
    await w.s.locator('[data-key="k103"]').click(); await w.s.waitForTimeout(1_100);
    await w.cga("website").getByText("LinkedIn").focus(); await w.s.keyboard.press("n");
    ok("N gilt auch, wenn der Fokus auf einem Link steht", await w.bis(async () => w.lead() !== "k103"), w.lead());
  });

  // ── DOPPELKLICKS ──────────────────────────────────────────────────────────
  for (const abstand of [120, 220]) await fall(`Doppelklick auf „Anrufen“ (${abstand} ms)`, { vorher: { ausweisMs: 400 } }, async (w) => {
    await w.doppelt('[data-cga="anrufen"]', abstand); await w.s.waitForTimeout(1_200);
    ok("Ein Anruf geht raus, der zweite Klick legt nicht auf", (await w.twilio()) === 1 && (await w.ev("auflegen")).length === 0 && (await w.ev("anruf-ende")).length === 0, { n: await w.twilio(), auf: (await w.ev("auflegen")).length });
    await w.cga("auflegen").click();
    ok("… ein einzelner Klick danach schon", await w.bis(async () => (await w.ev("anruf-ende")).length === 1));
  });
  await fall("Doppelklick auf „Auflegen“", { vorher: { ausweisMs: 700 } }, async (w) => {
    await w.cga("anrufen").click(); await w.s.waitForTimeout(800);
    await w.doppelt('[data-cga="auflegen"]', 160); await w.s.waitForTimeout(1_500);
    ok("Derselbe Mensch wird nicht gleich wieder angerufen", (await w.ev("anrufen")).length === 1, { a: (await w.ev("anrufen")).length, n: await w.twilio() });
  });
  for (const handy of [false, true]) for (const [was, sel] of [["Weiter ohne Ergebnis", '[data-cga="spaeter"]'], ["Interesse", '[data-cga="ergebnis"] button']] as const) {
    await fall(`Doppelt auf „${was}“ (${handy ? "Handy" : "Rechner"})`, { handy }, async (w) => {
      await w.gespraech(); await w.amRuf("ende"); await w.cga("nachbereitung").waitFor(); await w.s.waitForTimeout(900);
      await w.doppelt(sel, 200); await w.s.waitForTimeout(700);
      ok("Der nächste Lead steht da und wird nicht angerufen", w.lead() !== "k101" && (await w.ev("anrufen")).length === 1, { lead: w.lead(), n: (await w.ev("anrufen")).length });
    });
  }

  // ── DAS HANDY ─────────────────────────────────────────────────────────────
  await fall("Handy: Lead lädt langsam, zweimal auf „Überspringen“", { handy: true, vorher: { leadMs: 1_200 } }, async (w) => {
    const mitte = async (n: string) => { const r = (await w.cga(n).boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    for (const key of ["k102", "k103", "k107", "k101"]) {
      await w.auf(null); await w.s.locator(`[data-key="${key}"]`).click(); await w.s.waitForTimeout(500);
      const vor = await mitte("ueberspringen"); await w.s.waitForTimeout(1_400);
      const da = await w.s.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-cga]")?.getAttribute("data-cga") ?? null, vor);
      ok(`${key}: Wo eben „Überspringen“ stand, liegt nach dem Laden nie „Anrufen“`, da !== "anrufen", { da, vor, nach: await mitte("ueberspringen") });
    }
    await w.auf("k101");
    const u = await mitte("ueberspringen"); await w.s.touchscreen.tap(u.x, u.y); await w.s.waitForTimeout(1_800); await w.s.touchscreen.tap(u.x, u.y); await w.s.waitForTimeout(500);
    ok("Zweimal auf dieselbe Stelle getippt: niemand wird angerufen", (await w.ev("anrufen")).length === 0, w.lead());
  });
  await fall("Handy: Das Telefon bleibt klein", { handy: true }, async (w) => {
    await w.gespraech(); await w.s.waitForTimeout(700);
    const frei = await w.s.evaluate(() => { const ueber = (sel: string) => { const r = document.querySelector(sel)!.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(24, r.height / 2)); return !!e?.closest(".cga"); }; return [ueber('[data-cga="anruf-stand"]'), ueber('[data-cga="pflichtsatz"]'), ueber(".cga-mitschrift textarea")]; });
    ok("Uhr, Pflichtsatz und „Mitschreiben“ liegen frei", frei.every(Boolean) && (await w.s.locator(".ab-flaeche.konsole").count()) === 0, frei);
    ok("Die kleine Leiste hat Halten, Stumm und Auflegen", (await w.s.locator(".ab-kopf-rot").isVisible()) && (await w.s.getByRole("button", { name: "Halten" }).first().isVisible()));
    await w.bild("handy-gespraech");
    await w.s.locator(".cga-zurueck").click(); await w.amRuf("ende"); await w.s.waitForTimeout(500);
    ok("Endet das Gespräch, während die Liste offen ist, steht dort, was noch fehlt", /Noch offen: Gespräch mit\s+Mia Muster/.test(await w.s.locator(".cga").innerText()));
    await w.bild("handy-liste-nach-ende");
    await w.s.getByRole("button", { name: "Zurück dorthin" }).click();
    ok("… ein Tipp führt hin", (await w.bis(async () => (await w.cga("nachbereitung").count()) === 1)) && w.lead() === "k101");
  });
  await fall("Handy: Ein Grund ist zu lesen", { handy: true, vorher: { ausweis: { ok: false, error: "Dieser Lead möchte keinen Anruf." } } }, async (w) => {
    await w.cga("anrufen").click(); await w.s.waitForTimeout(700);
    ok("Absage: Die Seite nennt den Grund, das Telefon geht dafür auf", (await w.ev("anruf-abgelehnt")).length === 1 && /möchte keinen Anruf/.test(await w.s.locator("body").innerText()) && (await w.s.locator(".ab-flaeche").count()) === 1);
  });

  // ── DAS TELEFON ───────────────────────────────────────────────────────────
  await fall("Es klingelt gerade ein anderer an", {}, async (w) => {
    await w.s.evaluate(() => (window as any).__fiaonTelefonTest("+491705550001", 4712)); await w.s.locator(".fi-ein").waitFor(); await w.s.waitForTimeout(1_100);
    await w.s.keyboard.press("Enter"); await w.s.waitForTimeout(500);
    ok("Enter wählt nicht, das Klingelfenster bleibt", (await w.twilio()) === 0 && (await w.s.locator(".fi-ein").count()) === 1);
    ok("Der Knopf sagt, warum", /Es klingelt gerade bei dir/.test(await w.cga("anrufen").innerText()) && await w.cga("anrufen").isDisabled());
    await w.s.locator(".fi-ein-ab").click();
    ok("… danach ist er wieder frei", await w.bis(async () => w.cga("anrufen").isEnabled()));
  });
  await fall("Mitten im Gespräch aus dem Chefbüro hinaus", {}, async (w) => {
    await w.gespraech();
    await w.s.evaluate(() => (window as any).__nav("/business")); await w.s.waitForTimeout(400);
    ok("Die Leitung ist zu, und es gibt genau EIN Ende", (await w.s.evaluate(() => (window as any).__tel.anrufe[0].zu)) && (await w.ev("anruf-ende")).length === 1 && (await w.ev("anruf-ende"))[0].verbunden === true, await w.ev("anruf-ende"));
    await w.s.evaluate((p) => (window as any).__nav(p), `${SEITE}?lead=k101`);
    ok("Zurück: Das Gespräch wartet auf sein Ergebnis, statt für immer „Im Gespräch“ zu heißen", await w.bis(async () => (await w.cga("nachbereitung").count()) === 1));
    await w.s.evaluate((p) => (window as any).__nav(p), `${SEITE}?lead=k102`); await w.s.waitForTimeout(300);
    ok("… bei einem anderen Lead ist die Leitung frei", await w.bis(async () => w.cga("anrufen").isEnabled()), await w.cga("anrufen").innerText().catch(() => ""));
  });
  await fall("Das Telefon verschwindet ohne ein Wort", {}, async (w) => {
    await w.s.evaluate(() => window.addEventListener("fiaon-anruf-ende", (e) => e.stopImmediatePropagation(), { capture: true }));
    // Der Hörer der Seite hängt schon — deshalb kommt das Ende hier erst gar nicht: Die Meldung des Telefons wird umbenannt.
    await w.s.evaluate(() => { const roh = window.dispatchEvent.bind(window); window.dispatchEvent = (e: Event) => (e.type === "fiaon-anruf-ende" ? true : roh(e)); });
    await w.gespraech();
    await w.s.evaluate(() => (window as any).__nav("/business")); await w.s.waitForTimeout(300);
    await w.s.evaluate((p) => (window as any).__nav(p), `${SEITE}?lead=k101`);
    ok("Zwei Sekunden später steht das Gespräch zum Eintragen da", await w.bis(async () => (await w.cga("nachbereitung").count()) === 1, 6_000));
  });
  await fall("Gerätefehler, während „Über mein Handy“ läuft", {}, async (w) => {
    const ruf = (d: unknown) => w.s.evaluate((x) => window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: x })), d);
    await w.s.waitForFunction("(window.__tel?.geraete.length ?? 0) > 0");
    await ruf({ nummer: "+493012345601", personId: 7, name: "Kunde Eins" }); await w.s.locator('[data-fiaon="ueber-handy"]').click(); await w.s.waitForTimeout(300);
    await w.s.evaluate(() => (window as any).__tel.geraete.at(-1).emit("error", { code: 31000, message: "x" })); await w.s.waitForTimeout(300);
    ok("Das klingelnde Handy wird nicht aufgelegt", post(w, /\/telefon\/\d+\/auflegen$/).length === 0 && (await w.ev("anruf-abgelehnt")).length === 0);
    w.lage.handy = () => ({ ok: true, status: "laeuft", angenommen: "mensch" });
    ok("… das Gespräch kommt zustande", await w.bis(async () => /läuft über dein Handy/.test(await w.s.locator('[data-ansicht="gespraech"]').innerText().catch(() => ""))));
    w.lage.handy = () => ({ ok: true, status: "beendet" }); await w.bis(async () => (await w.ev("anruf-ende")).length === 1);
    // Scheitert ein Handy-Anruf am Server, darf der Merker „über das Handy“ nicht am nächsten Anruf hängen.
    w.lage.handy = () => ({ ok: true, status: "gewaehlt" });
    await ruf({ nummer: "+493012345602", personId: 8, name: "Kunde Zwei", sofort: true }); await w.bis(async () => (await w.twilio()) === 1); await w.amRuf("accept"); await w.s.waitForTimeout(200);
    ok("Der nächste Anruf im Browser ist ein normaler", !/über dein Handy/.test(await w.s.locator('[data-ansicht="gespraech"]').innerText()) && await w.s.locator('.fi-tel-rund[aria-label="Stumm"]').isEnabled());
    await w.s.locator(".fi-tel-auflegen").click(); await w.s.waitForTimeout(200);
    ok("… „Auflegen“ trennt die Leitung", (await w.s.evaluate(() => (window as any).__tel.anrufe.at(-1).getrennt)) === 1);
  });
  await fall("Notiz in „Letztes Gespräch“, dann der nächste Anruf", {}, async (w) => {
    const ruf = (d: unknown) => w.s.evaluate((x) => window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: x })), d);
    const karteMitNotiz = async (text: string) => { await w.amRuf("accept"); await w.s.waitForTimeout(150); await w.amRuf("ende"); await w.s.locator('[data-ansicht="nach"]').waitFor(); await w.s.locator('[data-ansicht="nach"]').getByRole("button", { name: "Notiz" }).click(); await w.s.locator('[data-ansicht="nach"] textarea').fill(text); };
    w.lage.ausweis = { anruftPerson: { id: 7, name: "Kunde Eins" } };
    await ruf({ nummer: "+493012345601", personId: 7, name: "Kunde Eins", sofort: true }); await w.bis(async () => (await w.twilio()) === 1);
    await karteMitNotiz("Will am Freitag zahlen");
    await w.s.evaluate(() => (window as any).__fiaonTelefonTest("+491705550001", 4712)); await w.s.locator(".fi-ein-an").click(); await w.s.waitForTimeout(300);
    ok("Annehmen speichert sie vorher beim richtigen Kunden", post(w, /\/kunden\/7\/aktivitaet$/).length === 1 && post(w, /aktivitaet$/)[0].b.notiz === "Will am Freitag zahlen", post(w, /aktivitaet|notiz/));
    await w.s.locator('.fi-tel-rund[aria-label="Notiz"]').click();
    ok("… im neuen Gespräch ist das Feld leer", (await w.s.locator(".fi-tel-gnotiz textarea").inputValue()) === "");
    await w.s.locator(".fi-tel-auflegen").click(); await w.s.waitForTimeout(300); await w.s.getByRole("button", { name: "Karte schließen" }).click().catch(() => {});
    w.lage.ausweis = { anruftPerson: null, zuordnungPflicht: true };
    await ruf({ nummer: "+493012345609", sofort: true }); await w.bis(async () => (await w.twilio()) === 2); await karteMitNotiz("Gehört zu niemandem");
    await ruf({ nummer: "+493012345610", sofort: true }); await w.bis(async () => (await w.twilio()) === 3); await w.s.waitForTimeout(200);
    ok("Ohne Kunden bleibt der Text sichtbar stehen", /noch nicht gespeichert: „Gehört zu niemandem“/.test(await w.s.locator('[data-fiaon="notiz-rest"]').innerText().catch(() => "")) && post(w, /aktivitaet|\/notiz$/).length === 1);
  });
  await fall("„Anrufen“ bei verkleinertem Telefon", {}, async (w) => {
    const ruf = (d: unknown) => w.s.evaluate((x) => window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: x })), d);
    await ruf({ nummer: "+493012345601", personId: 7, name: "Kunde Eins", sofort: true }); await w.bis(async () => (await w.twilio()) === 1); await w.amRuf("accept");
    await w.s.getByRole("button", { name: "Verkleinern" }).first().click(); await w.s.waitForTimeout(300);
    await ruf({ nummer: "+493012345602", personId: 8, name: "Kunde Zwei" }); await w.s.waitForTimeout(400);
    ok("Es geht auf und sagt, dass gerade telefoniert wird", /Du telefonierst gerade/.test(await w.s.locator(".fi-tel").innerText().catch(() => "")) && (await w.twilio()) === 1);
  });

  // ── NACH DEM GESPRÄCH ─────────────────────────────────────────────────────
  await fall("Neu geladen nach dem Auflegen", { handy: true }, async (w) => {
    await w.gespraech();
    ok("Im Gespräch steht der Satz zur Aufzeichnung über dem ersten Satz", /Sag zuerst: „Dieses Gespräch wird .*aufgezeichnet/.test(await w.cga("anruf").innerText()));
    await w.s.getByRole("textbox", { name: "Mitschreiben" }).fill("Will 300.000, Partner ruft Mittwoch an."); await w.amRuf("ende"); await w.cga("nachbereitung").waitFor();
    await w.s.reload(); await w.cga("nachbereitung").waitFor();
    ok("Gespräch und Mitschrift stehen wieder da", (await w.cga("notiz").inputValue()) === "Will 300.000, Partner ruft Mittwoch an.");
    await w.cga("ergebnis").getByRole("button", { name: "Interesse", exact: true }).click();
    ok("… und das Ergebnis geht an genau diesen Anruf", await w.bis(async () => post(w, /\/anruf\/\d+\/ergebnis$/).some((g) => g.b.notiz === "Will 300.000, Partner ruft Mittwoch an.")), post(w, /ergebnis$/));
  });
  await fall("Vertippt", {}, async (w) => {
    await w.gespraech(); const id = (await w.ev("anruf-stand")).at(-1).callId; await w.amRuf("ende"); await w.cga("nachbereitung").waitFor();
    await w.cga("ergebnis").getByRole("button", { name: "Kein Interesse" }).click(); await w.cga("quittung").waitFor();
    const hier = w.lead();
    await w.cga("quittung-aendern").click(); await w.cga("nachbereitung").waitFor();
    ok("„Ändern“ öffnet genau dieses Gespräch", w.lead() === "k101" && new URL(w.s.url()).searchParams.get("anruf") === String(id), w.s.url());
    await w.s.waitForTimeout(300); await w.cga("ergebnis").getByRole("button", { name: "Mailbox" }).click(); await w.s.waitForTimeout(500);
    ok("… das Richtige geht an denselben Anruf, nie als zweiter an den Lead", post(w, new RegExp(`/anruf/${id}/ergebnis$`)).map((g) => g.b.ergebnis).join() === "erreicht_kein_interesse,mailbox" && post(w, /\/lead\/k101\/ergebnis$/).length === 0, post(w, /ergebnis$/));
    ok("… danach steht er wieder dort, wo er war", w.lead() === hier, { hier, jetzt: w.lead() });
  });
  await fall("Kurz einen anderen Lead ansehen", { vorher: { anruf: "fertig" } }, async (w) => {
    await w.gespraech(); await w.amRuf("ende"); await w.cga("uebernehmen").waitFor();
    await w.cga("ergebnis").getByRole("button", { name: "Interesse", exact: true }).click();
    await w.cga("aufgaben").locator("input").first().uncheck();
    await w.cga("mail").locator("summary").click(); await w.cga("mail").getByRole("textbox", { name: "Text" }).fill("Guten Tag Mia Muster,\n\nmein eigener Text.");
    await w.s.locator('[data-key="k103"]').click(); await w.s.waitForTimeout(400); await w.s.getByRole("button", { name: "Zurück dorthin" }).click(); await w.cga("uebernehmen").waitFor(); await w.s.waitForTimeout(300);
    await w.cga("mail").locator("summary").click();
    ok("Wahl, Aufgabe und Mailtext sind noch seine", (await w.cga("ergebnis").locator('[aria-pressed="true"]').innerText()) === "Interesse" && !(await w.cga("aufgaben").locator("input").first().isChecked()) && /mein eigener Text/.test(await w.cga("mail").getByRole("textbox", { name: "Text" }).inputValue()));
    await w.cga("uebernehmen").click(); await w.bis(async () => post(w, /entwurf$/).length === 1);
    ok("… „Übernehmen“ legt SEINE Mail ab", /mein eigener Text/.test(post(w, /entwurf$/)[0]?.b.text ?? "") && post(w, /uebernehmen$/)[0]?.b.aufgaben.length === 0);
    // Das letzte Wort kommt erst, wenn der nächste Lead dasteht.
    await w.bis(async () => post(w, /\/offen$/).at(-1)?.b.offen === false);
    const offen = post(w, /\/offen$/);
    ok("Der Server weiß, wann das Gespräch vor ihm liegt und wann nicht mehr", offen[0]?.b.offen === true && offen.at(-1)?.b.offen === false, offen.map((g) => g.b));
  });
  await fall("Weiter ohne Ergebnis, mit Notiz, und noch einmal zurück", {}, async (w) => {
    await w.gespraech(); const id = (await w.ev("anruf-stand")).at(-1).callId; await w.s.getByRole("textbox", { name: "Mitschreiben" }).fill("Ruft selbst zurück"); await w.amRuf("ende"); await w.cga("nachbereitung").waitFor(); await w.s.waitForTimeout(800);
    await w.cga("spaeter").click(); await w.bis(async () => w.lead() !== "k101");
    ok("Seine Notiz geht vorher an den Lead", post(w, /notiz$/).length === 1, post(w, /notiz$/));
    await w.s.evaluate(([p, x]) => (window as any).__nav(`${p}?lead=k101&anruf=${x}`), [SEITE, id] as const); await w.cga("nachbereitung").waitFor(); await w.s.waitForTimeout(800);
    await w.cga("spaeter").click(); await w.s.waitForTimeout(500);
    ok("… und beim zweiten Besuch nicht noch einmal", post(w, /notiz$/).length === 1, post(w, /notiz$/));
  });
  await fall("Aus dem Angebot wird mitten im Gespräch eine Karte", { lead: "a7" }, async (w) => {
    await w.gespraech(); await w.amRuf("ende"); await w.cga("nachbereitung").waitFor();
    w.lage.umzug = { a7: "k102" };
    await w.s.reload();
    ok("Die Seite steht unter der Karte, das Gespräch wartet dort weiter", (await w.bis(async () => w.lead() === "k102", 6_000)) && (await w.bis(async () => (await w.cga("nachbereitung").count()) === 1)) && (await w.cga("amtelefon").count()) === 0, { l: w.lead(), n: await w.cga("nachbereitung").count() });
  });
  await fall("„Später entscheiden“", { vorher: { anruf: "fertig" } }, async (w) => {
    await w.gespraech(); await w.amRuf("ende"); await w.cga("uebernehmen").waitFor(); await w.s.waitForTimeout(200);
    await w.cga("spaeter").click(); await w.bis(async () => w.lead() !== "k101");
    ok("Der Server erfährt es: Die KI trägt hier nichts allein ein", post(w, /\/offen$/).at(-1)?.b.spaeter === true, post(w, /\/offen$/).map((g) => g.b));
  });
  await fall("Die KI braucht lange", { uhr: true }, async (w) => {
    await w.cga("anrufen").click(); for (let i = 0; i < 30 && !(await w.twilio()); i++) { await w.s.clock.fastForward(300); await w.s.waitForTimeout(40); }
    await w.amRuf("accept"); await w.s.waitForTimeout(80); await w.amRuf("ende"); await w.cga("nachbereitung").waitFor();
    for (let i = 0; i < 50; i++) { await w.s.clock.fastForward(3_000); await w.s.waitForTimeout(30); }
    ok("Nach zwei Minuten: „Kommt später“", /Kommt später/.test(await w.cga("nachbereitung").locator("h3").innerText()));
    w.lage.anruf = "fertig";
    for (let i = 0; i < 12 && !(await w.cga("uebernehmen").count()); i++) { await w.s.clock.fastForward(5_000); await w.s.waitForTimeout(60); }
    ok("… bleibt er sitzen, erscheint der Vorschlag von selbst", (await w.cga("uebernehmen").count()) === 1);
  });

  // ── DIE REIHE ─────────────────────────────────────────────────────────────
  await fall("Die Technik hat schon eingetragen, die Liste lädt nach", { lead: "k109", uhr: true }, async (w) => {
    await w.cga("anrufen").click(); for (let i = 0; i < 30 && !(await w.twilio()); i++) { await w.s.clock.fastForward(300); await w.s.waitForTimeout(40); }
    w.lage.anruf = "technik"; w.lage.liste = (l) => ({ ...l, zeilen: l.zeilen.map((z) => (z.key === "k109" ? { ...z, dran: false, wiederAm: "Wieder dran am Mi 23.12." } : z)) });
    await w.amRuf("ende"); await w.cga("naechster").waitFor(); for (let i = 0; i < 24; i++) { await w.s.clock.fastForward(3_000); await w.s.waitForTimeout(25); }
    ok("Der Lead in Arbeit behält seinen Platz in der Liste", (await w.s.locator('[data-key="k109"]').count()) === 1);
    await w.cga("naechster").click(); await w.s.clock.fastForward(300); await w.s.waitForTimeout(150);
    ok("„Weiter zum Nächsten“ geht nach unten, nicht zurück an den Anfang", w.lead() === "k107", w.lead());
  });
  await fall("Ein Rückruf wird fällig, während er unten arbeitet", { lead: "k106", vorher: { liste: (l) => ({ ...l, zeilen: l.zeilen.map((z) => (z.key === "k108" ? { ...z, dran: true, faelligUm: new Date(Date.now() - 60_000).toISOString() } : z)) }) } }, async (w) => {
    ok("Oben steht, wer jetzt auf seinen Anruf wartet", /Rückruf jetzt:\s+Paula Probst, zugesagt für \d\d:\d\d/.test(await w.cga("eilig").innerText()), await w.cga("eilig").innerText().catch(() => "keine Zeile"));
    await w.bild("eilig");
    await w.s.waitForTimeout(1_100); await w.s.keyboard.press("n");
    ok("N führt zuerst zu ihm", await w.bis(async () => w.lead() === "k108"), w.lead());
  });
  await fall("Beim Lead ist es Nacht", { lead: "a7" }, async (w) => {
    await w.s.waitForTimeout(1_100); await w.s.keyboard.press("Enter"); await w.s.waitForTimeout(400);
    ok("Enter ruft um 03:40 niemanden an", (await w.ev("anrufen")).length === 0);
    ok("Die Karte sagt es, mit Versuchen und Ortszeit nebeneinander", /dort 03:40 · Noch nie angerufen/.test(await w.cga("anruf").innerText()) && /Trotzdem anrufen/.test(await w.cga("anrufen").innerText()) && /Nacht/.test(await w.cga("nachts").innerText()), await w.cga("anruf").innerText());
    await w.cga("anrufen").click();
    ok("… ein bewusster Klick geht", await w.bis(async () => (await w.twilio()) === 1));
  });

  ok("Kein Absturz der Seite in allen Durchläufen", abstuerze.length === 0, abstuerze.slice(0, 4));
  await browser.close();
  console.log(`\n${fehler.length === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${fehler.length} rot`);
  if (fehler.length) console.log(fehler.map((f) => `  · ${f}`).join("\n"));
  process.exit(fehler.length === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
