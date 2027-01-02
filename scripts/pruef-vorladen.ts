// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: IM KOPF DER SEITE STEHT, WAS SIE GLEICH BRAUCHT (01.01.2027, E-699/E-700)   npx tsx scripts/pruef-vorladen.ts [bau-ordner]
//
// Der Bau schreibt je Weg aus App.tsx die Dateien auf (shared/fiaon-vorladen-bau.ts), der Server nennt sie im Kopf der Seite
// (server/lib/fiaon-vorladen.ts). Hier: Liest der Baustein App.tsx richtig? Findet der Server zu jeder Adresse das Richtige, und nur das?
// Mit Bau-Ordner zusätzlich: Gibt es jede genannte Datei wirklich? Ohne Datenbank, ohne Netz.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { VORLADEN_DATEI, wegeAusApp, type VorladenListe } from "../shared/fiaon-vorladen-bau";
import { dateienZu, vorladen } from "../server/lib/fiaon-vorladen";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN } from "../shared/fiaon-global-seiten/index";
import { STAATEN_MIT_SEITE } from "../shared/fiaon-global-seiten/us-staaten/liste";
import { feldPfade } from "../shared/fiaon-felder/pfade";
import { SEO_SEITEN } from "../shared/fiaon-seo-seiten";
import { HAUS_PORTRAITS, portraitFuerKreis, portraitUrl } from "../shared/fiaon-portraits";

const wurzel = path.resolve(import.meta.dirname, "..");
let gut = 0; const rot: string[] = [];
const ok = (b: unknown, was: string) => { if (b) gut++; else { rot.push(was); console.log("ROT ", was); } };

// 1 · App.tsx lesen: alle Wege, jede Vorlage gibt es als Datei, /start steht nicht darin (die Seite ist fest im Haupt-Skript).
const wege = wegeAusApp(fs.readFileSync(path.join(wurzel, "client/src/App.tsx"), "utf8"));
const da = (v: string) => ["", ".tsx", ".ts", "/index.tsx", "/index.ts"].some((e) => fs.existsSync(path.join(wurzel, "client/src", v) + e) && !fs.statSync(path.join(wurzel, "client/src", v) + e).isDirectory());
ok(wege.length >= 100, `App.tsx: ${wege.length} Wege gelesen (erwartet mindestens 100)`);
for (const [w, l] of wege) for (const v of l) ok(da(v), `${w}: die Vorlage ${v} gibt es`);
const zu = (w: string) => wege.find(([x]) => x === w)?.[1] ?? [];
ok(zu("/").includes("pages/site/business") && zu("/en").includes("pages/site/business"), "Startseite: pages/site/business");
ok(zu("/privat").length > 0 && zu("/preise").length > 0 && zu("/antrag-neu").length > 0 && zu("/login").length > 0, "Privat-Seiten, neuer Antrag und Login stehen in der Liste");
ok(!wege.some(([w]) => w === "/start" || w === "/karte-sichern"), "/start und /karte-sichern stehen nicht in der Liste");

