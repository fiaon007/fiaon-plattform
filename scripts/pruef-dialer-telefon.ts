// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-611 — DAS TELEFON ALS WÄHLWERK DER ANRUFSEITE (21.12.2026)
//
// Geprüft wird das ECHTE Bauteil (client/src/components/Softphone.tsx) im Browser — gebündelt mit esbuild, ohne vite, ohne
// Server, ohne Datenbank. Twilio und jede Server-Antwort sind Attrappen: Es geht kein Anruf raus, kein Ausweis, keine Notiz.
//
// ── WARUM NICHT ÜBER DEN QUELLTEXT ─────────────────────────────────────────
// Die Fehler, um die es hier geht, sind Wettläufe: aufgelegt, WÄHREND der Server antwortet; ein altes „aufgelegt“, das erst
// kommt, wenn schon der nächste Anruf läuft. Im Quelltext sieht beides richtig aus. Nur wer die Reihenfolge erzwingt, sieht
// es — deshalb lässt sich hier jede Antwort anhalten (`halten`) und einzeln freigeben.
//
// ── ROT-PROBE ──────────────────────────────────────────────────────────────
// Ein Prüfstand muss rot werden können. Mit E611_GEGEN=<Datei> läuft er gegen eine andere Fassung des Telefons, z. B. gegen
// die von vor E-611 (git show 007d40ee:client/src/components/Softphone.tsx): Dort müssen Geister-Anruf, zweiter Anruf im
// Gespräch und die fehlenden Meldungen auffallen.
//
//   bash …/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-dialer-telefon.ts
//   E611_BILD=<Ordner> legt drei Bilder ab (Gespräch in der Ecke, Absage, Handy).
// ═══════════════════════════════════════════════════════════════════════════
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { chromium, type Page, type Route } from "playwright";
import { DIALER_QUELLE } from "../shared/fiaon-global-dialer";
import { telefonBereit } from "../client/src/lib/office-zustand";

const BAUM = path.resolve(import.meta.dirname, "..");
const GEGEN = process.env.E611_GEGEN ? path.resolve(process.env.E611_GEGEN) : null;
const BILD = process.env.E611_BILD ? path.resolve(process.env.E611_BILD) : null;
const ADRESSE = "https://telefon.pruefstand.invalid/";

let gruen = 0;
const fehler: string[] = [];
const titel = (t: string) => console.log(`\n── ${t} ${"─".repeat(Math.max(0, 68 - t.length))}`);
function ok(name: string, bedingung: boolean, hinweis: unknown = ""): void {
  if (bedingung) { gruen++; console.log(`  ok    ${name}`); return; }
  fehler.push(name);
  console.log(`  ROT   ${name}${hinweis !== "" ? `  → ${typeof hinweis === "string" ? hinweis : JSON.stringify(hinweis)}` : ""}`);
}

// ── Die Twilio-Attrappe ─────────────────────────────────────────────────────
// Sie benimmt sich an den drei Stellen wie das echte SDK (2.18.3), auf die es ankommt: `connect` wartet, ein zweites
// `connect` während eines Anrufs wirft, und das Ende eines Anrufs kommt als Ereignis NACH `disconnect()` — nicht darin.
const TWILIO_ATTRAPPE = `
  class Sender {
    constructor() { this.h = {}; }
    on(n, f) { (this.h[n] = this.h[n] || []).push(f); return this; }
    removeAllListeners() { this.h = {}; return this; }
    emit(n, ...a) { const l = this.h[n] || []; if (n === "error" && !l.length) throw new Error("error ohne Zuhörer"); l.slice().forEach((f) => f(...a)); }
  }
  const T = (window.__tel = window.__tel || { anrufe: [], geraete: [], mikrofone: [], connectFehler: null, connectHalten: null, endeNach: 30 });
  export class Device extends Sender {
    constructor(token) {
      super(); this.token = token; this.state = "registered"; this.aktiv = null; this.edge = "frankfurt";
      this.audio = { addProcessor: async () => {}, isOutputSelectionSupported: false, setInputDevice: async (id) => { T.mikrofone.push(id); } };
      T.geraete.push(this);
    }
    async register() {} updateToken(t) { this.token = t; } destroy() { this.state = "destroyed"; }
    async connect(o) {
      if (this.aktiv) throw new Error("A Call is already active");
      if (T.connectHalten) await T.connectHalten;
      if (T.connectFehler) throw T.connectFehler;
      const c = new Sender(); const d = this;
      c.params = o.params; c.zu = false; c.getrennt = 0; c.stumm = null;
      c.mute = (b) => { c.stumm = b; }; c.sendDigits = () => {}; c.getRemoteStream = () => null;
      c.ende = () => { if (c.zu) return; c.zu = true; d.aktiv = null; c.emit("disconnect", c); };
      c.disconnect = () => { c.getrennt += 1; setTimeout(c.ende, T.endeNach); };
      d.aktiv = c; T.anrufe.push(c); return c;
    }
  }
`;

async function buendeln(): Promise<{ js: string; css: string }> {
  const r = await build({
    stdin: {
      contents: [
        'import { createRoot } from "react-dom/client";',
        'import { createElement } from "react";',
        'import { Softphone } from "@/components/Softphone";',
        'import * as zustand from "@/lib/office-zustand";',
        "window.__zustand = zustand;",
        'window.__wurzel = createRoot(document.getElementById("root"));',
        "window.__wurzel.render(createElement(Softphone));",
      ].join("\n"),
      resolveDir: BAUM, loader: "tsx", sourcefile: "pruef-dialer-telefon-eintrag.tsx",
    },
    bundle: true, write: false, outdir: "/aus", format: "iife", platform: "browser", jsx: "automatic", logLevel: "error",
    tsconfig: path.join(BAUM, "tsconfig.json"),
    define: { "import.meta.env": '{"PROD":true,"DEV":false}', "process.env.NODE_ENV": '"production"' },
    loader: { ".png": "empty", ".jpg": "empty", ".webp": "empty", ".svg": "empty", ".woff2": "empty", ".mp3": "empty", ".mp4": "empty" },
    plugins: [{
      name: "attrappen",
      setup(b) {
        b.onResolve({ filter: /^@twilio\/voice-sdk$/ }, () => ({ path: "twilio", namespace: "attrappe" }));
        b.onLoad({ filter: /.*/, namespace: "attrappe" }, () => ({ contents: TWILIO_ATTRAPPE, loader: "js" }));
        if (GEGEN) b.onLoad({ filter: /components\/Softphone\.tsx$/ }, () => ({ contents: readFileSync(GEGEN, "utf8"), loader: "tsx" }));
      },
    }],
  });
  return { js: r.outputFiles.find((f) => f.path.endsWith(".js"))!.text, css: r.outputFiles.find((f) => f.path.endsWith(".css"))?.text ?? "" };
}

