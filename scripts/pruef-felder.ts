// Prüfstand der Beratungsfelder (E-633): Aufbau, Längen, Bilder, Verweise, Wortregeln — für jede Seite und jedes Werkzeug.
// Aufruf: node_modules/.bin/tsx scripts/pruef-felder.ts [slug …]   Rückgabe 1 bei Fehlern.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process"; import ts from "typescript";
import { FELDER as LEISTUNGEN, GRUPPEN, GRUPPEN_WEITERE, WEITERE } from "../shared/fiaon-felder/register"; import type { FeldSeite } from "../shared/fiaon-felder/typen"; import { globalWortPruefen } from "../shared/fiaon-global-wortregeln";
const W = path.resolve(import.meta.dirname, ".."); const B = path.join(W, "felder-vorschau/public/b"); const nur = process.argv.slice(2);
const fehler: string[] = [], hinweis: string[] = []; const F = (s: string, t: string) => fehler.push(`${s}: ${t}`);
const texte: { ort: string; t: string }[] = [];
const TECHNISCH = new Set(["art", "ton", "form", "bild", "film", "lage", "slug", "url", "ziel", "t", "handlung", "verwandt", "quelle"]);
const sammle = (x: unknown, ort: string): void => { if (typeof x === "string") { if (x.trim()) texte.push({ ort, t: x }); } else if (Array.isArray(x)) x.forEach((y, i) => sammle(y, `${ort}[${i}]`)); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) if (!TECHNISCH.has(k)) sammle(v, `${ort}.${k}`); };
const aus = (datei: string, ort: string) => { const q = ts.createSourceFile(datei, fs.readFileSync(datei, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const geh = (n: ts.Node): void => { if (ts.isImportDeclaration(n) || ts.isLiteralTypeNode(n)) return; if (ts.isJsxAttribute(n) && ["className", "key", "d", "viewBox", "type", "points", "klasse", "transform"].includes(n.name.getText())) return;
    if (ts.isJsxText(n)) { const t = n.text.replace(/\s+/g, " ").trim(); if (/\p{L}{3}/u.test(t)) texte.push({ ort, t }); }
    else if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) && /\p{L}{3}/u.test(n.text) && (/\s/.test(n.text.trim()) || /^\p{Lu}/u.test(n.text))) texte.push({ ort, t: n.text.trim() }); ts.forEachChild(n, geh); }; geh(q); };