// 2 · Adresse → Dateien, an einer kleinen Liste.
const klein: VorladenListe = {
  wege: [["/", ["a/start"]], ["/preise", ["a/preise"]], ["/ratgeber/:slug", ["a/beitrag"]], ["/datenraum/:slug?", ["a/raum"]], ["/business/auftrag/:ref?", ["a/tuer"]], ["/business/:slug", ["pages/site/global-seite"]], ["/zahlung/:ref/danke", ["a/zahlung"]], ["/zahlung/:ref", ["a/zahlung"]], ["/abc/:x/danke", ["a/danke"]]],
  teile: { "a/start": { js: ["s.js", "g.js"], css: ["s.css"] }, "a/preise": { js: ["p.js"], css: [] }, "a/beitrag": { js: ["b.js"], css: ["b.css"] }, "a/raum": { js: ["r.js"], css: [] }, "a/danke": { js: ["d.js"], css: [] }, "a/zahlung": { js: ["z.js"], css: [] }, "components/zahlung/ZahlungFirma": { js: ["zf.js"], css: ["zf.css"] }, "components/zahlung/ZahlungPrivat": { js: ["zp.js"], css: ["zp.css"] }, "components/zahlung/DankeFirma": { js: ["df.js"], css: [] }, "components/zahlung/DankePrivat": { js: ["dp.js"], css: [] }, "a/tuer": { js: ["t.js"], css: ["t.css"] }, "pages/global-portal": { js: ["portal.js"], css: ["portal.css"] }, "pages/site/global-seite": { js: ["u.js"], css: ["u.css"] }, "pages/site/feld-seite": { js: ["f.js"], css: ["f.css"] } },
  inhalt: { "seite:business-ein-nummer": ["ein.js"], "staat:tx": ["tx.js"], "staat": ["staat.js"], "feld:fahrplan-usa": ["fahrplan.js"], "feld:en/fahrplan-usa": ["fahrplan-en.js"] },
};
const js = (p: string) => dateienZu(p, klein).js.join(); const css = (p: string) => dateienZu(p, klein).css.join();
ok(js("/") === "s.js,g.js" && css("/") === "s.css", "Startseite: zwei Skripte, ein Stilblatt");
ok(js("/preise/") === "p.js" && js("/preise?x=1") === "p.js", "Schrägstrich am Ende und Anhang stören nicht");
ok(js("/ratgeber/irgendwas") === "b.js" && js("/ratgeber") === "" && js("/ratgeber/a/b") === "", "Weg mit Platzhalter: genau ein Teil");
ok(js("/datenraum") === "r.js" && js("/datenraum/x") === "r.js", "Weg mit freiwilligem Platzhalter");
ok(js("/abc/FIAON-X/danke") === "d.js" && js("/abc/FIAON-X") === "", "Platzhalter mitten im Weg");
ok(js("/zahlung/FIAON-X?bereich=business") === "z.js,zf.js" && css("/zahlung/FIAON-X?t=1&bereich=business") === "zf.css" && js("/zahlung/FIAON-X") === "z.js,zp.js" && css("/zahlung/FIAON-X") === "zp.css", "Zahlungsseite: Firma und Privat laden je ihr eigenes Kleid");
ok(js("/zahlung/FIAON-X/danke?art=firma&bereich=business") === "z.js,df.js" && js("/zahlung/FIAON-X/danke") === "z.js,dp.js", "Dankeseite: Firma und Privat laden je ihr eigenes Kleid");
ok(js("/business/ein-nummer") === "u.js,ein.js", "Unterseite: Vorlage und ihr Text");
ok(js("/business/texas") === "u.js,tx.js,staat.js", "Staatsseite: Vorlage, Daten des Staats, Baustein");
const fahrplan = feldPfade("de").find((p) => p.endsWith("/fahrplan-usa")) ?? ""; const fahrplanEn = feldPfade("en")[feldPfade("de").indexOf(fahrplan)];
ok(js(fahrplan) === "f.js,fahrplan.js" && js(fahrplanEn) === "f.js,fahrplan-en.js", "Leistungsseite: eigene Vorlage, Text in der richtigen Sprache");
ok(js("/business/auftrag/FIAON-X") === "t.js,portal.js" && css("/business/auftrag/FIAON-X?t=1") === "t.css,portal.css" && js("/business/auftrag") === "t.js", "Kundenportal: mit Auftragsnummer lädt das Portal zusammen mit seiner Tür");
ok(js("/start") === "" && js("/gibt-es-nicht") === "", "/start und unbekannte Adressen: nichts");
ok(dateienZu("/", null).js.length === 0, "Ohne Liste: nichts, die Seite lädt wie vorher");

// 3 · Die Zeilen im Kopf.
const huelle = '<html><head>\n    <link rel="stylesheet" crossorigin href="/assets/index.css" media="print" onload="x" data-fiaon-stil>\n    <script type="module" src="/assets/index.js"></script>\n  </head><body><div id="root"></div></body></html>';
const fertig = vorladen(huelle, "/", klein);
ok(fertig.indexOf('<link rel="preload" as="style" crossorigin href="/s.css">') > fertig.indexOf("data-fiaon-stil") && fertig.includes('<link rel="modulepreload" crossorigin href="/s.js">') && fertig.indexOf("modulepreload") < fertig.indexOf("</head>"), "Zeilen stehen im Kopf, hinter dem Haupt-Stilblatt");
ok(vorladen(huelle, "/start", klein) === huelle && vorladen(huelle, "/", null) === huelle, "/start und fehlende Liste: Zeichen für Zeichen wie vorher");
ok(vorladen("<html><head></head></html>", "/preise", klein).includes('href="/p.js"'), "Ohne Anker: vor dem Ende des Kopfs");

