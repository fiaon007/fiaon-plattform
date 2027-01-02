// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: SCHRIFTEN UND BALLAST (01.01.2027, E-699)   npx tsx scripts/pruef-schriften.ts
//
// Ausfall:  Jede öffentliche Seite wartete vor dem Start auf Schriften von Google, die sie nicht zeigte, und lud einen verdeckten Hintergrundfilm,
//           die Suchmaschinen-Texte aller Seiten und neun fremde Seiten mit. Am Handy stand der Inhalt erst nach 6,5 bis 7 Sekunden.
// Hier:     Wände, damit nichts davon still zurückkommt. Ohne Datenbank, ohne Netz.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { hausSchrift, istOeffentlich, istWeg } from "../shared/fiaon-oeffentlich";
import { SEO_SEITEN } from "../shared/fiaon-seo-seiten";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN } from "../shared/fiaon-global-seiten/index";
import { feldAusPfad } from "../shared/fiaon-felder/pfade";
import { schriftVorladen } from "../server/lib/fiaon-seiten-seo";

const wurzel = path.resolve(import.meta.dirname, "..");
const lies = (p: string) => fs.readFileSync(path.join(wurzel, p), "utf8");
let gut = 0; const rot: string[] = [];
const ok = (b: unknown, was: string) => { if (b) gut++; else { rot.push(was); console.log("ROT ", was); } };