const FELDER = [...LEISTUNGEN, ...WEITERE]; const weitere = new Set(WEITERE.map((f) => f.slug)); const slugs = new Set(FELDER.map((f) => f.slug)); const bild = (s: string, b?: string, was = "Bild") => { if (b && !fs.existsSync(path.join(B, `${b}.webp`))) F(s, `${was} fehlt: ${b}`); };
const helden: string[] = [], saetze = new Map<string, string>();
for (const f of FELDER.filter((f) => !nur.length || nur.includes(f.slug))) {
  const s = f.slug, d = path.join(W, `shared/fiaon-felder/seiten/${s}.ts`), w = path.join(W, `client/src/components/felder/werkzeuge/${s}.tsx`);
  if (!fs.existsSync(d)) { F(s, "Seite fehlt"); continue; } if (!fs.existsSync(w)) F(s, "Werkzeug fehlt"); else aus(w, `${s} (Werkzeug)`);
  const x = ((await import(d)) as { default: FeldSeite }).default; if (x.slug !== s) F(s, `Slug in der Datei ist ${x.slug}`);
  if (x.seo.titel.length > 60) F(s, `Titel ${x.seo.titel.length} Zeichen (höchstens 60)`); if (x.seo.beschreibung.length < 120 || x.seo.beschreibung.length > 155) F(s, `Beschreibung ${x.seo.beschreibung.length} Zeichen (120–155)`);
  if (/due diligence/i.test(x.seo.titel + x.seo.beschreibung + f.name)) F(s, "„Due Diligence“ in Titel oder Beschreibung");
  if (x.held.lead.length > 260) F(s, `Einleitung ${x.held.lead.length} Zeichen (höchstens 260)`); bild(s, x.held.bild); bild(s, x.schluss.bild); x.held.bilder?.forEach((b) => bild(s, b.bild)); helden.push(`${x.held.form.padEnd(9)} ${s}`);
  for (const [n, m] of [["held", x.held.film]] as const) if (m && !fs.existsSync(path.join(B, `${m}.mp4`))) F(s, `Film fehlt (${n}): ${m}`);
  if (x.verwandt.length !== 3 || new Set(x.verwandt).size !== 3 || x.verwandt.some((v) => v === s || !slugs.has(v))) F(s, `verwandt braucht drei gültige, verschiedene Seiten: ${x.verwandt}`);
  const a = x.abschnitte, arten = a.map((y) => y.art); const min = weitere.has(s) ? 7 : 9; if (a.length < min) F(s, `nur ${a.length} Abschnitte (mindestens ${min})`);
  for (const [k, n] of [["werkzeug", 1], ["exponat", 1], ["honorar", 1], ["fragen", 1]] as const) if (!(weitere.has(s) && k !== "werkzeug" && k !== "fragen") && arten.filter((y) => y === k).length !== n) F(s, `Abschnitt „${k}“ kommt ${arten.filter((y) => y === k).length}-mal vor (soll ${n})`);
  a.forEach((y, i) => { const v = a[i - 1] as { ton?: string; art: string } | undefined, t = (y as { ton?: string }).ton; if (v && t && v.ton === t) hinweis.push(`${s}: Abschnitt ${i} (${y.art}) hat denselben Ton wie der davor (${t})`); if (v && v.art === y.art) F(s, `zwei gleiche Abschnitte hintereinander: ${y.art}`);
    const z = y as { bild?: string; film?: string; punkte?: { bild?: string }[]; schritte?: { bild?: string }[] }; bild(s, z.bild); z.punkte?.forEach((p) => bild(s, p.bild)); z.schritte?.forEach((p) => bild(s, p.bild)); if (z.film && !fs.existsSync(path.join(B, `${z.film}.mp4`))) F(s, `Film fehlt: ${z.film}`);
    if (y.art === "exponat" && (y.punkte.length < 3 || !/muster|erfund/i.test(y.vermerk))) F(s, "Exponat braucht mindestens drei Blätter und den Vermerk „Muster … erfunden“"); if (y.art === "beispiel" && !/erfund/i.test(y.vermerk)) F(s, "Beispiel ohne Vermerk „erfunden“");
    if (y.art === "vergleich") y.zeilen.forEach((r) => { if (r.length !== y.kopf.length) F(s, `Vergleich: Zeile „${r[0]}“ hat ${r.length} Spalten statt ${y.kopf.length}`); }); if (y.art === "fragen" && y.fragen.length < 4) F(s, "weniger als vier Fragen");
    if (!["honorar", "exponat", "beispiel", "fakten"].includes(y.art)) { const vor = texte.length; sammle(y, ""); for (const q of texte.splice(vor)) if (/\d[\d.]*\s?€/.test(q.t)) hinweis.push(`${s}: Betrag außerhalb des Honorar-Teils (${y.art}): ${q.t.slice(0, 90)}`); } });
  const vor = texte.length; sammle(x, s); for (const q of texte.slice(vor)) if (q.t.split(/\s+/).length >= 7) { const o = saetze.get(q.t); if (o && o !== s) F(s, `derselbe Text steht schon auf ${o}: „${q.t.slice(0, 80)}“`); saetze.set(q.t, s); } sammle([f.name, f.kurz, f.zeile], `${s} (Verzeichnis)`);
}
// Gemeinsame Bauteile und Verzeichnis: nur beim vollen Lauf
if (!nur.length) { for (const k of ["Uebersicht", "Banner", "FeldSeite", "Rahmen", "Held", "Abschnitte"]) aus(path.join(W, `client/src/components/felder/${k}.tsx`), k); sammle([...GRUPPEN, ...GRUPPEN_WEITERE].map((g) => [g.name, g.satz]), "Gruppen"); sammle(LEISTUNGEN.map((f) => f.verb), "Banner-Satz"); }
// Aussagen über Erfahrung oder Menge, die FIAON nicht belegen kann (E-633, 23.12.2026)
const UNBELEGT = /\bviele[rn]? (klienten|kunden von uns|inhaber|unternehmer|betriebe|unternehmen|firmen)\b|\bdie meisten (klienten|inhaber|betriebe|unternehmen|firmen|anträge|schäden|verzögerungen)\b|erfahrungsgemäß|unsere[r]? erfahrung|häufigere fall|scheitern viele|fragen uns oft|hat sich bewährt/i;
for (const q of texte) { const u = q.t.match(UNBELEGT); if (u) F(q.ort, `Aussage ohne Beleg: „${u[0]}“`); }
for (const q of texte) { for (const g of globalWortPruefen(q.t)) F(q.ort, `Wortregel „${g.treffer}“ — ${g.hinweis.slice(0, 110)}`); if (/[–—]\s*$|!|„[^“]*$/.test(q.t) && !/FIAON Global$/.test(q.t)) hinweis.push(`${q.ort}: Zeichen prüfen: ${q.t.slice(0, 90)}`); }
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "felder-")), "texte.txt"); const zeilen = texte.map((q) => q.t.replace(/\s+/g, " ").trim()); fs.writeFileSync(tmp, zeilen.join("\n"));
let aus2 = ""; try { aus2 = execFileSync(path.join(W, "node_modules/.bin/tsx"), [path.join(W, "scripts/pruef-global-leitfaden.ts"), "--text", tmp, "--sprache", "de", "--flaeche", "unterseite"], { encoding: "utf8", cwd: W, maxBuffer: 5e7 }); } catch (e) { aus2 = String((e as { stdout?: string }).stdout ?? e); }
const gelesen = Number(/(\d+) Texte geprüft/.exec(aus2)?.[1] ?? 0);
const block = aus2.split("\n"); block.forEach((z, i) => { const m = /^\s*(SPERRE-WIR|SPERRE|ORT|EINMAL|HINWEIS)\b(.*)$/.exec(z); if (!m || /^SUMME|geprüft/.test(z) || /\[14-(84|43|22)\]/.test(z)) return; const nr = Number(/(?:Zeile\s+|:)(\d+)/.exec(z)?.[1] ?? 0); const wo = nr ? texte[nr - 1]?.ort : ""; const satz = nr ? zeilen[nr - 1] : (block[i + 1] ?? "").trim(); (["SPERRE", "ORT"].includes(m[1]) ? fehler : hinweis).push(`${wo || "?"}: ${m[1]}${m[2].slice(0, 150)}  ⟶ ${satz.slice(0, 170)}`); });
console.log(helden.sort().join("\n")); console.log(`\n${texte.length} Texte gesammelt, ${gelesen} vom Leitfaden-Programm gelesen.`); if (!gelesen || gelesen < texte.length * 0.8) fehler.push(`Leitfaden-Programm hat nur ${gelesen} von ${texte.length} Texten gelesen`);
// Stil-Namen: Beim Blättern bleiben alle Stylesheets geladen. Was Werkzeug X an erster Stelle gestaltet, darf Werkzeug Y nicht als Klasse benutzen.
{ const O = path.join(W, "client/src/components/felder/werkzeuge"); const stil: Record<string, Set<string>> = {}, nutzt: Record<string, Set<string>> = {};
  for (const d of fs.readdirSync(O)) { const n = d.replace(/\.\w+$/, ""), txt = fs.readFileSync(path.join(O, d), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    if (d.endsWith(".css")) { stil[n] = new Set(); for (const m of txt.matchAll(/([^{}]+)\{/g)) for (const s of m[1].split(",")) { const k = s.trim().match(/^(?:\.fl\s+)?\.([\w-]+)/); if (k && k[1] !== "fl") stil[n].add(k[1]); } }
    else if (d.endsWith(".tsx")) { nutzt[n] = new Set(); for (const m of txt.matchAll(/className=(?:"([^"]*)"|\{([^\n]*?)\}(?=[\s>\/]))/g)) for (const k of (m[1] ?? [...(m[2] ?? "").matchAll(/["`]([^"`]*)/g)].map((x) => x[1].replace(/\$\{[^}]*\}?/g, " ")).join(" ")).split(/\s+/)) if (/^[a-z][\w-]*$/.test(k)) nutzt[n].add(k); } }
  for (const x of Object.keys(stil)) for (const y of Object.keys(nutzt)) if (x !== y) for (const k of stil[x]) if (nutzt[y].has(k)) F(y, `Stil-Name „${k}“ gestaltet auch ${x}`); }
if (hinweis.length) console.log(`\nHINWEISE (${hinweis.length})\n` + hinweis.map((x) => "· " + x).join("\n")); console.log(fehler.length ? `\nFEHLER (${fehler.length})\n` + fehler.map((x) => "✗ " + x).join("\n") : "\nBESTANDEN: keine Fehler."); process.exit(fehler.length ? 1 : 0);