// ── Der Server als Attrappe ─────────────────────────────────────────────────
type Antwort = { status?: number; json: unknown };
interface Lage { gesendet: { pfad: string; methode: string; body: any }[]; ausweis: (body: any) => Antwort | Promise<Antwort>; stand: () => Antwort | Promise<Antwort>; lage: () => Antwort; notiz: Antwort }

const FIRMA = { id: 501, name: "Muster Handel GmbH" };
const LEAD = "+493012345601";
const LEAD2 = "+493012345602";
let naechsteId = 9000;
const ausweisGut = (mehr: Record<string, unknown> = {}) => (body: any): Antwort => ({
  json: { ok: true, token: "t", identitaet: "agent-5", nummer: body.nummer, callId: ++naechsteId, maxMinuten: 60, anruftPerson: null, mehrdeutig: false, zuordnungPflicht: true, anzeige: "", ...mehr },
});
const mitFirma = ausweisGut({ anruftFirma: FIRMA });
const STAND = { ok: true, bereit: true, abgeschaltet: false, hinweis: "", maxMinuten: 60, offene: [], zuletzt: [], testkonto: false, agentId: 5, handy: "+491700000001", kontingent: null };

/** Eine Antwort, die erst kommt, wenn der Prüfstand sie freigibt — so lässt sich „währenddessen aufgelegt“ erzwingen. */
function halten<T>(): { warten: Promise<T>; los: (wert: T) => void } {
  let los!: (wert: T) => void;
  const warten = new Promise<T>((r) => { los = r; });
  return { warten, los };
}

