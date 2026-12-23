// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-530 KORB A2 (TECHNIK UND VORRENDERER) — 25.11.2026
//
// Ohne Datenbank, ohne Netz nach außen (nur ein Mini-Server auf 127.0.0.1). Aufruf (immer über die Sperre):
//   sh ~/Desktop/FIAON/10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh ~/Developer/fiaon-a2-technik scripts/pruef-e530-a2-technik.ts
// Zusätzlich mit einer LEEREN lokalen Prüf-Datenbank (nie die Produktion; der Abschnitt „A12b“ läuft nur gegen 127.0.0.1):
//   createdb -h 127.0.0.1 -p 54329 -U fiaon fiaon_pruef_e530a2   (danach dropdb …)
//   sh …/pruef-mit-sperre.sh ~/Developer/fiaon-a2-technik DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_pruef_e530a2 scripts/pruef-e530-a2-technik.ts
// Mit E530_A2_SITEMAP_AUSGABE=<Ordner> legt der Abschnitt A13 Index und vier Dateien dort ab (Test des gsc-Werkzeugs).
// Abschnitte (je „N Prüfungen, M Fehler.“):
//   A4   Soft-404 überall beenden — Liste der gültigen Wege, App-Routen, Dateien, interne Bereiche, HTTP gegen Mini-Server
//   A12  Datenblock — WebSite-Knoten, subOrganization, Article.image, jede @id-Referenz löst sich auf (alle Pfade der SEO-Tabelle)
//   A12b Dasselbe für Ratgeber, Business-Beiträge und Wissens-Übersicht aus der Datenbank (nur mit lokaler Prüf-Datenbank)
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
  const { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, LANDINGPAGES } = await import("../shared/fiaon-global-seiten/alle");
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
  ok(/if \(await dateiFehlt\(req\.originalUrl\)\) \{[\s\S]{0,320}status\(404\)/.test(vite) && /if \(await dateiFehlt\(url\)\) return res\.status\(404\)/.test(vite), "vite.ts: Datei-Weg ohne Datei → 404 (Betrieb und Entwicklung)");
  ok(/hatEigenenKopf\(pfadOhneQuery\)[\s\S]{0,200}X-Robots-Tag", "noindex"/.test(vite), "vite.ts: App-Hülle ohne eigenen Kopf trägt noindex");
  ok(zaehle(vite, 'if (!res.getHeader("X-Robots-Tag")) res.setHeader("X-Robots-Tag", "noindex");') === 2 && !/^\s*res\.setHeader\("X-Robots-Tag"/m.test(vite), "vite.ts: die Hülle überschreibt keinen strengeren Kopf aus routes.ts (nur setzen, wo keiner steht)");
  ok(zaehle(vite, 'if (!res.getHeader("Cache-Control")) res.setHeader("Cache-Control", "no-cache, must-revalidate");') === 2, "vite.ts: „private, no-store“ aus routes.ts bleibt in der Hülle stehen");
  ok(zaehle(routes, "if (/^\\/api/i.test(req.path)) return next();") === 2 && !/req\.path\.startsWith\('\/api'\)\) return next\(\);\n\s+void import\('\.\/lib\/fiaon-seiten-seo'\)\.then\(\(\{ saubereAdresse/.test(routes), "routes.ts: /api-Ausnahme vor saubere Adresse und Vorrenderer ohne Rücksicht auf Groß/klein");
  const robots = quelle("client/public/robots.txt");
  ok(!/^Disallow: \/dashboard/m.test(robots), "robots.txt: /dashboard nicht gesperrt (sonst liest Bing das noindex nie)");

  // HTTP gegen einen Mini-Server in derselben Reihenfolge wie der echte (saubere Adresse → Vorrenderer → Dateien → Hülle).
  const express = (await import("express")).default;
  const { dateiFehlt } = await import("../server/vite");
  const app = express();
  // Wie server/routes.ts: persönliche Links (hier /akte) und die internen Bereiche tragen ihren strengeren Kopf schon vorher.
  app.get(["/akte", "/akte/*"], (_q, r, nx) => { r.setHeader("X-Robots-Tag", "noindex, nofollow"); r.setHeader("Cache-Control", "private, no-store"); nx(); });
  app.get(seo.INTERNE_BEREICHE, (_q, r, nx) => { r.setHeader("X-Robots-Tag", "noindex, nofollow"); nx(); });
  app.get("/index.html", (q, r) => r.redirect(301, "/" + (q.originalUrl.includes("?") ? q.originalUrl.slice(q.originalUrl.indexOf("?")) : "")));
  app.get("*", (q, r, nx) => { const z = seo.saubereAdresse(q.path); if (!z) return nx(); r.redirect(301, z + (q.originalUrl.includes("?") ? q.originalUrl.slice(q.originalUrl.indexOf("?")) : "")); });
  app.get("*", (q, r, nx) => {
    if (/^\/api/i.test(q.path)) return nx();
    const unbekannt = seo.seiteUnbekannt(q.path) || (!seo.istDateiWeg(q.path) && seo.wegUnbekannt(q.path));
    if (!unbekannt && (q.method !== "GET" || q.path.includes("."))) return nx();
    const html = unbekannt ? seo.nichtGefundenHtml(q.path) : seo.seitenHtml(q.path);
    if (!html) return nx();
    r.status(unbekannt ? 404 : 200).type("html").send(html);
  });
  // Die Schnittstellen hängen im echten Server erst HINTER dem Vorrenderer (Express: ohne Rücksicht auf Groß/klein).
  app.get("/api/*", (_q, r) => { r.json({ ok: true }); });
  app.use(express.static(path.join(WURZEL, "client/public")));
  // Die Hülle wie in server/vite.ts (serveStatic): Köpfe nur setzen, wo noch keiner steht.
  app.use("*", async (q, r) => {
    const p = q.originalUrl.split("?")[0];
    if (await dateiFehlt(q.originalUrl)) { if (!r.getHeader("X-Robots-Tag")) r.setHeader("X-Robots-Tag", "noindex"); return r.status(404).type("html").send(seo.nichtGefundenHtml(p) ?? ""); }
    if (!r.getHeader("Cache-Control")) r.setHeader("Cache-Control", "no-cache, must-revalidate");
    const html = seo.indexHtml() ?? "";
    if (seo.hatEigenenKopf(p)) return r.type("html").send(html);
    if (!r.getHeader("X-Robots-Tag")) r.setHeader("X-Robots-Tag", "noindex");
    const robots = String(r.getHeader("X-Robots-Tag")).replace(/[^a-z, -]/gi, "");
    r.type("html").send(html.replace(/<title>[^<]*<\/title>/, "<title>FIAON</title>").replace(/<meta name="robots" content="[^"]*"\s*\/?>/, () => `<meta name="robots" content="${robots}" />`));
  });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((fertig) => server.once("listening", fertig));
  const basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const holen = (p: string) => fetch(basis + p, { redirect: "manual" });
  const HTTP_ERFUNDEN = [...ERFUNDEN, "/wp-login.php", "/ai.txt", "/sitemap_index.php", "/.env", "/xmlrpc.php", "/old-page.html"];
  const HTTP_ECHT = ECHT.filter((p) => !p.startsWith("/ratgeber/") && !p.startsWith("/business/wissen/irgendein")).concat(["/robots.txt", "/favicon.ico"]);
  for (const p of HTTP_ERFUNDEN) { const r = await holen(p); const t = await r.text(); ok(r.status === 404 && /noindex/.test(t + (r.headers.get("x-robots-tag") ?? "")), `HTTP ${p}: ${r.status} statt 404 mit noindex`); }
  for (const p of HTTP_ECHT) { const r = await holen(p); await r.text(); ok(r.status === 200, `HTTP ${p}: ${r.status} statt 200`); }
  // Der strengere Kopf aus routes.ts bleibt stehen (die Hülle überschrieb ihn mit „noindex“ — Befund der Prüfung).
  for (const p of ["/dashboard", "/app/login", "/mein-bereich", "/agent/heute", "/chef"]) { const r = await holen(p); await r.text(); ok(r.headers.get("x-robots-tag") === "noindex, nofollow", `HTTP ${p}: X-Robots-Tag „${r.headers.get("x-robots-tag")}“ statt „noindex, nofollow“`); }
  { const r = await holen("/akte/FIAON-ABC-1"); const t = await r.text(); ok(r.status === 200 && r.headers.get("x-robots-tag") === "noindex, nofollow" && r.headers.get("cache-control") === "private, no-store" && t.includes("<title>FIAON</title>") && t.includes('<meta name="robots" content="noindex, nofollow" />'), `HTTP persönlicher Link: ${r.status}, „${r.headers.get("x-robots-tag")}“, „${r.headers.get("cache-control")}“ (soll 200, noindex, nofollow, private, no-store, neutraler Titel)`); }
  { const r = await holen("/zahlung/ABC123/danke"); const t = await r.text(); ok(r.status === 200 && r.headers.get("x-robots-tag") === "noindex" && r.headers.get("cache-control") === "no-cache, must-revalidate" && t.includes('<meta name="robots" content="noindex" />'), `HTTP Weg ohne eigenen und ohne vorgesetzten Kopf: ${r.status}, „${r.headers.get("x-robots-tag")}“ (soll 200, noindex)`); }
  for (const p of ["/API/fiaon/x", "/Api/fiaon/x"]) { const r = await holen(p); const t = await r.text(); ok(r.status === 200 && t.includes('"ok":true'), `HTTP ${p}: ${r.status} — gehört den Schnittstellen, nicht dem Vorrenderer`); }
  // Zusammenführung 25.11.: Auch eine UNBEKANNTE Schnittstelle in Großbuchstaben bekommt in der Hülle (serveStatic) JSON-404, nie die App.
  { const v = quelle("server/vite.ts"); const i = v.indexOf("if (/^\\/api/i.test(req.originalUrl)) {");
    ok(i > 0 && /^[^]{0,400}?return res\.status\(404\)\.json\(/.test(v.slice(i)), "server/vite.ts: die Hülle antwortet auf /API/… ohne Rücksicht auf Groß/klein mit JSON-404"); }
  { const r = await holen("/preise"); const t = await r.text(); ok(r.status === 200 && !r.headers.get("x-robots-tag") && !/<meta name="robots" content="noindex/.test(t), "HTTP /preise: ohne noindex"); }
  { const r = await holen("/index.html?utm_source=x"); ok(r.status === 301 && r.headers.get("location") === "/?utm_source=x", `HTTP /index.html → ${r.status} ${r.headers.get("location")}`); }
  console.log(`  HTTP: ${HTTP_ERFUNDEN.length} erfundene → 404, ${HTTP_ECHT.length} echte → 200`);
  server.close();
}

// ═══ A12 ═════════════════════════════════════════════════════════════════════
abschnitt("A12 · Datenblock: jede @id löst sich auf derselben Seite auf");
/** Der Auflöser: jede @id-Referenz findet ihren Knoten auf derselben Seite, WebSite-Knoten, subOrganization nur mit #fiaon-global. */
const datenblockPruefen = (p: string, html: string, artikelBild = true): number => {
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
  for (const v of verweise) ok(knoten.has(v), `${p}: @id-Verweis ${v} zeigt ins Leere`);
  ok(bloecke.some((b) => b["@type"] === "WebSite" && b["@id"] === "https://fiaon.com/#website"), `${p}: WebSite-Knoten #website fehlt`);
  const org = bloecke.find((b) => b["@id"] === "https://fiaon.com/#organisation");
  const global = knoten.has("https://fiaon.com/#fiaon-global");
  ok(!!org && (global ? !!org.subOrganization : !("subOrganization" in org)), `${p}: subOrganization ${org?.subOrganization ? "ohne" : "trotz"} Knoten #fiaon-global`);
  ok(istBusinessPfad(p) === global, `${p}: Knoten #fiaon-global ${global ? "auf einer Privat-Seite" : "fehlt auf einer Business-Seite"}`);
  const artikel = bloecke.find((b) => b["@type"] === "Article");
  if (artikel && artikelBild) {
    const og = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1]?.replace(/&amp;/g, "&");
    ok(!!og && artikel.image === og, `${p}: Article.image (${artikel.image}) ist nicht das eigene Vorschaubild (${og})`);
    // Die Überschrift geht mit: Passt das gebaute Bild nicht mehr zu ihr, malt der Server das Bild (E-631) und die feste Datei gilt nicht.
    const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
    if (istBusinessPfad(p) && ogBusinessBild(p, h1)) ok(artikel.image === ogBusinessBild(p, h1)!.url, `${p}: Article.image ist nicht das Business-Bild der Adresse`);
  }
  return verweise.length;
};
{
  const pfade = seo.vorgerendertePfade();
  let referenzen = 0;
  for (const p of pfade) referenzen += datenblockPruefen(p, seo.seitenHtml(p) ?? "");
  ok(pfade.length >= 250, `${pfade.length} vorgerenderte Pfade geprüft`);
  console.log(`  ${pfade.length} Pfade der SEO-Tabelle, ${referenzen} @id-Verweise (Ratgeber und Beiträge aus der Datenbank: Abschnitt A12b)`);
  // Die Vorrenderer mit Datenbank (Ratgeber, Business-Beiträge): kein organisationLd() mehr ohne Angabe — sonst subOrganization
  // ohne den Knoten #fiaon-global (Befund der Prüfung) — und der WebSite-Knoten in jedem Datenblock.
  const rs = quelle("server/lib/fiaon-ratgeber-seo.ts");
  ok(!/organisationLd\(\)/.test(rs) && zaehle(rs, "organisationLd(undefined, { globalKnoten: false }), websiteLd(),") === 2 && rs.includes("organisationLd(\"business\", { sprache: sp }), globalOrganisationLd(sp), websiteLd(),"), "fiaon-ratgeber-seo.ts: Privat ohne subOrganization, überall der WebSite-Knoten");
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
  // Schlussprüfung A2: Liste im Speicher noch nicht geladen (direkt nach dem Neustart) → Global-Seiten behalten ihren Stand
  // und werden nicht gespeichert (sonst spränge lastmod über „Aktuell zum Thema“ auf heute); Privat-Seiten rechnen normal.
  const listeA13 = await import("../server/lib/fiaon-business-artikel-liste");
  listeA13.businessArtikelSetzenFuerPruefung(null);
  sm.sitemapSpeicherLeeren();
  const vorLaden = await sm.sitemapStaendeAbgleichen(new Date("2026-11-25T09:00:00Z"));
  ok(vorLaden.get("/business/kosten") === ("2026-10-01" >= seoSeite("/business/kosten")!.stand ? "2026-10-01" : seoSeite("/business/kosten")!.stand) && (vorLaden.get("/business/kosten") !== sm.berlinTag() || seoSeite("/business/kosten")!.stand === sm.berlinTag()) && !geschrieben.some((z) => z.pfad === "/business/kosten"), `Liste nicht geladen: Global-Seite behält ihren Stand (${vorLaden.get("/business/kosten")}) und wird nicht gespeichert`);
  ok(geschrieben.length > 0 && geschrieben.every((z) => !String(seoSeite(z.pfad)?.global ?? "") || seoSeite(z.pfad)?.global === "hub"), "… nur Seiten ohne „Aktuell zum Thema“ werden gespeichert");
  geschrieben.length = 0;
  listeA13.businessArtikelSetzenFuerPruefung([]);
  sm.sitemapSpeicherLeeren();
  const index = await sm.sitemapIndex();
  const locs = [...index.matchAll(/<sitemap><loc>([^<]+)<\/loc>(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?<\/sitemap>/g)];
  ok(index.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') && locs.length === 4, "Index: sitemapindex mit vier Dateien");
  ok(JSON.stringify(locs.map((m) => m[1])) === JSON.stringify(["https://fiaon.com/sitemap-global-de.xml", "https://fiaon.com/sitemap-global-en.xml", "https://fiaon.com/sitemap-wissen.xml", "https://fiaon.com/sitemap-privat.xml"]), "Index: die vier Adressen in fester Reihenfolge");
  ok(locs.every((m) => !!m[2]), "Index: jede Datei mit lastmod");
  const teile: Record<string, string[]> = {};
  const ausgabe = process.env.E530_A2_SITEMAP_AUSGABE;
  if (ausgabe) { fs.mkdirSync(ausgabe, { recursive: true }); fs.writeFileSync(path.join(ausgabe, "sitemap.xml"), index); }
  for (const t of sm.SITEMAP_TEILE) {
    const xml = (await sm.sitemapDatei(t.pfad)) ?? "";
    if (ausgabe) fs.writeFileSync(path.join(ausgabe, path.basename(t.pfad)), xml);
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
  // Übersichten: Die Summe kommt aus den Zeilen der Datenbank (nicht aus der Liste im Speicher, die nach dem Start leer ist).
  const hubDe = seoSeite("/business/wissen")!, hubEn = seoSeite("/en/business/knowledge")!;
  const zeilen = await sm.sitemapTechnik.beitraege();
  ok(JSON.stringify(sm.beitraegeFuer(hubDe, zeilen)) === JSON.stringify(["be-13-meldung@2026-11-20"]) && JSON.stringify(sm.beitraegeFuer(hubEn, zeilen)) === JSON.stringify(["business-card-refused@2026-11-19"]), "Übersicht: nur Business-Beiträge ihrer Sprache in der Summe");
  ok(JSON.stringify(sm.beitraegeFuer(s0, zeilen)) === "[]" && sm.beitraegeFuer(hubDe, null) === null, "Andere Seiten ohne Beiträge; nicht lesbar → null");
  ok(!quelle("server/lib/fiaon-sitemap.ts").includes("businessArtikel("), "fiaon-sitemap.ts nutzt die Liste im Speicher nicht mehr");
  // Beiträge nicht lesbar: Die Übersicht behält ihren gespeicherten Stand und wird nicht überschrieben (kein Sprung auf „heute“).
  sm.sitemapSpeicherLeeren(); geschrieben.length = 0;
  sm.sitemapTechnik.lesen = async () => new Map([["/business/wissen", { summe: "alt", geaendert: "2026-10-05" }], ["/en/business/knowledge", { summe: "alt", geaendert: "2026-12-31" }]]);
  sm.sitemapTechnik.beitraege = async () => { throw new Error("Datenbank kurz weg"); };
  const st = await sm.sitemapStaendeAbgleichen(new Date("2026-11-25T10:00:00Z"));
  const sollDe = "2026-10-05" >= hubDe.stand ? "2026-10-05" : hubDe.stand;
  ok(st.get("/business/wissen") === sollDe && st.get("/en/business/knowledge") === "2026-12-31", `Beiträge nicht lesbar: Übersichten behalten ihren Stand (${st.get("/business/wissen")}, ${st.get("/en/business/knowledge")})`);
  ok(!geschrieben.some((z) => z.pfad === "/business/wissen" || z.pfad === "/en/business/knowledge") && geschrieben.some((z) => z.pfad === "/business/kosten"), "… und werden nicht gespeichert; die übrigen Seiten schon");
  ok(await sm.sitemapStaendeAbgleichen(new Date("2026-11-25T10:00:30Z")) === st && await sm.sitemapStaendeAbgleichen(new Date("2026-11-25T10:01:30Z")) !== st, "… und der Abgleich versucht es nach einer Minute neu (sonst zehn Minuten)");
  Object.assign(sm.sitemapTechnik, echt);
  sm.sitemapSpeicherLeeren();
  // Ohne Datenbank: Stand der Tabelle, kein Absturz.
  sm.sitemapTechnik.aktiv = () => false; sm.sitemapTechnik.beitraege = async () => { throw new Error("keine Datenbank"); };
  const ohne = await sm.sitemapDatei("/sitemap-global-de.xml");
  ok(!!ohne && ohne.includes(`<loc>https://fiaon.com/business/kosten</loc><lastmod>${seoSeite("/business/kosten")!.stand}</lastmod>`), "Ohne Datenbank: lastmod = Stand der Tabelle");
  Object.assign(sm.sitemapTechnik, echt);
  sm.sitemapSpeicherLeeren();
  listeA13.businessArtikelSetzenFuerPruefung(null);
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
    // Ein roher Backslash nie in eine Weiterleitung (Browser lesen „/\host“ als „//host“).
    ["/\\evil.example/x/", null], ["/business\\kosten/", null], ["/%5Cevil.example/x/", "/%5Cevil.example/x"],
    // Bereiche hinter einer Anmeldung: dort entscheidet die App — /app/ ist start_url und scope der installierten App.
    ["/app/", null], ["/APP/", null], ["/app/vorgaenge/", null], ["/chef/", null], ["/dashboard/", null], ["/app", null],
  ];
  for (const [ein, soll] of fall) ok(seo.saubereAdresse(ein) === soll, `saubereAdresse(${ein}) = ${seo.saubereAdresse(ein)} statt ${soll}`);
  // Die installierte Kundenbereich-App: start_url, scope und id aus dem Manifest springen nie (sonst läuft sie aus ihrem scope).
  {
    const manifest = JSON.parse(quelle("client/public/app.webmanifest")) as { start_url?: string; scope?: string; id?: string };
    for (const [feld, wert] of [["start_url", manifest.start_url], ["scope", manifest.scope], ["id", manifest.id]] as const) {
      ok(typeof wert === "string" && wert.startsWith("/") && seo.saubereAdresse(wert) === null, `app.webmanifest ${feld} „${wert}“ bekäme eine Weiterleitung (${wert ? seo.saubereAdresse(wert) : "fehlt"})`);
    }
    const sw = quelle("client/src/pages/app/Bereich.tsx").match(/scope:\s*"([^"]+)"/)?.[1];
    ok(!!sw && seo.saubereAdresse(sw) === null, `Service-Worker-scope „${sw}“ bekäme eine Weiterleitung`);
  }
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
  ok(renderAdresseZiel("x.onrender.com", "GET", "/API/fiaon/x", "/API/fiaon/x") === null && renderAdresseZiel("x.onrender.com", "GET", "/Api", "/Api") === null, "Schnittstellen bleiben auch groß geschrieben (/API)");
  ok(renderAdresseZiel("x.onrender.com", "GET", "/apix", "/apix") === "https://fiaon.com/apix", "/apix ist keine Schnittstelle");
  ok(renderAdresseZiel("x.onrender.com", "GET", "/healthz", "/healthz") === null, "/healthz bleibt (Render)");
  ok(renderAdresseZiel("fiaon.com", "GET", "/", "/") === null && renderAdresseZiel("www.fiaon.com", "GET", "/", "/") === null && renderAdresseZiel("fiaon.com, x.onrender.com", "GET", "/", "/") === null, "fiaon.com springt nie im Kreis");
  ok(renderAdresseZiel("x.onrender.com", "GET", "//evil.example", "//evil.example")?.startsWith("https://fiaon.com/") === true, "„//fremd“ bleibt auf fiaon.com");
  const index = quelle("server/index.ts");
  const iMw = index.indexOf("app.use(renderAdresseWeiche(() => IS_PRODUCTION));");
  ok(iMw > 0 && iMw < index.indexOf("app.use(express.json(") && !index.includes("x-forwarded-host"), "index.ts: Render-Weiche ganz vorn, nur im Betrieb, ohne X-Forwarded-Host");
  ok(!/x-forwarded-host/i.test(quelle("server/lib/fiaon-render-adresse.ts").split("export function renderAdresseWeiche")[1] ?? "x-forwarded-host"), "Weiche liest nur den Host-Kopf");
  // Über HTTP mit der echten Weiche: Host entscheidet, X-Forwarded-Host nie (sonst Schleife auf fiaon.com).
  const { renderAdresseWeiche } = await import("../server/lib/fiaon-render-adresse");
  const http = await import("http");
  const express = (await import("express")).default;
  let betrieb = true;
  const app = express(); app.use(renderAdresseWeiche(() => betrieb)); app.use((_q, r) => { r.status(200).send("weiter"); });
  const server = app.listen(0, "127.0.0.1"); await new Promise((fertig) => server.once("listening", fertig));
  const port = (server.address() as AddressInfo).port;
  const anfrage = (pfad: string, kopf: Record<string, string>, methode = "GET") => new Promise<{ status: number; ort: string }>((fertig, fehler) => {
    const q = http.request({ host: "127.0.0.1", port, path: pfad, method: methode, headers: kopf }, (r) => { r.resume(); r.on("end", () => fertig({ status: r.statusCode ?? 0, ort: String(r.headers.location ?? "") })); });
    q.on("error", fehler); q.end();
  });
  { const r = await anfrage("/assets/index-abc.js", { Host: "fiaon.com", "X-Forwarded-Host": "boese.onrender.com" }); ok(r.status === 200, `Host fiaon.com mit X-Forwarded-Host x.onrender.com → ${r.status} ${r.ort} (soll keine Weiterleitung)`); }
  { const r = await anfrage("/business/kosten?a=1", { Host: "fiaon-plattform-eu.onrender.com" }); ok(r.status === 301 && r.ort === "https://fiaon.com/business/kosten?a=1", `Host *.onrender.com → ${r.status} ${r.ort}`); }
  { const r = await anfrage("/business/kosten", { Host: "fiaon-plattform-eu.onrender.com", "X-Forwarded-Host": "fiaon.com" }); ok(r.status === 301, `Host *.onrender.com mit X-Forwarded-Host fiaon.com → ${r.status} (soll 301, der Host-Kopf zählt)`); }
  { const r = await anfrage("/api/fiaon/x", { Host: "fiaon-plattform-eu.onrender.com" }, "POST"); ok(r.status === 200, `Schnittstelle über Render-Adresse → ${r.status}`); }
  betrieb = false;
  { const r = await anfrage("/business/kosten", { Host: "fiaon-plattform-eu.onrender.com" }); ok(r.status === 200, `Außerhalb des Betriebs keine Weiterleitung → ${r.status}`); }
  server.close();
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
    // Die innere Liste je Gruppe ist kein eigener Scroll-Kasten und blendet nichts aus (Regel „.vorab header ul“ in client/index.html).
    for (const g of menue) ok(kopf.includes(`<ul aria-label="${g.titel}" style="overflow:visible;-webkit-mask-image:none;mask-image:none">`), `Kopf ${sp}: Gruppe „${g.titel}“ fehlt oder scrollt/blendet aus`);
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
  // Zusammenführung 25.11.: Die Abfrage kommt aus dem Redaktions-Zweig (Fenster je Sprache) — die Grenze steht als
  // REDAKTION_LISTE_GRENZE in shared/fiaon-business-artikel.ts und gilt je Sprache, für Server und Browser gleich.
  {
    const liste = quelle("server/lib/fiaon-business-artikel-liste.ts");
    ok(/nr <= \$\{REDAKTION_LISTE_GRENZE\}/.test(liste) && !/LIMIT 400/.test(liste) && /REDAKTION_LISTE_GRENZE = 2000;/.test(quelle("shared/fiaon-business-artikel.ts")),
      "Liste der Business-Beiträge: Grenze 2000 je Sprache statt 400 (sonst kappte die Übersicht nach gut einem Jahr wieder still)");
  }
  const muster = ["1099-nec-frist", "form-5472-verlaengerung", "boi-report-llc", "ein-ohne-itin", "itin-fuer-partner", "us-zoelle-waren",
    "cdd-regel-beim-us-konto", "sba-kredite", "florida-series-llc", "delaware-corporation-gruenden", "unternehmensbonitaet-oesterreich-schweiz",
    "der-konkursrekord-in-der-schweiz-zeigt-ihre-us-firma-braucht-kredit", "zahlungsziel-und-skonto", "warum-ein-plan-hilft"];
  const artikel = Array.from({ length: 70 }, (_, i) => ({ slug: `${muster[i % muster.length]}-${i}` }));
  const gruppen = seo.redaktionNachThema(artikel, "de");
  const verteilt = gruppen.flatMap((g) => g.artikel.map((a) => a.slug));
  ok(verteilt.length === 70 && new Set(verteilt).size === 70, "Jeder Beitrag genau einmal");
  const gruppeVon = (slug: string) => gruppen.find((g) => g.artikel.some((a) => a.slug.startsWith(slug)))?.titel;
  ok(gruppeVon("boi-report-llc") === "US-Pflichten und Fristen" && gruppeVon("ein-ohne-itin") === "Steuernummern und Steuern" && gruppeVon("us-zoelle") === "Handel, Zoll und Marken"
    && gruppeVon("cdd-regel") === "Banken, Kredit und Zahlungen" && gruppeVon("florida-series") === "Gründung und Bundesstaaten"
    && gruppeVon("warum-ein-plan") === "Weitere Beiträge", `Themen richtig (${gruppen.map((g) => `${g.titel}:${g.artikel.length}`).join(", ")})`);
  // Zusammenführung 25.11.: Die Firmenbonität trennt businessArtikelGruppen schon vorher (Regel istFirmenbonitaet nach Datum,
  // Name aus REDAKTION_WORTE) — die Themen-Liste hat dafür kein eigenes Muster nach Slug mehr (eine Regel, ein Name).
  ok(!gruppen.some((g) => /Firmenbonität|credit standing/i.test(g.titel)) && !seo.redaktionNachThema(artikel, "en").some((g) => /credit standing/i.test(g.titel)),
    "Keine Gruppe „Firmenbonität“ in den Themen (die trennt businessArtikelGruppen)");
  ok(/businessArtikelGruppen\(en \? "en" : "de"\)/.test(q) && /RW\.firmenbonitaetLead/.test(q), "Übersicht teilt zuerst mit businessArtikelGruppen und zeigt die Firmenbonität als eigenen Abschnitt");
  ok(!gruppen.find((g) => g.titel === "Banken, Kredit und Zahlungen")?.artikel.some((a) => /schweiz|oesterreich/.test(a.slug)), "Österreich/Schweiz nie unter „Banken, Kredit und Zahlungen“ (Wortregel)");
  ok(seo.redaktionNachThema(artikel, "en").every((g) => /^[A-Z]/.test(g.titel) && !/ü|ä|ö/.test(g.titel)), "Themen englisch");
  ok(/redaktion\.length < REDAKTION_GRUPPIERT_AB/.test(q) && /redaktionNachThema\(redaktion,/.test(q), "Übersicht nutzt die Gruppen ab der Schwelle");
}

// ═══ A12b ════════════════════════════════════════════════════════════════════
abschnitt("A12b · Ratgeber, Business-Beiträge und Wissens-Übersicht aus der Datenbank");
if (!/@(127\.0\.0\.1|localhost):(?!9\/)\d+\//.test(String(process.env.DATABASE_URL || ""))) {
  console.log("  übersprungen: keine lokale Prüf-Datenbank (Aufruf siehe Kopf; nie gegen die Produktion).");
} else {
  const { sqlPool } = await import("../server/lib/db-pool");
  const { ensureRatgeberTabelle } = await import("../server/lib/fiaon-ratgeber-redaktion");
  const rseo = await import("../server/lib/fiaon-ratgeber-seo");
  const liste = await import("../server/lib/fiaon-business-artikel-liste");
  const sm = await import("../server/lib/fiaon-sitemap");
  await ensureRatgeberTabelle();
  // Nur erfundene Beiträge mit eigenem Präfix — vorher und nachher wieder weg. 450 Business-Beiträge (jeder zehnte englisch):
  // mehr als die alte Grenze 400 der Liste im Speicher.
  await sqlPool`DELETE FROM fiaon_ratgeber WHERE slug LIKE 'pruef-e530a2-%'`;
  await sqlPool`INSERT INTO fiaon_ratgeber (slug, titel, teaser, inhalt, kategorie, status, bereich, sprache, published_at, updated_at)
    VALUES ('pruef-e530a2-privat', 'Prüfbeitrag Privat', 'Kurz erklärt', 'Ein Absatz.', 'grundlagen', 'veroeffentlicht', 'privat', 'de', NOW(), NOW())`;
  await sqlPool`INSERT INTO fiaon_ratgeber (slug, titel, teaser, inhalt, kategorie, status, bereich, sprache, published_at, updated_at)
    SELECT 'pruef-e530a2-business-' || i, 'Prüfbeitrag ' || i, 'Kurz erklärt', 'Ein Absatz.', 'firmen', 'veroeffentlicht', 'business',
      CASE WHEN i % 10 = 0 THEN 'en' ELSE 'de' END, NOW() - make_interval(mins => i), NOW()
    FROM generate_series(1, 450) AS i`;
  try {
    const privat = (await rseo.ratgeberSeitenHtml("pruef-e530a2-privat")) ?? "";
    ok(privat.includes("Prüfbeitrag Privat"), "Privat-Beitrag vorgerendert");
    datenblockPruefen("/ratgeber/pruef-e530a2-privat", privat, false);
    datenblockPruefen("/ratgeber", (await rseo.ratgeberSeitenHtml(null)) ?? "", false);
    for (const [slug, sp, pfad] of [["pruef-e530a2-business-1", "de", "/business/wissen/pruef-e530a2-business-1"], ["pruef-e530a2-business-10", "en", "/en/business/knowledge/pruef-e530a2-business-10"]] as const) {
      const erg = await rseo.businessArtikelHtml(slug, sp);
      const html = erg && "html" in erg ? erg.html : "";
      ok(html.includes(`Prüfbeitrag ${slug.split("-").pop()}`), `${pfad}: vorgerendert`);
      datenblockPruefen(pfad, html);
    }
    // Wissens-Übersicht: alle Beiträge (die Liste lädt frisch — ein Lauf aus den Abschnitten oben kann noch unterwegs sein).
    // Zusammenführung 25.11.: Seit dem Redaktions-Zweig wartet businessArtikelLaden nach einem Fehler eine Minute (Bremse). Die
    // Abschnitte oben luden schon, als es die Tabelle noch nicht gab — darum hier die Bremse zurücksetzen (nur Prüfstand).
    await liste.businessArtikelLaden();
    liste.businessArtikelSetzenFuerPruefung(null);
    await liste.businessArtikelLaden();
    const geladen = (await liste.businessArtikelLaden()).filter((a) => a.slug.startsWith("pruef-e530a2-"));
    ok(geladen.length === 450, `Liste im Speicher: ${geladen.length} von 450 Prüfbeiträgen (Grenze 2000)`);
    for (const [pfad, prefix, soll] of [["/business/wissen", "/business/wissen/", 405], ["/en/business/knowledge", "/en/business/knowledge/", 45]] as const) {
      const html = seo.seitenHtml(pfad) ?? "";
      datenblockPruefen(pfad, html);
      const links = new Set([...wurzelTeil(html).matchAll(new RegExp(`href="${prefix.replace(/\//g, "\\/")}(pruef-e530a2-business-\\d+)"`, "g"))].map((m) => m[1]));
      ok(links.size === soll, `${pfad}: ${links.size} von ${soll} Prüfbeiträgen verlinkt (keine Kappung)`);
      const sammlung = ld(html).find((b) => b["@type"] === "CollectionPage");
      const imBlock = (sammlung?.mainEntity?.itemListElement ?? []).filter((x: any) => String(x.url).includes("pruef-e530a2-business-")).length;
      ok(imBlock === soll, `${pfad}: ${imBlock} von ${soll} Prüfbeiträgen im Datenblock (ItemList)`);
    }
    // Sitemap mit echter (lokaler) Datenbank: dieselbe Zahl Beiträge wie die Übersichten.
    sm.sitemapSpeicherLeeren();
    const eintraege = await sm.sitemapAlleEintraege();
    const inSitemap = eintraege.filter((e) => e.pfad.includes("pruef-e530a2-business-"));
    ok(inSitemap.length === 450 && inSitemap.every((e) => e.teil === "wissen"), `Sitemap: ${inSitemap.length} von 450 Prüfbeiträgen in sitemap-wissen.xml`);
    ok(eintraege.some((e) => e.pfad === "/ratgeber/pruef-e530a2-privat" && e.teil === "privat"), "Sitemap: Privat-Beitrag in sitemap-privat.xml");
  } finally {
    await sqlPool`DELETE FROM fiaon_ratgeber WHERE slug LIKE 'pruef-e530a2-%'`;
    sm.sitemapSpeicherLeeren();
  }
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
    // Seit 22.12.2026 regelt server/lib/fiaon-zugangscode.ts den Code (ohne Variable ist die Tür im Betrieb zu); hier bleibt der Schlüssel.
    ok(/istProduktion\(\) \? ERSATZ_SCHLUESSEL : "fiaon-dev-admin-zugang-secret"/.test(q) && /randomBytes\(32\)/.test(q) && /zugangsCode\(/.test(q), `${datei}: Ersatzschlüssel im Betrieb zufällig, Code aus zugangsCode()`);
  }
}

abschnittEnde();
console.log(`\n${gesamtFehler ? "✗" : "✓"} E-530 Korb A2 (Technik): ${gesamtFehler} Fehler insgesamt.`);
process.exit(gesamtFehler ? 1 : 0);
