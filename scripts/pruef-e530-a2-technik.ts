// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-530 KORB A2 (TECHNIK UND VORRENDERER) — 25.11.2026
//
// Ohne Datenbank, ohne Netz nach außen (nur ein Mini-Server auf 127.0.0.1). Aufruf (immer über die Sperre):
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh ~/Developer/fiaon-a2-technik scripts/pruef-e530-a2-technik.ts
// Abschnitte (je „N Prüfungen, M Fehler.“):
//   A4   Soft-404 überall beenden — Liste der gültigen Wege, App-Routen, Dateien, interne Bereiche, HTTP gegen Mini-Server
//   A12  Datenblock — WebSite-Knoten, subOrganization, Article.image, jede @id-Referenz löst sich auf (alle vorgerenderten Pfade)
//   A13  Sitemap-Index — vier Dateien, Prioritäten, Stand aus Prüfsumme, Search-Console-Kandidaten
//   A16  Saubere Adressen (301) und Render-Adressen (301)
//   A7   Kopf-Menü gruppiert, Presse- und Gründer-Zeile im Vorab-Text
//   A6d  Wissens-Übersicht ohne Kappung, nach Thema ab 60 Beiträgen
//   SICHERHEIT  kein fester Ersatz-Code im Betrieb (Admin- und Chef-Zugang)
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { createHmac } from "crypto";
import type { AddressInfo } from "net";

const WURZEL = path.resolve(import.meta.dirname, "..");
const quelle = (datei: string) => fs.readFileSync(path.join(WURZEL, datei), "utf8");

let gesamtFehler = 0;
let n = 0, f = 0;
const ok = (bedingung: unknown, text: string) => { n++; if (!bedingung) { f++; console.log(`  ✗ ${text}`); } };
let abschnittName = "";
const abschnitt = (name: string) => { abschnittEnde(); abschnittName = name; console.log(`\n── ${name}`); };
const abschnittEnde = () => { if (abschnittName) { console.log(`  ${abschnittName}: ${n} Prüfungen, ${f} Fehler.`); gesamtFehler += f; } n = 0; f = 0; };

const seo = await import("../server/lib/fiaon-seiten-seo");
const { seoSeite, seoIndexierbar, SEO_SEITEN } = await import("../shared/fiaon-seo-seiten");
const { PRESSE_ZEILE } = await import("../shared/fiaon-global-saetze");
const { GRUENDER_PFAD } = await import("../shared/fiaon-gruender");
const { globalMenue } = await import("../shared/fiaon-global-menue");
const { istBusinessPfad } = await import("../shared/fiaon-business-grenze");
const { ogBusinessBild } = await import("../shared/fiaon-og-business-regeln");

const ld = (html: string): any[] => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { try { return [JSON.parse(m[1])]; } catch { return [{ kaputt: true }]; } });
const wurzelTeil = (html: string) => html.slice(html.indexOf('<div id="root">'));
const zaehle = (text: string, nadel: string) => text.split(nadel).length - 1;

