// Prüfstand der englischen Leistungsseiten (E-635): Aufbau wie deutsch, Längen, Wortregeln (britisches Englisch) — für jede Seite,
// jedes Werkzeug, das Verzeichnis und die Wörter der Bauteile. Aufruf: node_modules/.bin/tsx scripts/pruef-felder-en.ts   Rückgabe 1 bei Fehlern.
// Nie neben pruef-felder.ts oder pruef-global-leitfaden.ts starten (beide schreiben eine Textdatei für das Leitfaden-Programm).
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process"; import ts from "typescript";
import { FELD_SEITEN } from "../shared/fiaon-felder/alle"; import { FELD_SLUGS } from "../shared/fiaon-felder/pfade"; import { FELDER, WEITERE } from "../shared/fiaon-felder/register";
import { FELDER_EN, GRUPPEN_EN } from "../shared/fiaon-felder/register-en"; import { WORTE } from "../shared/fiaon-felder/worte"; import { UEBERSICHT_TEXTE } from "../shared/fiaon-felder/global";
import { globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
const W = path.resolve(import.meta.dirname, ".."); const fehler: string[] = [], hinweis: string[] = []; const F = (s: string, t: string) => fehler.push(`${s}: ${t}`);
const texte: { ort: string; t: string }[] = [];
const TECHNISCH = new Set(["art", "ton", "form", "bild", "film", "lage", "lageHandy", "slug", "url", "ziel", "t", "handlung", "verwandt", "quelle", "stufenArt"]);
const sammle = (x: unknown, ort: string): void => { if (typeof x === "string") { if (x.trim()) texte.push({ ort, t: x }); } else if (Array.isArray(x)) x.forEach((y, i) => sammle(y, `${ort}[${i}]`)); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) if (!TECHNISCH.has(k) && typeof v !== "function") sammle(v, `${ort}.${k}`); };
const aus = (datei: string, ort: string) => { const q = ts.createSourceFile(datei, fs.readFileSync(datei, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const geh = (n: ts.Node): void => { if (ts.isImportDeclaration(n) || ts.isLiteralTypeNode(n)) return; if (ts.isJsxAttribute(n) && ["className", "key", "d", "viewBox", "type", "points", "klasse", "transform"].includes(n.name.getText())) return;
    if (ts.isJsxText(n)) { const t = n.text.replace(/\s+/g, " ").trim(); if (/\p{L}{3}/u.test(t)) texte.push({ ort, t }); }
    else if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) && /\p{L}{3}/u.test(n.text) && (/\s/.test(n.text.trim()) || /^\p{Lu}/u.test(n.text))) texte.push({ ort, t: n.text.trim() }); ts.forEachChild(n, geh); }; geh(q); };