// 1 · Kein Abruf bei Google in index.html und in keinem Stilblatt; die eigenen Dateien sind da.
ok(!/fonts\.(googleapis|gstatic)\.com/.test(lies("client/index.html").replace(/<!--[\s\S]*?-->/g, "")), "client/index.html ruft keine Schrift bei Google ab");
const stile = (dir: string): string[] => fs.readdirSync(path.join(wurzel, dir), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? stile(`${dir}/${e.name}`) : e.name.endsWith(".css") ? [`${dir}/${e.name}`] : []);
for (const s of stile("client/src")) ok(!/@import[^;]*fonts\.googleapis/.test(lies(s).replace(/\/\*[\s\S]*?\*\//g, "")), `${s}: kein @import von Google-Schriften (hält den Start jeder Seite auf)`);
const schriften = lies("client/src/styles/schriften.css");
for (const [, datei] of schriften.matchAll(/url\("\.\.\/assets\/fonts\/([^"]+)"\)/g)) ok(fs.existsSync(path.join(wurzel, "client/src/assets/fonts", datei)), `Schriftdatei ${datei} liegt im Repo`);
ok((schriften.match(/font-display: swap/g) ?? []).length === 4, "Inter und Newsreader: vier Dateien, alle mit font-display swap");
ok(/font-family: "FIAON Ersatz"/.test(schriften) && /font-family: "FIAON Ersatz Android"/.test(schriften), "Ersatzschrift mit angepasster Breite für iPhone/Rechner und Android");

// 2 · Wo „FIAON Inter“ vorn steht, folgt die Ersatzschrift gleich dahinter (sonst springt der Text beim Nachladen).
for (const s of stile("client/src")) { const t = lies(s).replace(/\/\*[\s\S]*?\*\//g, ""); for (const m of t.matchAll(/"FIAON Inter",\s*([^,;]+)/g)) ok(m[1].trim() === '"FIAON Ersatz"', `${s}: hinter „FIAON Inter“ steht die Ersatzschrift (gefunden: ${m[1].trim()})`); }

// 3 · Jede Seite der Website ist als öffentlich bekannt (kein Google, kein Film), interne Bereiche und Kundenbereiche nicht.
for (const s of Object.values(SEO_SEITEN) as { pfad: string; robots?: string }[]) if (!s.robots?.includes("noindex") && s.pfad !== "/demo") ok(istOeffentlich(s.pfad), `${s.pfad} zählt als öffentliche Seite (shared/fiaon-oeffentlich.ts)`);
for (const s of [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN]) ok(istOeffentlich(s.pfad), `${s.pfad} zählt als öffentliche Seite`);
for (const p of ["/start", "/karte-sichern", "/antrag", "/antrag-neu", "/login", "/ratgeber/irgendwas", "/termin/abc", "/zahlung/FIAON-X", "/zahlung/FIAON-X/danke", "/business/start", "/en/business/start", "/PREISE/", "/preise?x=1"]) ok(istOeffentlich(p), `${p} zählt als öffentliche Seite`);
const EINGANG = ["/app/login", "/nummer-aktualisieren", "/zugang/uebergabe", "/zugang/FIAON-AB12CD", "/unterlagen/12.3.abcdef", "/abmelden/abcdef0123", "/app/unterschrift/12.1801495566116.0f3a9b7c", "/mitarbeiter/abschluss/7.1801495566116.0f3a9b7c", "/datenraum/zugang", "/datenraum/raum", "/business/login", "/business/passwort-vergessen", "/business/zugang", "/business/konto", "/en/business/login", "/en/business/forgot-password", "/en/business/access", "/en/business/account"];
for (const p of EINGANG) ok(istOeffentlich(p) && hausSchrift(p), `${p} steht im gemeinsamen Eingang: Hausschrift, kein Film, keine fremden Schriften`);
for (const p of ["/business/auftrag", "/business/auftrag/FIAON-X", "/en/business/auftrag/FIAON-X"]) ok(istOeffentlich(p) && hausSchrift(p), `${p}: das Kundenportal trägt die Hausschrift, kein Film, keine fremden Schriften`);
for (const p of ["/business/angebot/abc", "/business/angebot/abc/bestehende-gesellschaft", "/business/pruefung/abc", "/business/vorfuehrung/abc"]) ok(istOeffentlich(p) && istWeg(p) && !hausSchrift(p), `${p}: kein Hintergrundfilm (er ist dort ganz verdeckt), im bisherigen Kleid eigene Schriften`);
for (const p of ["/admin", "/chef", "/chef/s/zahlen", "/agent/mail", "/app", "/mein-bereich", "/dashboard", "/banking", "/demo", "/demo/produkt", "/demo/kundenbereich", "/app/demo", "/app/karte", "/banking/dashboard", "/als-kunde", "/bonitaet-service", "/vereinbarung", "/scp-datenraum", "/business/account", "/buchhaltung"]) ok(!istOeffentlich(p), `${p} behält Schriften und Hintergrund wie bisher`);

// 4 · Der Server lässt je Seite genau eine Schrift zum Vorladen stehen.
const kopf = ['<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/inter-var-latin-Ab12.woff2" />', '<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/inter-latin-Cd34.woff2" />'].join("\n    ");
const bleibt = (p: string) => [...schriftVorladen(kopf, p).matchAll(/href="\/assets\/(inter(?:-var)?-latin)/g)].map((m) => m[1]).join();
ok(bleibt("/") === "inter-var-latin" && bleibt("/business/florida") === "inter-var-latin" && bleibt("/preise") === "inter-var-latin" && bleibt("") === "inter-var-latin", "Vorladen: „FIAON Inter“ auf allen normalen Seiten");
const feld = [...GLOBAL_SEITEN].map((s) => s.pfad).concat(["/business/leistungen"]).find((p) => feldAusPfad(p)) ?? "/business/leistungen";
ok(bleibt("/start") === "inter-latin" && bleibt("/karte-sichern") === "inter-latin" && feldAusPfad(feld) && bleibt(feld) === "inter-var-latin", "Vorladen: „Inter“ nur auf /start, „FIAON Inter“ auch auf den Leistungsseiten");
ok((lies("client/index.html").match(/rel="preload" as="font"/g) ?? []).length === 2, "client/index.html nennt genau zwei Schriften zum Vorladen");

// 5 · Das Haupt-Skript bleibt schlank: diese Seiten und Teile lädt App.tsx erst beim Aufruf. /start bleibt fest.
const app = lies("client/src/App.tsx").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
for (const s of ["login", "impressum", "agb", "widerrufsbelehrung", "cookie-einstellungen", "passwort-vergessen", "zahlung", "nummer-aktualisieren", "not-found"]) ok(!new RegExp(`^import [^;]*from "@/pages/${s}"`, "m").test(app) && app.includes(`import("@/pages/${s}")`), `App.tsx lädt ${s} erst beim Aufruf`);
ok(/^import StartPage from "@\/pages\/start";/m.test(app), "App.tsx: /start bleibt fest im Haupt-Skript");
ok(/return istOeffentlich\(pfad\) \? null : <FiaonRaum \/>;/.test(app), "App.tsx: der Hintergrundfilm lädt auf öffentlichen Seiten nicht");
ok(/useEffect\(\(\) => zusatzSchriften\(tabPfad\), \[tabPfad\]\);/.test(app), "App.tsx: Zusatzschriften je Bereich");

// 6 · Was eine Seite fest mitschleppt: Die Unterseiten von FIAON Global laden weder den Vertragsmotor noch die Maßblätter der Privat-Welt,
//     Preisseite und Privat-Startseite keinen Vertragsmotor. Was nur wenige Seiten zeigen, lädt erst dort (lazy).
const ziel = (von: string, was: string): string | null => {
  const roh = was.startsWith("@/") ? path.join("client/src", was.slice(2)) : was.startsWith("@shared/") ? path.join("shared", was.slice(8)) : was.startsWith(".") ? path.join(path.dirname(von), was) : null;
  return roh && (["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((e) => roh + e).find((f) => fs.existsSync(path.join(wurzel, f)) && fs.statSync(path.join(wurzel, f)).isFile()) ?? null);
};
const fest = (start: string): Set<string> => {
  const da = new Set([start]); const reihe = [start];
  while (reihe.length) { const d = reihe.pop()!; if (!/\.tsx?$/.test(d)) continue;
    const q = lies(d).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const m of q.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/g)) { const z = ziel(d, m[1].split("?")[0]); if (z && !da.has(z)) { da.add(z); reihe.push(z); } } }
  return da;
};
const VERTRAG = /shared\/fiaon-global-(angebot|verkauf\.ts)/; const PRIVAT = /styles\/(privat-haus|privat-seiten|privat-licht)\.css|DunkleBuehne/;
const unterseite = Array.from(fest("client/src/pages/site/global-seite.tsx"));
ok(unterseite.length > 60, `Unterseiten: ${unterseite.length} feste Dateien gelesen`);
ok(!unterseite.some((d) => VERTRAG.test(d)), `Unterseiten ohne Vertragsmotor: ${unterseite.filter((d) => VERTRAG.test(d)).join(", ")}`);
ok(!unterseite.some((d) => PRIVAT.test(d)), `Unterseiten ohne Privat-Welt: ${unterseite.filter((d) => PRIVAT.test(d)).join(", ")}`);
ok(!unterseite.some((d) => /VerkaufKonfigurator|pages\/not-found/.test(d)), "Unterseiten: Honorarrechner und Nicht-gefunden-Seite erst beim Aufruf");
for (const s of ["client/src/pages/site/preise.tsx", "client/src/pages/fiaon-home.tsx"]) { const f = Array.from(fest(s)).filter((d) => VERTRAG.test(d)); ok(!f.length, `${s} ohne Vertragsmotor: ${f.join(", ")}`); }
ok(!Array.from(fest("client/src/pages/site/business.tsx")).some((d) => PRIVAT.test(d)), "Startseite von FIAON Global ohne Privat-Welt");
const portal = [...Array.from(fest("client/src/pages/business-auftrag.tsx")), ...Array.from(fest("client/src/pages/global-portal.tsx"))].filter((d) => d.endsWith(".css") || /DunkleBuehne/.test(d));
ok(portal.join(",").includes("global-buero.css") && !portal.some((d) => /global-(start|auftrag|apple|portal[a-z-]*)\.css|dunkel\.css|DunkleBuehne/.test(d)), `Kundenportal: nur das eigene Stilblatt, keine alten (${portal.map((d) => path.basename(d)).join(", ")})`);
ok(!Array.from(fest("shared/fiaon-global-verkauf-karte.ts")).some((d) => /fiaon-global-angebot/.test(d)), "Die Karte „Ein Mandat“ bindet keinen Vertragsmotor ein");

// 7 · Die Seite ist da, bevor React zeichnet, und der Seitenkörper trägt die Hausschrift.
ok(/Promise\.all\(\[stilblattBereit\(\), seiteBereit\]\)/.test(lies("client/src/main.tsx")) && /seiteVorladen\(window\.location\.pathname\)/.test(lies("client/src/main.tsx")), "main.tsx holt die Seite vor dem ersten Zeichnen");
ok(/nachladen as lazy/.test(app) && /GlobalOderFeldPage\.vorladen = /.test(app), "App.tsx lädt Seiten über lib/nachladen.tsx, auch die Weiche der Unterseiten");
ok(["/", "/en", "/business/florida", "/preise", "/privat", "/agb", "/login", "/antrag-neu", "/business/start", "/business/lp/ein-itin", "/business/mustervertrag", "/business/leistungen", "/en/business/services", "/business/auftrag/X"].every(hausSchrift) && !["/start", "/karte-sichern", "/agent", "/app", "/mein-bereich"].some(hausSchrift), "hausSchrift: nur Seiten, die ganz in „FIAON Inter“ stehen");

console.log(`\n${gut} Prüfungen grün, ${rot.length} rot.`);
process.exit(rot.length ? 1 : 0);