async function main(): Promise<void> {
  console.log("\n══ Prüfstand E-611: Telefon ↔ Anrufseite ══");
  if (GEGEN) console.log(`   ROT-PROBE gegen ${GEGEN}`);

  titel("1. telefonBereit (rein)");
  {
    let rufe = 0;
    const ab = telefonBereit.abonnieren(() => { rufe += 1; });
    ok("Am Anfang nicht bereit", telefonBereit.lesen() === false);
    telefonBereit.setzen(true); telefonBereit.setzen(true);
    ok("Bereit → true, und nur EIN Ruf an die Zuhörer", telefonBereit.lesen() === true && rufe === 1, rufe);
    ab(); telefonBereit.setzen(false);
    ok("Nach dem Abmelden hört niemand mehr", rufe === 1 && telefonBereit.lesen() === false, rufe);
  }

  const { js, css } = await buendeln();
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const seitenFehler: string[] = [];

  /** Eine frische Seite mit frischem Telefon. */
  const oeffnen = async (o: { lage?: Partial<Lage>; vorher?: string; handy?: boolean; bereitAbwarten?: boolean } = {}) => {
    const lage: Lage = {
      gesendet: [], ausweis: mitFirma, stand: () => ({ json: STAND }), lage: () => ({ json: { ok: true, status: "gewaehlt" } }), notiz: { json: { ok: true } }, ...o.lage,
    };
    const kontext = await browser.newContext({
      viewport: o.handy ? { width: 390, height: 844 } : { width: 1360, height: 860 }, isMobile: !!o.handy, hasTouch: !!o.handy,
      permissions: ["microphone"],
    });
    const seite = await kontext.newPage();
    seite.setDefaultTimeout(5_000);
    seite.on("pageerror", (e) => { seitenFehler.push(String(e).slice(0, 200)); });
    // tsx hängt benannten Funktionen einen Helfer an, den es im Browser nicht gibt.
    await seite.addInitScript("globalThis.__name = (f) => f;");
    await seite.addInitScript(() => {
      const w = window as any;
      w.__ereignisse = []; w.__schleier = 0;
      for (const n of ["fiaon-anruf-stand", "fiaon-anruf-ende", "fiaon-anruf-abgelehnt"]) window.addEventListener(n, (e) => w.__ereignisse.push({ n, d: { ...(e as CustomEvent).detail } }));
      new MutationObserver(() => { if (document.querySelector(".ab-schleier")) w.__schleier += 1; }).observe(document, { childList: true, subtree: true });
      w.__rufen = (d: unknown) => window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: d }));
      w.__auflegen = () => window.dispatchEvent(new CustomEvent("fiaon-auflegen"));
    });
    if (o.vorher) await seite.addInitScript(o.vorher);
    await seite.route("**/*", async (route: Route) => {
      const req = route.request();
      const url = new URL(req.url());
      const liefern = (a: Antwort) => route.fulfill({ status: a.status ?? 200, contentType: "application/json", body: JSON.stringify(a.json) }).catch(() => {});
      if (!url.pathname.startsWith("/api/")) {
        if (url.pathname === "/") return route.fulfill({ contentType: "text/html; charset=utf-8", body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#fff;font-family:system-ui}</style><style>${css}</style><div id="root"></div><script src="/telefon.js"></script>` });
        if (url.pathname === "/telefon.js") return route.fulfill({ contentType: "text/javascript; charset=utf-8", body: js });
        return route.fulfill({ status: 404, body: "" });
      }
      const pfad = url.pathname.replace(/^\/api\/fiaon/, "");
      let body: any = null;
      try { body = req.postDataJSON(); } catch { /* kein JSON */ }
      lage.gesendet.push({ pfad, methode: req.method(), body });
      if (pfad === "/telefon/stand") return liefern(await lage.stand());
      if (pfad === "/telefon/richtlinie") return liefern({ json: { ok: true, offen: false, hinweisSatz: "Dieses Gespräch wird aufgezeichnet.", text: null } });
      if (pfad === "/telefon/ausweis") return liefern(body?.nurVerlaengern ? { json: { ok: true, token: "t0" } } : await lage.ausweis(body));
      if (/^\/telefon\/\d+\/lage$/.test(pfad)) return liefern(lage.lage());
      if (/^\/agent\/firmen\/\d+\/notiz$/.test(pfad)) return liefern(lage.notiz);
      if (pfad === "/telefon/wem") return liefern({ json: { ok: true, person: null, firma: FIRMA, anzeige: `Du rufst ${FIRMA.name} an (Firmen-Lead).`, mehrdeutig: false } });
      return liefern({ json: { ok: true } });
    });
    await seite.goto(ADRESSE);
    if (o.bereitAbwarten !== false) await seite.waitForFunction("!!document.querySelector('.fi-telefonknopf')", null, { timeout: 15_000 });
    return { seite, lage, zu: () => kontext.close() };
  };

  const warte = (s: Page, ms = 120) => s.waitForTimeout(ms);
  const ereignisse = (s: Page, n: string): Promise<any[]> => s.evaluate((name) => (window as any).__ereignisse.filter((e: any) => e.n === name).map((e: any) => e.d), n);
  const letzterStand = async (s: Page) => (await ereignisse(s, "fiaon-anruf-stand")).at(-1);
  const rufen = (s: Page, d: Record<string, unknown>) => s.evaluate((x) => (window as any).__rufen(x), d);
  const auflegen = (s: Page) => s.evaluate(() => (window as any).__auflegen());
  const anrufe = (s: Page): Promise<number> => s.evaluate(() => (window as any).__tel?.anrufe.length ?? 0);
  const amRuf = (s: Page, was: string, nr = -1) => s.evaluate(([w, i]) => { const c = (window as any).__tel?.anrufe.at(i as number); if (!c) return; if (w === "ende") c.ende(); else c.emit(w as string); }, [was, nr] as const);
  const ausweise = (l: Lage) => l.gesendet.filter((g) => g.pfad === "/telefon/ausweis" && !g.body?.nurVerlaengern);
  const beimServerAufgelegt = (l: Lage) => l.gesendet.filter((g) => /^\/telefon\/\d+\/auflegen$/.test(g.pfad)).map((g) => Number(g.pfad.split("/")[2]));
  /** Wartet, bis die Bedingung stimmt (höchstens 4 s) — kürzer als feste Pausen und nicht vom Mac abhängig. */
  const bis = async (s: Page, f: () => Promise<boolean>) => { for (let i = 0; i < 80; i++) { if (await f()) return true; await s.waitForTimeout(50); } return false; };
  const lead = (mehr: Record<string, unknown> = {}) => ({ nummer: LEAD, personId: null, name: null, firmaId: FIRMA.id, angebotId: 77, sofort: true, quelle: DIALER_QUELLE, ...mehr });

  /** Bricht ein Abschnitt ab (z. B. fehlt in der Rot-Probe ein Knopf), ist das EIN Fund — die übrigen laufen trotzdem. */
  const abschnitt = async (f: () => Promise<void>) => {
    try { await f(); } catch (e) { ok(`Abschnitt läuft durch`, false, String((e as Error)?.message ?? e).split("\n")[0].slice(0, 160)); }
  };

  try {
    // ═══════════════════════════════════════════════════════════════════════
    titel("2. Bereit-Anzeige, und ein Klick vor der Zeit");
    await abschnitt(async () => {
      const h = halten<Antwort>();
      const { seite, zu } = await oeffnen({ lage: { stand: () => h.warten }, bereitAbwarten: false });
      await seite.waitForFunction("!!window.__zustand");
      await warte(seite, 200);
      const lesen = () => seite.evaluate(() => (window as any).__zustand.telefonBereit?.lesen());
      ok("Ohne Stand vom Server: nicht bereit", (await lesen()) === false, await lesen());
      await rufen(seite, lead());
      const ab = await ereignisse(seite, "fiaon-anruf-abgelehnt");
      ok("Sofort-Wahl vor der Zeit: Absage mit Satz, Firma, Angebot und Herkunft",
        ab.length === 1 && /lädt noch/.test(ab[0].grund) && ab[0].firmaId === 501 && ab[0].angebotId === 77 && ab[0].quelle === DIALER_QUELLE, ab);
      h.los({ json: STAND });
      ok("Mit Stand: bereit", await bis(seite, async () => (await lesen()) === true));
      ok("… und der frühe Klick wählt nicht nachträglich", (await anrufe(seite)) === 0);
      await seite.evaluate(() => (window as any).__wurzel.unmount());
      ok("Abgebaut (Abmelden): wieder nicht bereit", (await lesen()) === false);
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("3. Ein Klick, ein Anruf, ein Ende");
    await abschnitt(async () => {
      const { seite, lage, zu } = await oeffnen();
      await rufen(seite, lead());
      ok("Es wird gewählt — ohne zweiten Klick", await bis(seite, async () => (await anrufe(seite)) === 1));
      const aw = ausweise(lage);
      ok("Der Ausweis bekommt Nummer, Firma, Angebot und Herkunft",
        aw.length === 1 && aw[0].body.nummer === LEAD && aw[0].body.firmaId === 501 && aw[0].body.angebotId === 77 && aw[0].body.quelle === DIALER_QUELLE, aw.map((a) => a.body));
      ok("Das Telefon steht gleich in der Ecke — nie ein Schleier über der Seite",
        (await seite.locator(".ab-flaeche.konsole").count()) === 1 && (await seite.evaluate(() => (window as any).__schleier)) === 0,
        { konsole: await seite.locator(".ab-flaeche.konsole").count(), schleier: await seite.evaluate(() => (window as any).__schleier) });
      const st = await letzterStand(seite);
      ok("Stand: wählt, mit Kennung, Nummer, Firma, Herkunft",
        st?.aktiv === true && st.phase === "waehlt" && st.callId > 9000 && st.nummer === LEAD && st.firmaId === 501 && st.quelle === DIALER_QUELLE && st.personId === null, st);
      await amRuf(seite, "ringing"); await warte(seite);
      ok("Stand: klingelt", (await letzterStand(seite))?.phase === "klingelt", await letzterStand(seite));
      await amRuf(seite, "accept"); await warte(seite);
      ok("Stand: Gespräch", (await letzterStand(seite))?.phase === "gespraech", await letzterStand(seite));
      const text = await seite.locator(".fi-tel").innerText();
      ok("Im Gespräch steht der Firmenname, nicht „Unbekannte Nummer“", text.includes(FIRMA.name) && !/Unbekannte Nummer/.test(text), text.slice(0, 200));
      if (BILD) { mkdirSync(BILD, { recursive: true }); await warte(seite, 700); await seite.screenshot({ path: path.join(BILD, "gespraech.png") }); }
      await seite.waitForTimeout(1300);
      ok("Vor dem Ende: noch keine Schlussmeldung", (await ereignisse(seite, "fiaon-anruf-ende")).length === 0);
      await amRuf(seite, "ende"); await warte(seite, 250);
      const en = await ereignisse(seite, "fiaon-anruf-ende");
      ok("Genau EINE Schlussmeldung", en.length === 1, en);
      ok("… vollständig: Kennung, Firma, Angebot, Dauer, verbunden, Aufnahme, Weg, Herkunft",
        en[0]?.callId === st?.callId && en[0]?.firmaId === 501 && en[0]?.angebotId === 77 && en[0]?.nummer === LEAD && en[0]?.dauerSek >= 1 && en[0]?.dauerSek <= 4
        && en[0]?.verbunden === true && en[0]?.mitAufnahme === true && en[0]?.weg === "browser" && en[0]?.quelle === DIALER_QUELLE, en[0]);
      const alle: any[] = await seite.evaluate(() => (window as any).__ereignisse);
      const iEnde = alle.findIndex((e) => e.n === "fiaon-anruf-ende");
      const iFrei = alle.map((e) => e.n === "fiaon-anruf-stand" && e.d.aktiv === false).lastIndexOf(true, iEnde < 0 ? 0 : iEnde);
      ok("„Kein Anruf mehr“ kommt vor der Schlussmeldung", iEnde > 0 && iFrei === iEnde - 1, { iEnde, iFrei });
      ok("Keine Karte „Letztes Gespräch“, und das Telefon räumt seinen Platz",
        (await seite.locator('[data-ansicht="nach"]').count()) === 0 && (await seite.locator(".ab-flaeche, .ab-pille").count()) === 0);
      await seite.locator(".fi-telefonknopf").click(); await warte(seite);
      ok("… auch wer das Telefon danach selbst öffnet, findet ein leeres Wählfeld und keine Frage zum Lead",
        (await seite.locator('[data-ansicht="nach"]').count()) === 0 && (await seite.locator(".fi-tel-anzeige").inputValue()) === "");
      await seite.locator('.ab-griff-knoepfe [aria-label="Schließen"]').click(); await warte(seite);
      ok("Kein „Nächster aus der Liste“", !lage.gesendet.some((g) => g.pfad === "/telefon/naechster"));
      ok("Keine Absage", (await ereignisse(seite, "fiaon-anruf-abgelehnt")).length === 0);

      // Der nächste Lead, gleich danach.
      await rufen(seite, lead({ nummer: LEAD2, firmaId: 502, angebotId: null }));
      ok("Der nächste Lead wird gewählt", await bis(seite, async () => (await anrufe(seite)) === 2));
      await amRuf(seite, "ende"); await warte(seite, 200);
      const en2 = await ereignisse(seite, "fiaon-anruf-ende");
      ok("Besetzt / niemand da: eine Meldung, nicht verbunden, 0 Sekunden, keine Aufnahme",
        en2.length === 2 && en2[1].verbunden === false && en2[1].dauerSek === 0 && en2[1].mitAufnahme === false && en2[1].nummer === LEAD2, en2[1]);
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("4. Während eines Gesprächs wird NICHTS angefasst");
    await abschnitt(async () => {
      const { seite, lage, zu } = await oeffnen();
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "ringing"); await amRuf(seite, "accept"); await warte(seite);
      const vorher = await letzterStand(seite);
      for (const [was, d] of [["Sofort-Wahl", lead({ nummer: LEAD2, firmaId: 502 })], ["Kundenkarte (ohne sofort)", { nummer: LEAD2, personId: 7, name: "Erika Muster" }]] as const) {
        const n = (await ereignisse(seite, "fiaon-anruf-abgelehnt")).length;
        await rufen(seite, d); await warte(seite);
        const ab = await ereignisse(seite, "fiaon-anruf-abgelehnt");
        ok(`${was}: Absage mit klarem Satz`, ab.length === n + 1 && /telefonierst gerade/.test(ab.at(-1).grund), ab.at(-1));
        ok("… der laufende Anruf bleibt, wie er war", JSON.stringify(await letzterStand(seite)) === JSON.stringify(vorher) && (await anrufe(seite)) === 1, await letzterStand(seite));
      }
      ok("… und lässt sich weiter auflegen", (await seite.locator(".fi-tel-auflegen").count()) === 1);
      ok("Auch im Telefon steht der Satz", /telefonierst gerade/.test(await seite.locator(".fi-tel").innerText()));
      await auflegen(seite); await warte(seite, 250);
      ok("„fiaon-auflegen“ trennt die Leitung", (await seite.evaluate(() => (window as any).__tel.anrufe[0].getrennt)) === 1);
      ok("… und trotz des nachträglichen SDK-Ereignisses gibt es nur EIN Ende", (await ereignisse(seite, "fiaon-anruf-ende")).length === 1, await ereignisse(seite, "fiaon-anruf-ende"));
      // Danach ruft die Hotline an: Das ist ein anderes Gespräch und darf den eigenen Anruf nicht ein zweites Mal beenden.
      await seite.evaluate(() => (window as any).__fiaonTelefonTest("+493099999901", 4712));
      await seite.locator(".fi-ein-an").click(); await warte(seite); await auflegen(seite); await warte(seite, 200);
      ok("Ein angenommener Anruf danach meldet das alte Ende nicht noch einmal", (await ereignisse(seite, "fiaon-anruf-ende")).length === 1);
      ok("Ohne Anruf tut „fiaon-auflegen“ nichts", await (async () => { await auflegen(seite); await warte(seite); return (await ereignisse(seite, "fiaon-anruf-ende")).length === 1; })());

      // Zwei Klicks im selben Augenblick.
      const vorAusweis = ausweise(lage).length;
      await seite.evaluate((d) => { (window as any).__rufen(d); (window as any).__rufen(d); }, lead());
      await bis(seite, async () => (await anrufe(seite)) === 2); await warte(seite, 200);
      ok("Doppelklick: ein Anruf, eine Absage", (await anrufe(seite)) === 2 && ausweise(lage).length === vorAusweis + 1 && (await ereignisse(seite, "fiaon-anruf-abgelehnt")).length === 3, { anrufe: await anrufe(seite) });
      await zu();
    });
    await abschnitt(async () => {
      const { seite, zu } = await oeffnen();
      await seite.evaluate(() => (window as any).__fiaonTelefonTest("+493099999901", 4712));
      await seite.locator(".fi-ein-an").click(); await warte(seite);
      const st = await letzterStand(seite);
      ok("Angenommener Anruf: Stand ohne Firma und ohne Herkunft (nicht das Gespräch der Anrufseite)", st?.phase === "gespraech" && st.callId === 4712 && st.firmaId === null && st.quelle === null, st);
      await rufen(seite, lead()); await warte(seite, 250);
      ok("… auch da wird nicht dazwischen gewählt", (await anrufe(seite)) === 0 && (await ereignisse(seite, "fiaon-anruf-abgelehnt")).length === 1 && (await letzterStand(seite))?.phase === "gespraech");
      await auflegen(seite); await warte(seite, 200);
      ok("Ein angenommener Anruf meldet KEIN „fiaon-anruf-ende“", (await ereignisse(seite, "fiaon-anruf-ende")).length === 0);
      ok("… und behält die freiwillige Karte", (await seite.locator('[data-ansicht="nach"]').count()) === 1);
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("5. Aufgelegt bei „Verbinde …“ — kein Geister-Anruf");
    await abschnitt(async () => {
      const h = halten<Antwort>();
      let erster = true;
      const { seite, lage, zu } = await oeffnen({ lage: { ausweis: (b) => { if (erster) { erster = false; return h.warten; } return mitFirma(b); } } });
      await rufen(seite, lead());
      await bis(seite, async () => ausweise(lage).length === 1);
      await auflegen(seite); await warte(seite);
      const en = await ereignisse(seite, "fiaon-anruf-ende");
      ok("Aufgelegt, während der Server antwortet: Ende sofort, ohne Kennung", en.length === 1 && en[0].callId === null && en[0].verbunden === false, en);
      // Gleich der nächste — und ERST DANN kommt die alte Antwort.
      await rufen(seite, lead({ nummer: LEAD2, firmaId: 502 }));
      await bis(seite, async () => (await anrufe(seite)) === 1);
      h.los(mitFirma({ nummer: LEAD })); await warte(seite, 300);
      const ziele: string[] = await seite.evaluate(() => (window as any).__tel.anrufe.map((c: any) => c.params.An));
      ok("Die späte Antwort wählt niemanden an", JSON.stringify(ziele) === JSON.stringify([LEAD2]), ziele);
      ok("… und der Server erfährt, dass dieser Anruf nicht kam", beimServerAufgelegt(lage).includes(naechsteId), { gemeldet: beimServerAufgelegt(lage), naechsteId });
      ok("… der neue Anruf zeigt weiter SEINE Nummer", (await letzterStand(seite))?.nummer === LEAD2 && (await letzterStand(seite))?.phase === "waehlt", await letzterStand(seite));
      await zu();
    });
    await abschnitt(async () => {
      const { seite, lage, zu } = await oeffnen({ vorher: "window.__tel = { anrufe: [], geraete: [], mikrofone: [], connectFehler: null, endeNach: 30 }; window.__tel.connectHalten = new Promise((r) => { window.__losVerbinden = r; });" });
      await rufen(seite, lead());
      await bis(seite, async () => ausweise(lage).length === 1); await warte(seite, 300);
      await seite.locator(".fi-tel-auflegen").click(); await warte(seite);
      await seite.evaluate(() => { (window as any).__losVerbinden(); }); await warte(seite, 250);
      const c = await seite.evaluate(() => (window as any).__tel.anrufe.map((x: any) => x.getrennt));
      ok("Aufgelegt, während das SDK verbindet: der Ruf wird sofort getrennt", JSON.stringify(c) === "[1]", c);
      ok("… die Anzeige bleibt frei, ein Ende", (await letzterStand(seite))?.aktiv === false && (await ereignisse(seite, "fiaon-anruf-ende")).length === 1, await letzterStand(seite));
      await zu();
    });
    await abschnitt(async () => {
      const { seite, lage, zu } = await oeffnen({ vorher: `
        const echt = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        // Auch der Pegelbalken fragt nach dem Mikrofon — freigegeben werden deshalb ALLE Wartenden, sonst hinge der Wählversuch ewig.
        const wartende = []; window.__losMikrofon = () => { window.__frei = true; wartende.splice(0).forEach((r) => r()); };
        navigator.mediaDevices.getUserMedia = async (c) => { if (!window.__frei) await new Promise((r) => wartende.push(r)); return echt(c); };` });
      await rufen(seite, lead()); await warte(seite, 200);
      await auflegen(seite); await warte(seite);
      await seite.evaluate(() => (window as any).__losMikrofon()); await warte(seite, 300);
      ok("Aufgelegt, während der Browser nach dem Mikrofon fragt: beim Server entsteht gar kein Anruf", ausweise(lage).length === 0 && (await anrufe(seite)) === 0, ausweise(lage).length);
      await zu();
    });
    await abschnitt(async () => {
      // Der Nachzügler: Das SDK meldet das Ende des ALTEN Anrufs erst, wenn der neue schon klingelt.
      const { seite, zu } = await oeffnen({ vorher: "window.__tel = { anrufe: [], geraete: [], mikrofone: [], connectFehler: null, connectHalten: null, endeNach: 30 };" });
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "accept"); await warte(seite);
      await seite.evaluate(() => { const c = (window as any).__tel.anrufe[0]; c.disconnect = () => { c.getrennt += 1; (window as any).__tel.geraete.at(-1).aktiv = null; }; });
      await auflegen(seite); await warte(seite);
      await rufen(seite, lead({ nummer: LEAD2, firmaId: 502 }));
      await bis(seite, async () => (await anrufe(seite)) === 2);
      await amRuf(seite, "ringing", 1); await warte(seite);
      await amRuf(seite, "ende", 0); await warte(seite, 200);
      ok("Ein verspätetes Ende des alten Anrufs beendet den neuen nicht", (await letzterStand(seite))?.phase === "klingelt" && (await ereignisse(seite, "fiaon-anruf-ende")).length === 1, await letzterStand(seite));
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("6. Jeder Grund kommt an — auf der Seite UND im Telefon");
    await abschnitt(async () => {
      const faelle: [string, Partial<Lage>, string | undefined, RegExp, RegExp | null, boolean][] = [
        ["Nummer nicht wählbar (400)", { ausweis: () => ({ status: 400, json: { ok: false, error: "Diese Nummer passt nicht zu dieser Karte." } }) }, undefined, /passt nicht zu dieser Karte/, /passt nicht zu dieser Karte/, true],
        ["Kontakt gesperrt (403)", { ausweis: () => ({ status: 403, json: { ok: false, error: "Dieser Lead möchte keinen Anruf." } }) }, undefined, /möchte keinen Anruf/, /möchte keinen Anruf/, true],
        ["Telefon nicht eingerichtet (503)", { ausweis: () => ({ status: 503, json: { ok: false, error: "Das Telefon ist noch nicht eingerichtet." } }) }, undefined, /nicht eingerichtet/, /nicht eingerichtet/, true],
        ["Richtlinie offen (412)", { ausweis: () => ({ status: 412, json: { ok: false, richtlinieOffen: true, neufassung: false, error: "x" } }) }, undefined, /Telefon-Richtlinie/, /Vor dem ersten Anruf/i, true],
        ["Mikrofon gesperrt", {}, 'navigator.mediaDevices.getUserMedia = async () => { throw Object.assign(new Error("x"), { name: "NotAllowedError" }); };', /Mikrofon nicht freigegeben/, /Mikrofon nicht freigegeben/, false],
        ["Twilio verbindet nicht", {}, 'window.__tel = { anrufe: [], geraete: [], mikrofone: [], connectHalten: null, endeNach: 30, connectFehler: Object.assign(new Error("ConnectionError"), { code: 31005 }) };', /keine Verbindung aufbauen/, /./, true],
        ["Testkonto", { stand: () => ({ json: { ...STAND, testkonto: true } }) }, undefined, /Testkonten/, /Testkonten/, false],
        ["Telefon abgeschaltet", { stand: () => ({ json: { ...STAND, bereit: false, hinweis: "Noch nicht freigeschaltet, bitte melde dich." } }) }, undefined, /Noch nicht freigeschaltet/, /Noch nicht freigeschaltet/, false],
      ];
      for (const [name, l, vorher, seitenSatz, telefonSatz, mitAusweis] of faelle) {
        const { seite, lage, zu } = await oeffnen({ lage: l, vorher });
        await rufen(seite, lead());
        await bis(seite, async () => (await ereignisse(seite, "fiaon-anruf-abgelehnt")).length > 0); await warte(seite, 200);
        const ab = await ereignisse(seite, "fiaon-anruf-abgelehnt");
        ok(`${name}: genau eine Absage mit Satz und Lead`, ab.length === 1 && seitenSatz.test(ab[0].grund) && ab[0].firmaId === 501 && ab[0].quelle === DIALER_QUELLE, ab);
        ok("… kein „Ende“ dazu, kein Anruf, wieder bereit", (await ereignisse(seite, "fiaon-anruf-ende")).length === 0 && (await anrufe(seite)) === 0 && (await letzterStand(seite))?.aktiv === false);
        const text = await seite.locator(".fi-tel").innerText().catch(() => "");
        if (telefonSatz) ok("… und im Telefon steht es auch", telefonSatz.test(text) && (await seite.locator(".ab-schleier").count()) === 0, text.slice(0, 160));
        ok(mitAusweis ? "… der Server wurde einmal gefragt" : "… und beim Server entstand kein Anruf", ausweise(lage).length === (mitAusweis ? 1 : 0), ausweise(lage).length);
        if (BILD && name.startsWith("Nummer")) { await warte(seite, 700); await seite.screenshot({ path: path.join(BILD, "absage.png") }); }
        await zu();
      }
    });
    await abschnitt(async () => {
      // Der Gerätefehler kommt mitten im Wählen — das Telefon sagt „vorbei“, also darf danach nichts mehr klingeln.
      const h = halten<Antwort>();
      const { seite, lage, zu } = await oeffnen({ lage: { ausweis: () => h.warten } });
      await bis(seite, async () => seite.evaluate(() => ((window as any).__tel?.geraete.length ?? 0) > 0));
      await rufen(seite, lead());
      await bis(seite, async () => ausweise(lage).length === 1);
      await seite.evaluate(() => (window as any).__tel.geraete[0].emit("error", { code: 31000, message: "x" })); await warte(seite);
      h.los(mitFirma({ nummer: LEAD })); await warte(seite, 300);
      ok("Gerätefehler beim Wählen: eine Absage, und es wird danach nicht doch noch gewählt",
        (await ereignisse(seite, "fiaon-anruf-abgelehnt")).length === 1 && (await ereignisse(seite, "fiaon-anruf-ende")).length === 0 && (await anrufe(seite)) === 0,
        { ab: await ereignisse(seite, "fiaon-anruf-abgelehnt"), anrufe: await anrufe(seite) });
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("7. Notiz und Stumm wandern nicht zum nächsten Lead");
    await abschnitt(async () => {
      const { seite, lage, zu } = await oeffnen();
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "accept"); await warte(seite);
      await seite.locator('.fi-tel-rund[aria-label="Stumm"]').click();
      await seite.locator('.fi-tel-rund[aria-label="Notiz"]').click();
      await seite.locator(".fi-tel-gnotiz textarea").fill("Rückruf nach dem Urlaub"); await warte(seite);
      ok("Stumm wirkt auf die Leitung", (await seite.evaluate(() => (window as any).__tel.anrufe[0].stumm)) === true);
      await amRuf(seite, "ende"); await warte(seite, 250);
      const n = lage.gesendet.filter((g) => /\/notiz$/.test(g.pfad));
      ok("Die Notiz aus dem Telefon steht an der Firmenkarte", n.length === 1 && n[0].pfad === "/agent/firmen/501/notiz" && n[0].body?.text === "Rückruf nach dem Urlaub", n);
      await rufen(seite, lead({ nummer: LEAD2, firmaId: 502, personId: 7, name: "Erika Muster" }));
      await bis(seite, async () => (await anrufe(seite)) === 2);
      await amRuf(seite, "accept"); await warte(seite);
      ok("Nächster Lead: Stumm ist aus — in der Anzeige und auf der Leitung",
        (await seite.locator('.fi-tel-rund[aria-label="Stumm"]').getAttribute("data-an")) === "0" && (await seite.evaluate(() => (window as any).__tel.anrufe[1].stumm)) !== true);
      ok("… und das Notizfeld leer", (await seite.locator('.fi-tel-rund[aria-label="Notiz"]').getAttribute("data-an")) === "0");
      await amRuf(seite, "ende"); await warte(seite, 250);
      ok("… es wird keine fremde Notiz geschrieben", lage.gesendet.filter((g) => /\/notiz$|\/aktivitaet$/.test(g.pfad)).length === 1);
      await zu();
    });
    await abschnitt(async () => {
      const { seite, zu } = await oeffnen({ lage: { notiz: { status: 500, json: { ok: false, error: "x" } } } });
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "accept"); await warte(seite);
      await seite.locator('.fi-tel-rund[aria-label="Notiz"]').click();
      await seite.locator(".fi-tel-gnotiz textarea").fill("Wichtiger Satz"); await warte(seite);
      await amRuf(seite, "ende"); await warte(seite, 300);
      ok("Lässt sich die Notiz nicht speichern, zeigt das Telefon sie noch einmal", /NICHT gespeichert.*Wichtiger Satz/s.test(await seite.locator(".fi-tel").innerText().catch(() => "")));
      await zu();
    });

    await abschnitt(async () => {
      // Der Fund vor E-611: Zu einer unbekannten Nummer blieb die Notiz im Feld — und stand nach dem nächsten Gespräch in DESSEN Akte.
      let bekannt = false;
      const { seite, lage, zu } = await oeffnen({ lage: { ausweis: (b) => (bekannt ? ausweisGut({ anruftPerson: { id: 7, name: "Erika Muster", ref: null }, zuordnungPflicht: false }) : ausweisGut())(b) } });
      await rufen(seite, { nummer: LEAD, sofort: true });
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "accept"); await warte(seite);
      await seite.locator('.fi-tel-rund[aria-label="Notiz"]').click();
      await seite.locator(".fi-tel-gnotiz textarea").fill("Gehört zu niemandem"); await warte(seite);
      await amRuf(seite, "ende"); await warte(seite, 200);
      bekannt = true;
      await rufen(seite, { nummer: LEAD2, personId: 7, name: "Erika Muster", sofort: true });
      await bis(seite, async () => (await anrufe(seite)) === 2);
      await amRuf(seite, "accept"); await warte(seite); await amRuf(seite, "ende"); await warte(seite, 250);
      ok("Eine Notiz ohne Kunden landet nicht in der Akte des Nächsten", !lage.gesendet.some((g) => /\/aktivitaet$/.test(g.pfad)), lage.gesendet.filter((g) => /\/aktivitaet$/.test(g.pfad)));
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("8. Alles andere bleibt, wie es war");
    await abschnitt(async () => {
      const { seite, lage, zu } = await oeffnen({ lage: { ausweis: ausweisGut({ anruftPerson: { id: 7, name: "Erika Muster", ref: null }, zuordnungPflicht: false }) } });
      await rufen(seite, { nummer: LEAD, personId: 7, name: "Erika Muster" }); await warte(seite, 300);
      ok("Kundenkarte: das Ereignis füllt nur das Wählfeld", (await anrufe(seite)) === 0 && ausweise(lage).length === 0 && (await seite.locator(".fi-tel-anzeige").inputValue()) === LEAD);
      ok("… in der großen Wählansicht", (await seite.locator(".ab-flaeche.voll").count()) === 1);
      await seite.locator("button.fi-tel-gruen").click();
      await bis(seite, async () => (await anrufe(seite)) === 1);
      const b = ausweise(lage)[0]?.body;
      ok("… der grüne Knopf wählt, ohne Firma und Herkunft", b?.personId === 7 && !b?.firmaId && !b?.quelle, b);
      await amRuf(seite, "accept"); await warte(seite); await amRuf(seite, "ende"); await warte(seite, 250);
      const karte = await seite.locator('[data-ansicht="nach"]').innerText().catch(() => "");
      ok("… danach steht die freiwillige Karte „Letztes Gespräch“ da", /Letztes Gespräch/i.test(karte) && /Erika Muster/.test(karte), karte);
      const en = await ereignisse(seite, "fiaon-anruf-ende");
      ok("… und auch hier genau ein Ende (Herkunft leer)", en.length === 1 && en[0].personId === 7 && en[0].quelle === null && en[0].firmaId === null, en);
      await zu();
    });
    await abschnitt(async () => {
      // Unbekannte Nummer, von Hand getippt: Der Hinweis bleibt. Kennt der Server die Firma, steht ihr Name da.
      const { seite, zu } = await oeffnen({ lage: { ausweis: ausweisGut() } });
      await rufen(seite, { nummer: LEAD, sofort: true }); await bis(seite, async () => (await anrufe(seite)) === 1); await warte(seite);
      ok("Wirklich unbekannte Nummer: der Hinweis bleibt", /Unbekannte Nummer/.test(await seite.locator(".fi-tel").innerText()));
      await zu();
    });
    await abschnitt(async () => {
      const { seite, zu } = await oeffnen({ lage: { ausweis: mitFirma } });
      await rufen(seite, { nummer: LEAD, sofort: true }); await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "accept"); await warte(seite); await amRuf(seite, "ende"); await warte(seite, 250);
      const karte = await seite.locator('[data-ansicht="nach"]').innerText().catch(() => "");
      ok("Firma ohne Anrufseite: Karte mit Firmenname, ohne „Gehört zu …“", karte.includes(FIRMA.name) && !/Gehört zu/.test(karte) && /Verlauf dieser Firma/.test(karte), karte);
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("9. Über mein Handy");
    await abschnitt(async () => {
      const h = halten<Antwort>();
      const handy = (b: any): Antwort => ({ json: { ...(mitFirma(b).json as object), weg: "handy", handyEnde: "001" } });
      let halt = true;
      let stand: Record<string, unknown> = { ok: true, status: "gewaehlt" };
      const { seite, lage, zu } = await oeffnen({ lage: { ausweis: (b) => (halt ? h.warten : handy(b)), lage: () => ({ json: stand }) } });
      await rufen(seite, lead({ sofort: false })); await warte(seite, 200);
      ok("Ohne „sofort“ steht der Lead nur bereit — auch in der Ecke", (await seite.locator(".ab-flaeche.konsole").count()) === 1 && (await seite.locator(".ab-schleier").count()) === 0);
      await seite.locator('[data-fiaon="ueber-handy"]').click();
      await bis(seite, async () => ausweise(lage).length === 1);
      const b = ausweise(lage)[0].body;
      ok("Der Handy-Weg gibt Firma, Angebot und Herkunft mit", b.weg === "handy" && b.firmaId === 501 && b.angebotId === 77 && b.quelle === DIALER_QUELLE, b);
      await auflegen(seite); await warte(seite);
      h.los(handy({ nummer: LEAD })); await warte(seite, 250);
      ok("Aufgelegt, bevor die Antwort kam: Der Server legt das klingelnde Handy wieder auf", beimServerAufgelegt(lage).includes(naechsteId), beimServerAufgelegt(lage));
      ok("… und die Anzeige springt nicht zurück", (await letzterStand(seite))?.aktiv === false, await letzterStand(seite));

      halt = false;
      await rufen(seite, lead({ sofort: false })); await warte(seite, 150);
      await seite.locator('[data-fiaon="ueber-handy"]').click(); await warte(seite, 200);
      stand = { ok: true, status: "laeuft", angenommen: "mensch" };
      ok("Verbunden über das Handy", await bis(seite, async () => (await letzterStand(seite))?.phase === "gespraech"));
      stand = { ok: true, status: "beendet" };
      await bis(seite, async () => (await ereignisse(seite, "fiaon-anruf-ende")).length === 2); await seite.waitForTimeout(2300);
      const en = await ereignisse(seite, "fiaon-anruf-ende");
      ok("Ein Ende je Versuch, mit Weg „handy“", en.length === 2 && en.every((e) => e.weg === "handy") && en[1].verbunden === true && en[1].dauerSek >= 1, en);
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("10. Das gewählte Mikrofon gilt auch beim ersten Sofort-Anruf");
    await abschnitt(async () => {
      const { seite, zu } = await oeffnen({ vorher: `
        navigator.mediaDevices.enumerateDevices = async () => [{ kind: "audioinput", deviceId: "headset-1", label: "Headset" }];
        const echt = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = (c) => { (window.__auflagen = window.__auflagen || []).push(JSON.stringify(c)); return echt({ audio: true }); };
        localStorage.setItem("fiaon.mikrofon.5", "headset-1");` });
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      const g = await seite.evaluate(() => ({ sdk: (window as any).__tel.mikrofone, erste: (window as any).__auflagen[0] }));
      ok("Das SDK bekommt das Headset, obwohl das Telefon noch nie offen war", JSON.stringify(g.sdk) === '["headset-1"]' && g.erste.includes("headset-1"), g);
      await zu();
    });

    // ═══════════════════════════════════════════════════════════════════════
    titel("11. Aus der Schlussmeldung heraus weiterwählen, und am Handy");
    await abschnitt(async () => {
      // Die Seite dürfte schon im Zuhörer von „fiaon-anruf-ende“ den nächsten Klick verarbeiten — das Telefon darf ihn nicht verschlucken.
      const { seite, zu } = await oeffnen();
      await seite.evaluate((d) => window.addEventListener("fiaon-anruf-ende", () => (window as any).__rufen(d), { once: true }), lead({ nummer: LEAD2, firmaId: 502 }));
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "ende");
      ok("Der nächste Anruf startet und bleibt stehen", await bis(seite, async () => (await anrufe(seite)) === 2) && (await letzterStand(seite))?.nummer === LEAD2 && (await letzterStand(seite))?.aktiv === true, await letzterStand(seite));
      await zu();
    });
    await abschnitt(async () => {
      const { seite, zu } = await oeffnen({ handy: true });
      await rufen(seite, lead());
      await bis(seite, async () => (await anrufe(seite)) === 1);
      await amRuf(seite, "accept"); await warte(seite, 700);
      ok("Handy: Gespräch als Konsole, ohne Schleier", (await seite.locator(".ab-flaeche.konsole").count()) === 1 && (await seite.evaluate(() => (window as any).__schleier)) === 0);
      if (BILD) await seite.screenshot({ path: path.join(BILD, "handy.png") });
      await amRuf(seite, "ende"); await warte(seite, 250);
      ok("… danach ist die Seite wieder frei", (await seite.locator(".ab-flaeche, .ab-pille").count()) === 0);
      await zu();
    });
    ok("Kein Seitenfehler in allen Durchläufen", seitenFehler.length === 0, seitenFehler);
  } finally {
    await browser.close();
  }

  console.log(`\n${fehler.length === 0 ? "GRÜN" : "ROT"} — ${gruen} ok, ${fehler.length} rot`);
  if (fehler.length) console.log(fehler.map((f) => `  · ${f}`).join("\n"));
  process.exit(fehler.length === 0 ? 0 : 1);
}

main().catch((e) => { console.error("ABBRUCH:", e); process.exit(1); });