/** Der Aufbau einer Seite ohne ihre Wörter: Arten, Formen, Bilder, Anzahlen. */
// Übersetzt werden auch: Quelle einer Zahl (Name und Stand), Sprungziel-Beschriftung, Werte in Tabellen — sie zählen hier nicht zum Gerüst.
const FEST = new Set(["art", "ton", "form", "bild", "film", "lage", "lageHandy", "slug", "url", "t", "handlung", "verwandt", "betont"]);
// Amtliche Texte haben je Sprache eine eigene Adresse. EUR-Lex und Fedlex: Die Nummer des Textes muss auf beiden Seiten gleich sein, nur das
// Sprachkürzel darf abweichen (auch mit Sprungmarke, Dateiform oder Parameter). Andere Schweizer Behörden: feste Paare. Jede Seite muss zur
// Fassung in ihrer Sprache führen (geprüft unten je Seite).
const EU = "https://eur-lex.europa.eu/", FEDLEX = "https://www.fedlex.admin.ch/eli/";
const CH: Record<string, string> = {
  "https://www.kmu.admin.ch/en/llc-responsibility-share-capital-establishment": "https://www.kmu.admin.ch/de/gmbh-haftung-stammkapital-gruendung",
  "https://www.kmu.admin.ch/en/legal-form-the-limited-company": "https://www.kmu.admin.ch/de/rechtsform-aktiengesellschaft-ag",
  "https://www.kmu.admin.ch/en/legal-form-limited-liability-company": "https://www.kmu.admin.ch/de/rechtsform-gesellschaft-mit-beschraenkter-haftung-gmbh",
  "https://www.estv.admin.ch/en/vat-liability-foreign-companies": "https://www.estv.admin.ch/de/mwst-steuerpflicht-auslaendische-unternehmen",
};
const ohneSprache = (u: string) => CH[u] ?? (u.startsWith(FEDLEX) ? u.replace(/\/(de|en)(?=$|[\/?#])/, "/··") : u.startsWith(EU)
  ? u.replace(/\/(DE|EN)\//i, "/··/").replace(/\/(deu|eng)(?=$|[\/?#])/, "/···").replace(/([?&]locale=)(de|en)\b/, "$1··").replace(/:(DE|EN):/i, ":··:") : u);
/** In welcher Sprache liegt die Fassung hinter einer amtlichen Adresse? Leer, wenn die Adresse keine Sprache verrät. */
const fassung = (u: string): "de" | "en" | "" => {
  if (CH[u]) return "en"; if (Object.values(CH).includes(u)) return "de";
  if (u.startsWith(FEDLEX)) return (/\/(de|en)(?=$|[\/?#])/.exec(u)?.[1] ?? "") as "de" | "en" | "";
  if (!u.startsWith(EU)) return "";
  return /\/DE\/|\/deu(?=$|[\/?#])|[?&]locale=de\b|:DE:/i.test(u) ? "de" : /\/EN\/|\/eng(?=$|[\/?#])|[?&]locale=en\b|:EN:/i.test(u) ? "en" : "";
};
const adressen = (x: unknown): string[] => Array.isArray(x) ? x.flatMap(adressen) : x && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => k === "url" && typeof v === "string" ? [v] : adressen(v)) : [];
const geruest = (x: unknown): unknown => typeof x === "string" ? "" : Array.isArray(x) ? x.map(geruest) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, FEST.has(k) ? (k === "url" && typeof v === "string" ? ohneSprache(v) : v) : typeof v === "number" || typeof v === "boolean" ? v : geruest(v)])) : x;
const verzeichnis = [...FELDER, ...WEITERE].map((f) => f.slug);
if (JSON.stringify(verzeichnis) !== JSON.stringify([...FELD_SLUGS])) F("pfade.ts", "FELD_SLUGS weicht vom Verzeichnis (register.ts) ab");
const saetze = new Map<string, string>();
for (const s of FELD_SLUGS) {
  const de = FELD_SEITEN.de[s], en = FELD_SEITEN.en[s]; const w = path.join(W, `client/src/components/felder/werkzeuge/en/${s}.tsx`);
  if (!en) { F(s, "englische Seite fehlt"); continue; } if (!fs.existsSync(w)) F(s, "englisches Werkzeug fehlt"); else aus(w, `${s} (tool)`);
  if (!FELDER_EN[s]) F(s, "fehlt in register-en.ts"); if (en.slug !== s) F(s, `Slug in der Datei ist ${en.slug}`);
  if (JSON.stringify(geruest(de)) !== JSON.stringify(geruest(en))) { const a = de.abschnitte.map((x) => x.art).join(","), b = en.abschnitte.map((x) => x.art).join(","); F(s, a !== b ? `Abschnitte weichen ab: ${b}` : "Aufbau weicht vom deutschen ab (Form, Bild, Anzahl oder technische Werte)"); }
  for (const u of adressen(en)) if (fassung(u) === "de") F(s, `amtliche Quelle führt zur deutschen Fassung: ${u}`);
  for (const u of adressen(de)) if (fassung(u) === "en") F(s, `deutsche Seite: amtliche Quelle führt zur englischen Fassung: ${u}`);
  if (en.seo.titel.length > 60 || !/ — FIAON Global$/.test(en.seo.titel)) F(s, `Titel ${en.seo.titel.length} Zeichen oder falsches Ende`); if (en.seo.beschreibung.length < 120 || en.seo.beschreibung.length > 155) F(s, `Beschreibung ${en.seo.beschreibung.length} Zeichen (120–155)`);
  if (en.held.lead.length > 260) F(s, `Einleitung ${en.held.lead.length} Zeichen (höchstens 260)`); if (Math.max(en.held.h1.length, en.held.h1b?.length ?? 0) > 40) hinweis.push(`${s}: Hauptzeile lang (${en.held.h1} / ${en.held.h1b ?? ""})`);
  for (const a of en.abschnitte) { if (a.art === "exponat" && !/sample|invented/i.test(a.vermerk)) F(s, "Exponat ohne Vermerk „Sample … invented“"); if (a.art === "beispiel" && !/invented/i.test(a.vermerk)) F(s, "Beispiel ohne Vermerk „invented“"); }
  const vor = texte.length; sammle(en, s);
  for (const q of texte.slice(vor)) { if (q.t.split(/\s+/).length >= 7 && !q.ort.endsWith(".alt") /* dasselbe Modell, derselbe Bildtext */) { const o = saetze.get(q.t); if (o && o !== s) F(s, `derselbe Text steht schon auf ${o}: „${q.t.slice(0, 80)}“`); saetze.set(q.t, s); } if (/[äöüß]/i.test(q.t) && !/§|GmbH|Straße|Außenwirtschaft|Körperschaft|Geldwäsche|gesetz|ordnung|Zürich|für|Förder|Überbrückung|München|Düsseldorf|Köln|Österreich|Büro|Gründ|Prüf|Rück/i.test(q.t)) hinweis.push(`${s}: deutsches Wort? ${q.t.slice(0, 100)}`); if (/honorar|\bfee\b[^.]*\d|\d[^.]*\bfees?\b/i.test(q.t) && /\d/.test(q.t) && /€|EUR/.test(q.t)) hinweis.push(`${s}: Betrag neben „fee“? ${q.t.slice(0, 110)}`); }
}
sammle(FELDER_EN, "register-en"); sammle(GRUPPEN_EN, "register-en (Gruppen)"); sammle(WORTE.en, "worte.en"); sammle(UEBERSICHT_TEXTE.en, "Übersicht (en)"); sammle(FELD_SLUGS.map((s) => `We ${FELDER_EN[s]?.verb}.`).filter((x) => !/We \.$/.test(x)), "Banner-Satz (en)");
for (const q of texte) for (const g of globalWortPruefenEn(q.t)) F(q.ort, `Wortregel „${g.treffer}“ — ${g.hinweis.slice(0, 110)}  ⟶ ${q.t.slice(0, 120)}`);
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "felder-en-")), "texte.txt"); const zeilen = texte.map((q) => q.t.replace(/\s+/g, " ").trim()); fs.writeFileSync(tmp, zeilen.join("\n"));
let aus2 = ""; try { aus2 = execFileSync(path.join(W, "node_modules/.bin/tsx"), [path.join(W, "scripts/pruef-global-leitfaden.ts"), "--text", tmp, "--sprache", "en", "--flaeche", "unterseite"], { encoding: "utf8", cwd: W, maxBuffer: 5e7 }); } catch (e) { const x = e as { stdout?: string; stderr?: string }; aus2 = String(x.stdout ?? e); if (!/Texte geprüft/.test(aus2)) console.log("Leitfaden-Programm abgebrochen:", String(x.stderr ?? e).slice(-1200)); }
const gelesen = Number(/(\d+) Texte geprüft/.exec(aus2)?.[1] ?? 0);
const block = aus2.split("\n"); block.forEach((z, i) => { const m = /^\s*(SPERRE-WIR|SPERRE|ORT|EINMAL|HINWEIS)\b(.*)$/.exec(z); if (!m || /^SUMME|geprüft/.test(z)) return; const nr = Number(/(?:Zeile\s+|:)(\d+)/.exec(z)?.[1] ?? 0); const wo = nr ? texte[nr - 1]?.ort : ""; const satz = nr ? zeilen[nr - 1] : (block[i + 1] ?? "").trim(); (["SPERRE", "ORT"].includes(m[1]) ? fehler : hinweis).push(`${wo || "?"}: ${m[1]}${m[2].slice(0, 150)}  ⟶ ${satz.slice(0, 170)}`); });
console.log(`${texte.length} englische Texte gesammelt, ${gelesen} vom Leitfaden-Programm gelesen.`); if (!gelesen || gelesen < texte.length * 0.8) fehler.push(`Leitfaden-Programm hat nur ${gelesen} von ${texte.length} Texten gelesen`);
// Kacheln und „Weiterlesen“ nehmen Überschrift und Beschreibung aus koepfe.ts. Nach jeder Änderung an diesen Texten muss die Datei neu geschrieben werden.
try { execFileSync(path.join(W, "node_modules/.bin/tsx"), [path.join(W, "scripts/felder-koepfe.ts"), "--pruefen"], { encoding: "utf8", cwd: W }); } catch (e) { fehler.push(String((e as { stdout?: string }).stdout || e).trim()); }
if (hinweis.length) console.log(`\nHINWEISE (${hinweis.length})\n` + hinweis.map((x) => "· " + x).join("\n")); console.log(fehler.length ? `\nFEHLER (${fehler.length})\n` + fehler.map((x) => "✗ " + x).join("\n") : "\nBESTANDEN: keine Fehler."); process.exit(fehler.length ? 1 : 0);