// Kleine Kreise laden kleine Porträts: Zu jedem Hausporträt gibt es beide kleinen Fassungen, fremde Bilder bleiben unberührt.
for (const k of HAUS_PORTRAITS) ok(["klein", "mittel"].every((o) => fs.existsSync(path.join(wurzel, "client/public/portraits", o, `${k}.webp`))), `Porträt ${k}: klein und mittel gibt es`);
ok(portraitFuerKreis(portraitUrl("florentine")) === portraitUrl("florentine").replace("/portraits/", "/portraits/mittel/").replace(".jpg", ".webp") && portraitFuerKreis("/api/bild/7") === "/api/bild/7" && portraitFuerKreis(null) === null && portraitFuerKreis("/portraits/unbekannt.jpg?v=1") === "/portraits/unbekannt.jpg?v=1", "portraitFuerKreis: Hausporträt klein, alles andere wie es ist");

// 4 · Mit Bau: Jede öffentliche Seite hat ihre Dateien, und jede genannte Datei gibt es.
const bau = process.argv[2];
if (bau) {
  const l = JSON.parse(fs.readFileSync(path.join(bau, VORLADEN_DATEI), "utf8")) as VorladenListe;
  const alle = [...new Set([...Object.values(l.teile).flatMap((t) => [...t.js, ...t.css]), ...Object.values(l.inhalt).flat()])];
  for (const d of alle) ok(fs.existsSync(path.join(bau, d)), `Bau: ${d} gibt es`);
  const pfade = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((s) => s.pfad).concat(feldPfade("de"), feldPfade("en"), Object.values(SEO_SEITEN).map((s: any) => s.pfad).filter((p: string) => !["/start", "/karte-sichern", "/terms", "/app", "/app/demo", "/bonitaet-danke"].includes(p))); // fest im Haupt-Skript, Umleitung oder eigener Weg ohne lazy()
  ok(dateienZu("/business/auftrag/FIAON-X", l).js.some((d) => /global-portal-/.test(d)) && dateienZu("/business/auftrag/FIAON-X", l).css.some((d) => /global-portal-/.test(d)), "Bau: das Kundenportal steht im Kopf seiner Adresse");
  for (const [weg, muster] of [["/zahlung/FIAON-X?bereich=business", /ZahlungFirma-/], ["/zahlung/FIAON-X", /ZahlungPrivat-/], ["/zahlung/FIAON-X/danke?art=firma&bereich=business", /DankeFirma-/], ["/zahlung/FIAON-X/danke", /DankePrivat-/]] as const) {
    const d = dateienZu(weg, l); ok(d.js.some((x) => muster.test(x)) && d.css.some((x) => /\/zahlung-|Zahlung|Eingang-/.test(x)), `Bau: ${weg} nennt sein eigenes Kleid`);
  }
  const leer = pfade.filter((p) => !dateienZu(p, l).js.length); ok(leer.length === 0, `Bau: Seiten ohne Dateien: ${leer.slice(0, 12).join(", ")}`);
  const ohneText = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((s) => s.pfad).filter((p) => !feldPfade("de").includes(p) && !feldPfade("en").includes(p)).filter((p) => { const d = dateienZu(p, l).js; return !Object.values(l.inhalt).some((x) => d.includes(x[x.length - 1])); });
  ok(ohneText.length === 0, `Bau: Unterseiten ohne ihren Text: ${ohneText.slice(0, 12).join(", ")} (${ohneText.length})`);
  ok(STAATEN_MIT_SEITE.length >= 48 && STAATEN_MIT_SEITE.every((s) => l.inhalt[`staat:${s.code.toLowerCase()}`]?.length), "Bau: alle Staaten haben ihre Datei");
  const gross = pfade.map((p) => ({ p, kb: [...dateienZu(p, l).js, ...dateienZu(p, l).css].reduce((n, d) => n + fs.statSync(path.join(bau, d)).size, 0) / 1024 })).sort((a, b) => b.kb - a.kb);
  console.log("Größte Seiten (ungepackt, ohne Haupt-Skript):", gross.slice(0, 5).map((x) => `${x.p} ${Math.round(x.kb)} KB`).join(" · "));
}

console.log(`\n${gut} Prüfungen grün, ${rot.length} rot.`);
process.exit(rot.length ? 1 : 0);