// ═══ A4 ══════════════════════════════════════════════════════════════════════
abschnitt("A4 · Soft-404 überall beenden");
{
  const ERFUNDEN = ["/xyz-gibt-es-nicht-4711", "/gruender", "/en/gibt-es-nicht", "/preise/irgendwas", "/werkzeuge/gibt-es-nicht",
    "/ratgeber/a/b", "/foo.bar/baz", "/en/justin", "/wp-admin", "/business/gibt-es-nicht", "/blog/hidden-costs-of-operational-inefficiency",
    "/kontakt/alt", "/akte", "/zahlung", "/termin/a/b/c", "/agb/1999-01-01"];
  const ECHT = ["/", "/en", "/preise", "/privat", "/business/kosten", "/business/wissen", "/en/business/knowledge", "/justin-schwarzott",
    "/en/justin-schwarzott", "/ist-fiaon-serioes", "/werkzeuge/verjaehrung", "/en/tools/limitation-check", "/agb", "/impressum",
    "/dashboard", "/app", "/app/login", "/mein-bereich", "/agent/heute", "/chef/s/mailwerk", "/admin/kunden", "/akte/FIAON-ABC-1234",
    "/unterlagen/12.34.abcdef", "/business/auftrag/FG-2026-0001", "/zahlung/ABC123/danke", "/termin/justin", "/ratgeber", "/ratgeber/schufa-score-verstehen",
    "/start"];
  for (const p of ERFUNDEN) ok(seo.adresseUnbekannt(p), `${p}: erfundene Adresse gälte als bekannt (Soft-404)`);
  for (const p of ECHT) ok(!seo.adresseUnbekannt(p), `${p}: echte Adresse gälte als unbekannt (404)`);
  ok(ERFUNDEN.length >= 12 && ECHT.length >= 12, "mindestens zwölf erfundene und zwölf echte Adressen");

  // Jede Route aus App.tsx kennt der Server — Platzhalter mit Musterwert, optionale auch ohne. Ausgenommen die Routen, deren
  // gültige Werte eine Liste kennt (Register, Landingpages, Beiträge in der Datenbank, AGB-Fassungen): Dort ist ein erfundener
  // Wert richtig 404 — sie werden unten mit einem echten Wert geprüft.
  const appTsx = quelle("client/src/App.tsx");
  const routen = [...new Set([...appTsx.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]))];
  const MIT_LISTE = new Set(["/business/:slug", "/en/business/:slug", "/business/lp/:slug", "/business/wissen/:slug", "/en/business/knowledge/:slug", "/agb/:fassung"]);
  const { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, LANDINGPAGES } = await import("../shared/fiaon-global-seiten");
  const { AGB_FASSUNG } = await import("../shared/fiaon-vertrag-paket");
  const wissenDe = GLOBAL_SEITEN.find((g) => g.pfad.startsWith("/business/wissen/"))?.pfad;
  const wissenEn = GLOBAL_SEITEN_EN.find((g) => g.pfad.startsWith("/en/business/knowledge/"))?.pfad;
  const lp = LANDINGPAGES[0]?.pfad;
  const agb = Object.keys(SEO_SEITEN).find((p) => /^\/agb\/[^/]+$/.test(p));
  for (const p of [wissenDe, wissenEn, lp, agb, AGB_FASSUNG ? `/agb/${AGB_FASSUNG}` : agb, "/business/kosten", "/en/business/costs"]) ok(!!p && !seo.adresseUnbekannt(p), `Route mit Liste, echter Wert ${p}: gälte als unbekannt`);
  for (const p of ["/business/wissen/gibt-es-nicht", "/business/lp/gibt-es-nicht", "/agb/gibt-es-nicht"]) ok(seo.adresseUnbekannt(p), `Route mit Liste, erfundener Wert ${p}: gälte als bekannt`);
  let geprueft = 0;
  for (const r of routen.filter((x) => !MIT_LISTE.has(x))) {
    const beispiele = new Set([r.replace(/\/\*\??$/, "/muster").replace(/:[a-z]+\??/gi, "muster")]);
    if (/:[a-z]+\?|\*\?/i.test(r)) beispiele.add(r.replace(/\/:[a-z]+\?/gi, "").replace(/\/\*\?$/, "").replace(/:[a-z]+/gi, "muster") || "/");
    for (const b of beispiele) { geprueft++; ok(!seo.adresseUnbekannt(b), `App.tsx: Route ${r} (als ${b}) bekäme vom Server 404 — Eintrag in APP_WEGE/INTERNE_BEREICHE (server/lib/fiaon-seiten-seo.ts) fehlt`); }
  }
  ok(routen.length >= 300 && geprueft >= routen.length - MIT_LISTE.size, `App.tsx: ${routen.length} Routen gelesen (${geprueft} Beispiele)`);

  // Dateien: Punkt im letzten Teil oder versteckter Ordner.
  for (const p of ["/robots.txt", "/wp-login.php", "/.env", "/.git/config", "/.well-known/assetlinks.json", "/x/y.html"]) ok(seo.istDateiWeg(p), `${p}: gilt nicht als Datei-Weg`);
  for (const p of ["/", "/business/kosten", "/akte/FIAON-1", "/foo.bar/baz"]) ok(!seo.istDateiWeg(p), `${p}: gilt fälschlich als Datei-Weg`);
  // Interne Bereiche (X-Robots-Tag noindex) — genau die Bereiche, nicht ihre Namensvettern.
  for (const p of ["/dashboard", "/dashboard/x", "/app", "/app/unterschrift/abc", "/mein-bereich", "/agent", "/agent/heute", "/chef", "/chef/s/mailwerk", "/admin/kunden", "/DASHBOARD"]) ok(seo.INTERNE_BEREICHE.test(p), `${p}: kein interner Bereich (noindex fehlte)`);
  for (const p of ["/apple-touch-icon.png", "/agentur", "/chefsache", "/application", "/"]) ok(!seo.INTERNE_BEREICHE.test(p), `${p}: fälschlich interner Bereich`);
  // Die Abschnitte von seiteUnbekannt bleiben, wie sie waren (pruef-global-seiten.ts prüft dort weiter).
  ok(!seo.seiteUnbekannt("/gibt-es-nicht") && seo.seiteUnbekannt("/business/gibt-es-nicht"), "seiteUnbekannt behält seinen Bereich (/business, AGB-Archiv, /blog)");
  // 404-Ansicht: noindex, ohne canonical, englisch unter /en.
  const nf = seo.nichtGefundenHtml("/xyz-gibt-es-nicht-4711") ?? "";
  ok(nf.includes('<meta name="robots" content="noindex" />') && !/rel="canonical"/.test(nf) && nf.includes("<title>Seite nicht gefunden — FIAON</title>"), "404-Seite: noindex, ohne canonical, Titel");
  ok((seo.nichtGefundenHtml("/en/gibt-es-nicht") ?? "").includes("<title>Page not found — FIAON</title>"), "404-Seite unter /en: englischer Titel");
  // Eigener Kopf: Seiten der Tabelle ja, persönliche Links nein (die bekommen noindex in der Hülle).
  for (const p of ["/", "/preise", "/business/kosten", "/ratgeber/x", "/business/wissen/x"]) ok(seo.hatEigenenKopf(p), `${p}: ohne eigenen Kopf`);
  for (const p of ["/dashboard", "/akte/FIAON-1", "/zahlung/abc", "/unterlagen/1.2.x"]) ok(!seo.hatEigenenKopf(p), `${p}: hätte einen eigenen Kopf`);

  // Quelltext: Die Regeln hängen dort, wo sie wirken.
  const routes = quelle("server/routes.ts");
  ok(/seiteUnbekannt\(req\.path\) \|\| \(!viteWeg && !istDateiWeg\(req\.path\) && wegUnbekannt\(req\.path\)\)/.test(routes), "routes.ts: Vorrenderer nutzt seiteUnbekannt || wegUnbekannt (ohne Datei-Wege)");
  ok(/app\.get\(INTERNE_BEREICHE, \(_req, res, next\) => \{\n\s+res\.setHeader\('X-Robots-Tag', 'noindex, nofollow'\);/.test(routes), "routes.ts: interne Bereiche tragen X-Robots-Tag noindex");
  ok(/app\.get\('\/index\.html', \(req, res\) => \{[\s\S]{0,200}res\.redirect\(301, '\/' \+ abfrage\)/.test(routes), "routes.ts: /index.html → 301 /");
  const vite = quelle("server/vite.ts");
  ok(/if \(await dateiFehlt\(req\.originalUrl\)\) \{[\s\S]{0,200}status\(404\)/.test(vite) && /if \(await dateiFehlt\(url\)\) return res\.status\(404\)/.test(vite), "vite.ts: Datei-Weg ohne Datei → 404 (Betrieb und Entwicklung)");
  ok(/hatEigenenKopf\(pfadOhneQuery\)[\s\S]{0,120}X-Robots-Tag", "noindex"/.test(vite), "vite.ts: App-Hülle ohne eigenen Kopf trägt noindex");
  const robots = quelle("client/public/robots.txt");
  ok(!/^Disallow: \/dashboard/m.test(robots), "robots.txt: /dashboard nicht gesperrt (sonst liest Bing das noindex nie)");

  // HTTP gegen einen Mini-Server in derselben Reihenfolge wie der echte (saubere Adresse → Vorrenderer → Dateien → Hülle).
  const express = (await import("express")).default;
  const { dateiFehlt } = await import("../server/vite");
  const app = express();
  app.get(seo.INTERNE_BEREICHE, (_q, r, nx) => { r.setHeader("X-Robots-Tag", "noindex, nofollow"); nx(); });
  app.get("/index.html", (q, r) => r.redirect(301, "/" + (q.originalUrl.includes("?") ? q.originalUrl.slice(q.originalUrl.indexOf("?")) : "")));
  app.get("*", (q, r, nx) => { const z = seo.saubereAdresse(q.path); if (!z) return nx(); r.redirect(301, z + (q.originalUrl.includes("?") ? q.originalUrl.slice(q.originalUrl.indexOf("?")) : "")); });
  app.get("*", (q, r, nx) => {
    if (q.path.startsWith("/api")) return nx();
    const unbekannt = seo.seiteUnbekannt(q.path) || (!seo.istDateiWeg(q.path) && seo.wegUnbekannt(q.path));
    if (!unbekannt && (q.method !== "GET" || q.path.includes("."))) return nx();
    const html = unbekannt ? seo.nichtGefundenHtml(q.path) : seo.seitenHtml(q.path);
    if (!html) return nx();
    r.status(unbekannt ? 404 : 200).type("html").send(html);
  });
  app.use(express.static(path.join(WURZEL, "client/public")));
  app.use("*", async (q, r) => {
    const p = q.originalUrl.split("?")[0];
    if (await dateiFehlt(q.originalUrl)) { r.setHeader("X-Robots-Tag", "noindex"); return r.status(404).type("html").send(seo.nichtGefundenHtml(p) ?? ""); }
    const html = seo.indexHtml() ?? "";
    if (seo.hatEigenenKopf(p)) return r.type("html").send(html);
    r.setHeader("X-Robots-Tag", "noindex");
    r.type("html").send(html.replace(/<title>[^<]*<\/title>/, "<title>FIAON</title>"));
  });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((fertig) => server.once("listening", fertig));
  const basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const holen = (p: string) => fetch(basis + p, { redirect: "manual" });
  const HTTP_ERFUNDEN = [...ERFUNDEN, "/wp-login.php", "/ai.txt", "/sitemap_index.php", "/.env", "/xmlrpc.php", "/old-page.html"];
  const HTTP_ECHT = ECHT.filter((p) => !p.startsWith("/ratgeber/") && !p.startsWith("/business/wissen/irgendein")).concat(["/robots.txt", "/favicon.ico"]);
  for (const p of HTTP_ERFUNDEN) { const r = await holen(p); const t = await r.text(); ok(r.status === 404 && /noindex/.test(t + (r.headers.get("x-robots-tag") ?? "")), `HTTP ${p}: ${r.status} statt 404 mit noindex`); }
  for (const p of HTTP_ECHT) { const r = await holen(p); await r.text(); ok(r.status === 200, `HTTP ${p}: ${r.status} statt 200`); }
  for (const p of ["/dashboard", "/app/login", "/mein-bereich", "/agent/heute", "/chef"]) { const r = await holen(p); await r.text(); ok(/noindex/.test(r.headers.get("x-robots-tag") ?? ""), `HTTP ${p}: X-Robots-Tag noindex fehlt`); }
  { const r = await holen("/akte/FIAON-ABC-1"); const t = await r.text(); ok(r.status === 200 && r.headers.get("x-robots-tag") === "noindex" && t.includes("<title>FIAON</title>"), "HTTP persönlicher Link: 200, noindex, neutraler Titel"); }
  { const r = await holen("/preise"); const t = await r.text(); ok(r.status === 200 && !r.headers.get("x-robots-tag") && !/<meta name="robots" content="noindex/.test(t), "HTTP /preise: ohne noindex"); }
  { const r = await holen("/index.html?utm_source=x"); ok(r.status === 301 && r.headers.get("location") === "/?utm_source=x", `HTTP /index.html → ${r.status} ${r.headers.get("location")}`); }
  console.log(`  HTTP: ${HTTP_ERFUNDEN.length} erfundene → 404, ${HTTP_ECHT.length} echte → 200`);
  server.close();
}

// ═══ A12 ═════════════════════════════════════════════════════════════════════
abschnitt("A12 · Datenblock: jede @id löst sich auf derselben Seite auf");
{
  const pfade = seo.vorgerendertePfade();
  let referenzen = 0;
  for (const p of pfade) {
    const html = seo.seitenHtml(p) ?? "";
    const bloecke = ld(html);
    ok(bloecke.length && !bloecke.some((b) => b.kaputt), `${p}: Datenblock fehlt oder ist kein JSON`);
    const knoten = new Set<string>();
    const verweise: string[] = [];
    const laufen = (x: any) => {
      if (Array.isArray(x)) return x.forEach(laufen);
      if (!x || typeof x !== "object") return;
      const schluessel = Object.keys(x);
      if (typeof x["@id"] === "string") { if (schluessel.length === 1) verweise.push(x["@id"]); else knoten.add(x["@id"]); }
      for (const k of schluessel) laufen(x[k]);
    };
    laufen(bloecke);
    referenzen += verweise.length;
    for (const v of verweise) ok(knoten.has(v), `${p}: @id-Verweis ${v} zeigt ins Leere`);
    ok(bloecke.some((b) => b["@type"] === "WebSite" && b["@id"] === "https://fiaon.com/#website"), `${p}: WebSite-Knoten #website fehlt`);
    const org = bloecke.find((b) => b["@id"] === "https://fiaon.com/#organisation");
    const global = knoten.has("https://fiaon.com/#fiaon-global");
    ok(!!org && (global ? !!org.subOrganization : !("subOrganization" in org)), `${p}: subOrganization ${org?.subOrganization ? "ohne" : "trotz"} Knoten #fiaon-global`);
    ok(istBusinessPfad(p) === global, `${p}: Knoten #fiaon-global ${global ? "auf einer Privat-Seite" : "fehlt auf einer Business-Seite"}`);
    const artikel = bloecke.find((b) => b["@type"] === "Article");
    if (artikel) {
      const og = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1]?.replace(/&amp;/g, "&");
      ok(!!og && artikel.image === og, `${p}: Article.image (${artikel.image}) ist nicht das eigene Vorschaubild (${og})`);
      if (istBusinessPfad(p) && ogBusinessBild(p)) ok(artikel.image === ogBusinessBild(p)!.url, `${p}: Article.image ist nicht das Business-Bild der Adresse`);
    }
  }
  ok(pfade.length >= 250, `${pfade.length} vorgerenderte Pfade geprüft`);
  console.log(`  ${pfade.length} vorgerenderte Pfade, ${referenzen} @id-Verweise`);
  // /start bleibt Byte für Byte: Seiten mit noindex tragen nur den Block der Firma wie vorher (mit subOrganization).
  const start = seo.seitenHtml("/start") ?? "";
  const startLd = ld(start);
  ok(startLd.length === 1 && startLd[0]["@id"] === "https://fiaon.com/#organisation" && !!startLd[0].subOrganization && !start.includes("#website"), "/start: Datenblock unverändert (nur Firma, mit subOrganization, ohne WebSite)");
  ok(seo.organisationLd(undefined).subOrganization && !("subOrganization" in seo.organisationLd(undefined, { globalKnoten: false })), "organisationLd: ohne Angabe wie vorher, globalKnoten:false ohne Verweis");
}

// ═══ A13 ═════════════════════════════════════════════════════════════════════
abschnitt("A13 · Sitemap-Index mit vier Dateien");
{
  const sm = await import("../server/lib/fiaon-sitemap");
  // Rein: Bereich und Priorität.
  ok(sm.sitemapTeil({ pfad: "/", sprache: "de" } as any) === "global-de" && sm.sitemapTeil({ pfad: "/en", sprache: "en" } as any) === "global-en", "Startseiten → Global DE/EN");
  ok(sm.sitemapTeil(seoSeite("/business/wissen")!) === "wissen" && sm.sitemapTeil(seoSeite("/preise")!) === "privat" && sm.sitemapTeil(seoSeite("/justin-schwarzott")!) === "global-de", "Wissen, Privat, Personenseite richtig zugeordnet");
  const alle = seoIndexierbar();
  for (const s of alle) {
    const prio = sm.sitemapPrio(s);
    ok(prio >= 0.1 && prio <= 1, `${s.pfad}: Priorität ${prio} außerhalb 0,1–1`);
    if (!istBusinessPfad(s.pfad)) ok(prio <= 0.4, `${s.pfad}: Privat mit Priorität ${prio} (höchstens 0,4)`);
    if (s.global === "wissen") ok(prio === (s.sprache === "en" ? 0.7 : 0.8), `${s.pfad}: Register-Wissen mit Priorität ${prio}`);
    if (s.global === "leistung") ok(prio === (s.sprache === "en" ? 0.8 : 0.9), `${s.pfad}: Leistung mit Priorität ${prio}`);
  }
  ok(sm.sitemapPrio(seoSeite("/")!) === 1 && sm.sitemapPrio(seoSeite("/en")!) === 0.9, "Startseite 1,0 / englisch 0,9");
  ok(sm.beitragPrio("business", "de") === 0.7 && sm.beitragPrio("business", "en") === 0.6 && sm.beitragPrio("privat", "de") === 0.4, "Beiträge: Business 0,7/0,6, Privat 0,4");
  // Rein: Prüfsumme und Stand.
  const s0 = seoSeite("/business/kosten")!;
  ok(sm.inhaltPruefsumme(s0) === sm.inhaltPruefsumme(s0) && sm.inhaltPruefsumme(s0) !== sm.inhaltPruefsumme({ ...s0, lead: s0.lead + " x" }), "Prüfsumme: gleich bei gleichem Inhalt, anders bei geändertem");
  ok(sm.inhaltPruefsumme(s0, ["a@2026-11-01"]) !== sm.inhaltPruefsumme(s0, ["a@2026-11-01", "b@2026-11-25"]), "Prüfsumme der Übersicht folgt der Liste der Beiträge");
  const gesp = new Map([["/a", { summe: "s1", geaendert: "2026-10-01" }], ["/b", { summe: "alt", geaendert: "2026-10-01" }], ["/d", { summe: "alt", geaendert: "2026-10-01" }]]);
  const r = sm.staendeRechnen([{ pfad: "/a", summe: "s1", stand: "2026-09-02" }, { pfad: "/b", summe: "neu", stand: "2026-09-02" }, { pfad: "/c", summe: "x", stand: "2026-11-13" }, { pfad: "/d", summe: "neu", stand: "2026-12-01" }], gesp, "2026-11-25");
  ok(r.staende.get("/a") === "2026-10-01" && r.staende.get("/b") === "2026-11-25" && r.staende.get("/c") === "2026-11-13" && r.staende.get("/d") === "2026-12-01", `Stand: gleich → gespeichert, anders → heute, neu → Tabelle (${JSON.stringify([...r.staende])})`);
  ok(JSON.stringify(r.schreiben.map((z) => z.pfad)) === JSON.stringify(["/b", "/c", "/d"]), "Nur Neues und Geändertes wird gespeichert");
  ok(/^\d{4}-\d{2}-\d{2}$/.test(sm.berlinTag(new Date("2026-11-25T23:30:00Z"))) && sm.berlinTag(new Date("2026-11-25T23:30:00Z")) === "2026-11-26", "Berliner Kalendertag (23:30 UTC = nächster Tag)");

  // Mit gefälschter Datenbank: Index und vier Dateien.
  const geschrieben: any[] = [];
  const echt = { ...sm.sitemapTechnik };
  sm.sitemapTechnik.aktiv = () => true;
  sm.sitemapTechnik.lesen = async () => new Map([["/business/kosten", { summe: "veraltet", geaendert: "2026-10-01" }]]);
  sm.sitemapTechnik.schreiben = async (z) => { geschrieben.push(...z); };
  sm.sitemapTechnik.beitraege = async () => [
    { slug: "be-13-meldung", bereich: "business", sprache: "de", geaendert: "2026-11-20" },
    { slug: "business-card-refused", bereich: "business", sprache: "en", geaendert: "2026-11-19" },
    { slug: "schufa-score-verstehen-alt", bereich: "privat", sprache: "de", geaendert: "2026-11-18" },
  ];
  sm.sitemapSpeicherLeeren();
  const index = await sm.sitemapIndex();
  const locs = [...index.matchAll(/<sitemap><loc>([^<]+)<\/loc>(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?<\/sitemap>/g)];
  ok(index.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') && locs.length === 4, "Index: sitemapindex mit vier Dateien");
  ok(JSON.stringify(locs.map((m) => m[1])) === JSON.stringify(["https://fiaon.com/sitemap-global-de.xml", "https://fiaon.com/sitemap-global-en.xml", "https://fiaon.com/sitemap-wissen.xml", "https://fiaon.com/sitemap-privat.xml"]), "Index: die vier Adressen in fester Reihenfolge");
  ok(locs.every((m) => !!m[2]), "Index: jede Datei mit lastmod");
  const teile: Record<string, string[]> = {};
  for (const t of sm.SITEMAP_TEILE) {
    const xml = (await sm.sitemapDatei(t.pfad)) ?? "";
    ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') && xml.endsWith("</urlset>"), `${t.pfad}: kein urlset`);
    teile[t.teil] = [...xml.matchAll(/<loc>https:\/\/fiaon\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
    ok(teile[t.teil].length > 0, `${t.pfad}: leer`);
  }
  const ueberall = Object.values(teile).flat();
  ok(new Set(ueberall).size === ueberall.length, "Keine Adresse in zwei Dateien");
  for (const s of alle) ok(teile[sm.sitemapTeil(s)].includes(s.pfad), `${s.pfad}: fehlt in sitemap-${sm.sitemapTeil(s)}.xml`);
  for (const s of Object.values(SEO_SEITEN as Record<string, any>)) if (String(s.robots ?? "").includes("noindex")) ok(!ueberall.includes(s.pfad), `${s.pfad}: noindex, steht aber in der Sitemap`);
  ok(teile.wissen.includes("/business/wissen/be-13-meldung") && teile.wissen.includes("/en/business/knowledge/business-card-refused"), "Tagesbeiträge in sitemap-wissen.xml");
  ok(teile.privat.includes("/ratgeber") && teile.privat.includes("/ratgeber/schufa-score-verstehen-alt"), "/ratgeber und Privat-Beiträge in sitemap-privat.xml");
  ok(teile["global-en"].every((p) => p.startsWith("/en")) && teile["global-de"].every((p) => !p.startsWith("/en/")), "Global DE/EN sauber getrennt");
  ok(!ueberall.includes("/start"), "/start steht nicht in der Sitemap");
  const kosten = (await sm.sitemapDatei("/sitemap-global-de.xml"))!.match(/<loc>https:\/\/fiaon\.com\/business\/kosten<\/loc><lastmod>([^<]+)</)?.[1];
  ok(kosten === sm.berlinTag(), `Geänderte Prüfsumme → lastmod heute (${kosten})`);
  ok(geschrieben.some((z) => z.pfad === "/business/kosten") && geschrieben.length >= alle.length - 1, `Abgleich speichert Neues und Geändertes (${geschrieben.length})`);
  const staendeSeiten = new Set(alle.map((s) => sm.sitemapStand(s)));
  ok(staendeSeiten.size >= 2, "Stände kommen aus dem Abgleich");
  // Search Console: dieselben Adressen, Startseite mit Priorität 1 vorn.
  const gsc = await import("../server/lib/fiaon-search-console");
  const kand = await gsc.sitemapKandidaten();
  ok(kand[0]?.adresse === "https://fiaon.com/" && kand[0]?.prio === 1 && kand.length === ueberall.length && kand.every((k) => k.adresse.startsWith("https://fiaon.com/")), `Search Console: ${kand.length} Kandidaten aus denselben Dateien, Startseite vorn`);
  // Synchroner Weg (ältere Aufrufer, Prüfstände): neue Prioritäten, die Personenseite steht drin.
  const eintraege = seo.sitemapEintraege();
  ok(eintraege.includes(`<loc>https://fiaon.com${GRUENDER_PFAD.de}</loc>`) && eintraege.startsWith("  <url><loc>https://fiaon.com/</loc>") && eintraege.includes("<priority>1.0</priority>"), "sitemapEintraege: Startseite vorn, Personenseite enthalten");
  Object.assign(sm.sitemapTechnik, echt);
  sm.sitemapSpeicherLeeren();
  // Ohne Datenbank: Stand der Tabelle, kein Absturz.
  sm.sitemapTechnik.aktiv = () => false; sm.sitemapTechnik.beitraege = async () => { throw new Error("keine Datenbank"); };
  const ohne = await sm.sitemapDatei("/sitemap-global-de.xml");
  ok(!!ohne && ohne.includes(`<loc>https://fiaon.com/business/kosten</loc><lastmod>${seoSeite("/business/kosten")!.stand}</lastmod>`), "Ohne Datenbank: lastmod = Stand der Tabelle");
  Object.assign(sm.sitemapTechnik, echt);
  sm.sitemapSpeicherLeeren();
  // Quelltext: Wege und robots.txt.
  const routes = quelle("server/routes.ts");
  ok(/app\.get\('\/sitemap\.xml'[\s\S]{0,500}res\.send\(await sitemapIndex\(\)\)/.test(routes) && routes.includes("app.get(['/sitemap-global-de.xml', '/sitemap-global-en.xml', '/sitemap-wissen.xml', '/sitemap-privat.xml']"), "routes.ts: /sitemap.xml (Index) und die vier Dateien");
  ok(routes.includes("app.get('/sitemap_index.xml', (_req, res) => res.redirect(301, '/sitemap.xml'));"), "routes.ts: /sitemap_index.xml → 301 /sitemap.xml");
  ok(/^Sitemap: https:\/\/fiaon\.com\/sitemap\.xml$/m.test(quelle("client/public/robots.txt")), "robots.txt: Sitemap bleibt /sitemap.xml");
  ok(quelle("server/lib/fiaon-indexnow.ts").includes('INDEXNOW_BEIFANG = ["/sitemap.xml", "/llms.txt"]'), "IndexNow meldet weiter /sitemap.xml mit (Index)");
}

// ═══ A16 ═════════════════════════════════════════════════════════════════════
abschnitt("A16 · Saubere Adressen und Render-Adressen (301)");
{
  const fall: [string, string | null][] = [
    ["/BUSINESS/KOSTEN", "/business/kosten"], ["/business/kosten/", "/business/kosten"], ["/Business/Kosten//", "/business/kosten"],
    ["/Preise", "/preise"], ["/RATGEBER/SCHUFA-SCORE-VERSTEHEN", "/ratgeber/schufa-score-verstehen"], ["/business/wissen/BOI-Report/", "/business/wissen/boi-report"],
    ["/akte/FIAON-ABC-1", null], ["/akte/FIAON-ABC-1/", "/akte/FIAON-ABC-1"], ["/business/auftrag/FG-2026-0001", null], ["/partner/AbC.dEf", null],
    ["/START", null], ["/start/", null], ["/api/x/", null], ["/assets/a.JS", null], ["//evil.example/", null], ["/", null],
    ["/business/kosten", null], ["/robots.txt", null], ["/Unbekannt-Gross", null], ["/en/Pricing", "/en/pricing"],
  ];
  for (const [ein, soll] of fall) ok(seo.saubereAdresse(ein) === soll, `saubereAdresse(${ein}) = ${seo.saubereAdresse(ein)} statt ${soll}`);
  const routes = quelle("server/routes.ts");
  const iUmzug = routes.indexOf("app.get(Object.keys(UMGEZOGEN)");
  const iSauber = routes.indexOf("const ziel = saubereAdresse(req.path);");
  const iVor = routes.lastIndexOf("app.get('*', async (req, res, next) => {");
  ok(iUmzug > 0 && iSauber > iUmzug && iSauber < iVor && iSauber < routes.indexOf("app.get(['/business/wissen/:slug'"), "routes.ts: saubere Adresse HINTER UMGEZOGEN, VOR Beiträgen und Vorrenderer");
  ok(/res\.redirect\(301, ziel \+ abfrage\)/.test(routes.slice(iSauber, iSauber + 400)), "routes.ts: 301 mit Abfrage");
  const { renderAdresseZiel } = await import("../server/lib/fiaon-render-adresse");
  ok(renderAdresseZiel("fiaon-plattform.onrender.com", "GET", "/start", "/start?fbclid=1") === "https://fiaon.com/start?fbclid=1", "Render-Adresse /start → fiaon.com/start mit Abfrage");
  ok(renderAdresseZiel("fiaon-plattform-eu.onrender.com", "HEAD", "/business/kosten", "/business/kosten") === "https://fiaon.com/business/kosten", "HEAD auf Render-Adresse → fiaon.com");
  ok(renderAdresseZiel("FIAON-PLATTFORM-EU.ONRENDER.COM:443", "GET", "/", "/") === "https://fiaon.com/", "Groß und mit Port");
  ok(renderAdresseZiel("x.onrender.com", "POST", "/api/fiaon/x", "/api/fiaon/x") === null && renderAdresseZiel("x.onrender.com", "GET", "/api/fiaon/x", "/api/fiaon/x") === null, "Schnittstellen bleiben");
  ok(renderAdresseZiel("x.onrender.com", "GET", "/healthz", "/healthz") === null, "/healthz bleibt (Render)");
  ok(renderAdresseZiel("fiaon.com", "GET", "/", "/") === null && renderAdresseZiel("www.fiaon.com", "GET", "/", "/") === null && renderAdresseZiel("fiaon.com, x.onrender.com", "GET", "/", "/") === null, "fiaon.com springt nie im Kreis");
  ok(renderAdresseZiel("x.onrender.com", "GET", "//evil.example", "//evil.example")?.startsWith("https://fiaon.com/") === true, "„//fremd“ bleibt auf fiaon.com");
  const index = quelle("server/index.ts");
  const iMw = index.indexOf("const ziel = renderAdresseZiel(");
  ok(iMw > 0 && iMw < index.indexOf("app.use(express.json(") && /if \(!IS_PRODUCTION\) return next\(\);\n\s+const ziel = renderAdresseZiel\(String\(req\.headers\["x-forwarded-host"\] \|\| req\.headers\.host \|\| ""\)/.test(index) && /res\.redirect\(301, ziel\)/.test(index), "index.ts: Render-Weiterleitung ganz vorn, nur im Betrieb, 301");
}

// ═══ A7 ══════════════════════════════════════════════════════════════════════
abschnitt("A7b/A7c · Kopf-Menü gruppiert, Presse- und Gründer-Zeile");
{
  for (const sp of ["de", "en"] as const) {
    const { kopf } = seo.seoRahmenBusiness(sp);
    const menue = globalMenue(sp);
    const alleEintraege = menue.flatMap((g) => g.eintraege);
    ok(zaehle(kopf, "<a href=") === alleEintraege.length + 1, `Kopf ${sp}: ${zaehle(kopf, "<a href=") - 1} von ${alleEintraege.length} Menüeinträgen`);
    for (const e of alleEintraege) ok(kopf.includes(`href="${e.pfad}"`), `Kopf ${sp}: ${e.pfad} fehlt`);
    for (const g of menue) ok(kopf.includes(`<ul aria-label="${g.titel}">`), `Kopf ${sp}: Gruppe „${g.titel}“ fehlt`);
  }
  ok(!quelle("server/lib/fiaon-seiten-seo.ts").includes(".slice(0, 12)"), "Kein slice(0, 12) mehr im Kopf");
  for (const [pfad, sp, gruender] of [["/", "de", true], ["/en", "en", true], ["/ist-fiaon-serioes", "de", false], ["/en/is-fiaon-legit", "en", false]] as const) {
    const html = seo.seitenHtml(pfad) ?? "";
    const wurzel = wurzelTeil(html);
    const main = wurzel.slice(wurzel.indexOf("<main>"), wurzel.indexOf("</main>"));
    ok(zaehle(wurzel, PRESSE_ZEILE[sp]) === 1, `${pfad}: Presse-Zeile ${zaehle(wurzel, PRESSE_ZEILE[sp])}× im Vorab-Text (genau einmal)`);
    ok(zaehle(wurzel, `<a href="${PRESSE_ZEILE.adresse}" rel="noopener">${PRESSE_ZEILE[sp]}</a>`) === 1, `${pfad}: Presse-Zeile ohne ihren Link`);
    if (gruender) ok(zaehle(main, `<a href="${GRUENDER_PFAD[sp]}">`) === 1, `${pfad}: Gründer-Zeile mit Link auf ${GRUENDER_PFAD[sp]} fehlt im Text`);
  }
  for (const pfad of ["/business/kosten", "/preise"]) ok(!wurzelTeil(seo.seitenHtml(pfad) ?? "").includes(PRESSE_ZEILE.de), `${pfad}: Presse-Zeile, wo sie nicht hingehört`);
}

// ═══ A6d ═════════════════════════════════════════════════════════════════════
abschnitt("A6d · Wissens-Übersicht ohne Kappung");
{
  const q = quelle("server/lib/fiaon-seiten-seo.ts");
  ok(!q.includes("slice(0, 80)"), "Kein slice(0, 80) mehr (Übersicht und Datenblock)");
  ok(seo.REDAKTION_GRUPPIERT_AB === 60, "Ab 60 Beiträgen nach Thema");
  const muster = ["1099-nec-frist", "form-5472-verlaengerung", "boi-report-llc", "ein-ohne-itin", "itin-fuer-partner", "us-zoelle-waren",
    "cdd-regel-beim-us-konto", "sba-kredite", "florida-series-llc", "delaware-corporation-gruenden", "unternehmensbonitaet-oesterreich-schweiz",
    "der-konkursrekord-in-der-schweiz-zeigt-ihre-us-firma-braucht-kredit", "zahlungsziel-und-skonto", "warum-ein-plan-hilft"];
  const artikel = Array.from({ length: 70 }, (_, i) => ({ slug: `${muster[i % muster.length]}-${i}` }));
  const gruppen = seo.redaktionNachThema(artikel, "de");
  const verteilt = gruppen.flatMap((g) => g.artikel.map((a) => a.slug));
  ok(verteilt.length === 70 && new Set(verteilt).size === 70, "Jeder Beitrag genau einmal");
  const gruppeVon = (slug: string) => gruppen.find((g) => g.artikel.some((a) => a.slug.startsWith(slug)))?.titel;
  ok(gruppeVon("boi-report-llc") === "US-Pflichten und Fristen" && gruppeVon("ein-ohne-itin") === "Steuernummern und Steuern" && gruppeVon("us-zoelle") === "Handel, Zoll und Marken"
    && gruppeVon("cdd-regel") === "Banken, Kredit und Zahlungen" && gruppeVon("florida-series") === "Gründung und Bundesstaaten" && gruppeVon("zahlungsziel") === "Firmenbonität"
    && gruppeVon("warum-ein-plan") === "Weitere Beiträge", `Themen richtig (${gruppen.map((g) => `${g.titel}:${g.artikel.length}`).join(", ")})`);
  ok(!gruppen.find((g) => g.titel === "Banken, Kredit und Zahlungen")?.artikel.some((a) => /schweiz|oesterreich/.test(a.slug)), "Österreich/Schweiz nie unter „Banken, Kredit und Zahlungen“ (Wortregel)");
  ok(seo.redaktionNachThema(artikel, "en").every((g) => /^[A-Z]/.test(g.titel) && !/ü|ä|ö/.test(g.titel)), "Themen englisch");
  ok(/redaktion\.length < REDAKTION_GRUPPIERT_AB/.test(q) && /redaktionNachThema\(redaktion,/.test(q), "Übersicht nutzt die Gruppen ab der Schwelle");
}

// ═══ SICHERHEIT ═════════════════════════════════════════════════════════════
abschnitt("Sicherheit · kein fester Ersatz-Code im Betrieb");
{
  const altEnv = { NODE_ENV: process.env.NODE_ENV, SESSION_SECRET: process.env.SESSION_SECRET, ADMIN_ACCESS_CODE: process.env.ADMIN_ACCESS_CODE };
  const admin = await import("../server/routes/fiaon-admin-zugang");
  const chef = await import("../server/routes/fiaon-chef-zugang");
  const hmac = (k: string, t: string) => createHmac("sha256", k).update(t).digest("hex");
  const DEV_SECRET = "fiaon-dev-admin-zugang-secret", DEV_CODE = "20032017";
  const exp = Date.now() + 3_600_000;
  const adminCookie = (secret: string, code: string) => `${exp}.${hmac(secret, `adminzugang:${exp}:${hmac(secret, `admincode:${code}`).slice(0, 16)}`).slice(0, 40)}`;
  const chefCookie = (secret: string) => `7.inhaber.${exp}.${hmac(secret, `chefzugang:7:inhaber:${exp}`).slice(0, 40)}`;
  const req = (cookies: Record<string, string>) => ({ cookies, headers: {} }) as any;
  const setze = (e: Record<string, string | undefined>) => { for (const [k, v] of Object.entries(e)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } };

  setze({ NODE_ENV: "development", SESSION_SECRET: undefined, ADMIN_ACCESS_CODE: undefined });
  ok(admin.hasAdminCode(req({ fiaon_admin: adminCookie(DEV_SECRET, DEV_CODE) })), "Entwicklung: alter Ersatzwert gilt weiter (lokale Prüfstände)");
  ok(!!chef.readChef(req({ fiaon_chef: chefCookie(DEV_SECRET) })), "Entwicklung: Chef-Cookie mit altem Ersatz-Secret gilt");
  setze({ NODE_ENV: "production", SESSION_SECRET: undefined, ADMIN_ACCESS_CODE: undefined });
  ok(!admin.hasAdminCode(req({ fiaon_admin: adminCookie(DEV_SECRET, DEV_CODE) })), "Betrieb ohne Variablen: der öffentliche Ersatzwert öffnet die Tür NICHT");
  ok(!chef.readChef(req({ fiaon_chef: chefCookie(DEV_SECRET) })), "Betrieb ohne SESSION_SECRET: Chef-Cookie mit öffentlichem Secret gilt NICHT");
  setze({ NODE_ENV: "production", SESSION_SECRET: "geheim-im-betrieb", ADMIN_ACCESS_CODE: "12345678" });
  ok(admin.hasAdminCode(req({ fiaon_admin: adminCookie("geheim-im-betrieb", "12345678") })) && !admin.hasAdminCode(req({ fiaon_admin: adminCookie("geheim-im-betrieb", DEV_CODE) })), "Betrieb mit Variablen: nur der gesetzte Code gilt");
  ok(!!chef.readChef(req({ fiaon_chef: chefCookie("geheim-im-betrieb") })), "Betrieb mit SESSION_SECRET: Chef-Cookie gilt");

  // Über die echte Tür (POST /oeffnen): der alte Code im Betrieb ohne Variable → 401.
  const express = (await import("express")).default;
  const cookieParser = (await import("cookie-parser")).default;
  const app = express(); app.use(express.json()); app.use(cookieParser()); app.use("/z", admin.default);
  const server = app.listen(0, "127.0.0.1"); await new Promise((fertig) => server.once("listening", fertig));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/z/oeffnen`;
  const oeffnen = (code: string, ip: string) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": ip }, body: JSON.stringify({ code }) });
  setze({ NODE_ENV: "production", SESSION_SECRET: undefined, ADMIN_ACCESS_CODE: undefined });
  { const r = await oeffnen(DEV_CODE, "10.0.0.1"); await r.text(); ok(r.status === 401 && !r.headers.get("set-cookie"), `Betrieb ohne Variable: POST /oeffnen mit altem Code → ${r.status} (soll 401, ohne Cookie)`); }
  setze({ NODE_ENV: "development" });
  { const r = await oeffnen(DEV_CODE, "10.0.0.2"); await r.text(); ok(r.status === 200 && /fiaon_admin=/.test(r.headers.get("set-cookie") ?? ""), `Entwicklung: POST /oeffnen mit altem Code → ${r.status} (soll 200 mit Cookie)`); }
  server.close();
  setze(altEnv);
  for (const datei of ["server/routes/fiaon-admin-zugang.ts", "server/routes/fiaon-chef-zugang.ts"]) {
    const q = quelle(datei);
    ok(/imBetrieb\(\) \? ERSATZ_IM_BETRIEB\.secret : "fiaon-dev-admin-zugang-secret"/.test(q) && /imBetrieb\(\) \? ERSATZ_IM_BETRIEB\.code : "20032017"/.test(q) && /randomBytes\(32\)/.test(q), `${datei}: Ersatzwerte im Betrieb zufällig`);
  }
}

abschnittEnde();
console.log(`\n${gesamtFehler ? "✗" : "✓"} E-530 Korb A2 (Technik): ${gesamtFehler} Fehler insgesamt.`);
process.exit(gesamtFehler ? 1 : 0);
