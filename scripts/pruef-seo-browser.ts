// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DER SCHMALE AUSZUG DER SEO-TABELLE FÜR DEN BROWSER (E-700 Teil D, 01.01.2027)
//
// Der Browser fragt die Schwesterseite (Sprachumschalter, Links in der aktuellen Sprache) nicht mehr bei der ganzen
// SEO-Tabelle nach, sondern bei einer kleinen, erzeugten Paartabelle (shared/fiaon-seo-browser). Dieser Prüfstand hält fest:
//   1. Die erzeugten Dateien passen zur SEO-Tabelle (sonst: node_modules/.bin/tsx scripts/seo-browser.ts).
//   2. Die schmale Fassung antwortet auf JEDE Adresse genauso wie die große — für alle Adressen der Tabelle, alle Paare von
//      FIAON Global, jede Adresse, die irgendwo im Client als Zeichenkette steht, und eine Reihe schiefer Eingaben;
//      jeweils auch mit Schrägstrich am Ende, groß geschrieben und mit Abfrage, in beiden Zielsprachen.
//   3. inSprache() aus client/src/i18n/sprache.ts (das, was Kopf und Fuß wirklich aufrufen) liefert dasselbe wie vorher.
//   4. Die Wand: Die schmale Fassung lädt die große Tabelle nicht. Keine NEUE Datei im Client lädt die große Tabelle
//      (der Bestand ist geduldet und steht unten mit Namen). Der Server nimmt nicht die schmale Fassung.
//
// Ohne Datenbank, ohne Server, ohne Bau. Aufruf: node_modules/.bin/tsx scripts/pruef-seo-browser.ts   Rückgabe 1 bei Rot.
// Lädt mit Absicht nichts aus server/: Dort trägt fiaon-global-seo.ts die Seiten von FIAON Global in die Tabelle ein,
// und geprüft wird hier die Tabelle, wie der BROWSER sie kennt.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import ts from "typescript";
import { SEO_SEITEN, schwesterPfad as schwesterGross, seoSeite } from "../shared/fiaon-seo-seiten";
import { schwesterPfad as schwesterSchmal, seoSprachpaar } from "../shared/fiaon-seo-browser/schwester";
import { seoKopf } from "../shared/fiaon-seo-browser/kopf";
import { SEO_PAARE, SEO_OHNE_SCHWESTER } from "../shared/fiaon-seo-browser/paare";
import { SEO_KOEPFE } from "../shared/fiaon-seo-browser/koepfe";
import { GLOBAL_EN_PFADE } from "../shared/fiaon-global-pfade";

const W = path.resolve(import.meta.dirname, "..");
let gut = 0; const rot: string[] = [];
function ok(bed: boolean, text: string, fund = ""): void { if (bed) { gut++; return; } rot.push(text); if (rot.length <= 40) console.log(`  ROT   ${text}${fund ? `  →  ${fund}` : ""}`); }
const abschnitt = (t: string) => console.log(`\n── ${t}`);
const lies = (p: string) => fs.readFileSync(path.join(W, p), "utf8");

// ── 1. Stand der erzeugten Dateien ───────────────────────────────────────────
abschnitt("1 · Die erzeugten Dateien passen zur SEO-Tabelle");
{
  let meldung = "";
  try { execFileSync(path.join(W, "node_modules/.bin/tsx"), [path.join(W, "scripts/seo-browser.ts"), "--pruefen"], { encoding: "utf8", cwd: W }); }
  catch (e) { meldung = String((e as { stdout?: string }).stdout || e).trim(); }
  ok(!meldung, "shared/fiaon-seo-browser ist nicht auf dem Stand der SEO-Tabelle", meldung);
  const tabelle = Object.keys(SEO_SEITEN);
  ok(tabelle.length >= 150, `Die SEO-Tabelle ist auffällig klein (${tabelle.length} Seiten) — falsche Datei geladen?`);
  ok(!tabelle.some((p) => /^\/(en\/)?business\/wissen\//.test(p)), "Die SEO-Tabelle trägt hier Seiten von FIAON Global — dieser Prüfstand darf nichts aus server/ laden");
  const inPaaren = new Set<string>(); let doppelt = 0;
  for (const [de, en] of SEO_PAARE) for (const p of [de, en]) { if (inPaaren.has(p)) doppelt++; inPaaren.add(p); }
  for (const p of SEO_OHNE_SCHWESTER) { if (inPaaren.has(p)) doppelt++; inPaaren.add(p); }
  ok(doppelt === 0, `${doppelt} Adressen stehen in der Paartabelle zweimal`);
  ok(inPaaren.size === tabelle.length && tabelle.every((p) => inPaaren.has(p)), `Paartabelle (${inPaaren.size}) und SEO-Tabelle (${tabelle.length}) nennen nicht dieselben Adressen`);
  const koepfe = Object.keys(SEO_KOEPFE);
  ok(koepfe.length === tabelle.length && tabelle.every((p) => Array.isArray(SEO_KOEPFE[p])), `Köpfe (${koepfe.length}) und SEO-Tabelle (${tabelle.length}) nennen nicht dieselben Adressen`);
  console.log(`   ${tabelle.length} Seiten · ${SEO_PAARE.length} Paare · ${SEO_OHNE_SCHWESTER.length} ohne Schwester · ${koepfe.length} Köpfe`);
}

// ── 2. Gleiche Antwort auf jede Adresse ──────────────────────────────────────
abschnitt("2 · Die schmale Fassung antwortet wie die große");
const clientDateien: string[] = [];
(function sammeln(ordner: string): void {
  for (const e of fs.readdirSync(path.join(W, ordner), { withFileTypes: true })) {
    const p = `${ordner}/${e.name}`;
    if (e.isDirectory()) sammeln(p); else if (/\.tsx?$/.test(e.name) && !e.name.endsWith(".d.ts")) clientDateien.push(p);
  }
})("client/src");
const adressen = new Set<string>();
// a) die Tabelle selbst, b) die Paare von FIAON Global, c) jede Adresse, die im Client als Zeichenkette steht
for (const p of Object.keys(SEO_SEITEN)) adressen.add(p);
for (const [de, en] of Object.entries(GLOBAL_EN_PFADE)) { adressen.add(de); adressen.add(en); }
const ausTabelle = adressen.size;
for (const d of clientDateien) for (const m of lies(d).matchAll(/(["'`])(\/[^"'`\s<>{}$\\]{0,160})\1/g)) adressen.add(m[2]);
const ausClient = adressen.size - ausTabelle;
// d) schiefe Eingaben: leer, ohne Schrägstrich, fremde Adressen, Anker, persönliche Links, Groß- und Kleinschreibung
for (const p of ["", "/", "//", "/EN", "/en/", "preise", "/Preise/", "/preise?x=1", "/preise#faq", "/preise/?a=b#c", "/en/pricing/", "/EN/PRICING",
  "/gibt-es-nicht", "/en/gibt-es-nicht", "/business/gibt-es-nicht", "/en/business/gibt-es-nicht", "/business/auftrag/FG-2026-0001",
  "/en/business/auftrag/FG-2026-0001?t=abc", "/Business/Auftrag/FG-2026-0001", "https://fiaon.com/preise", "https://example.com/", "mailto:info@example.com",
  "tel:+490000000", "#faq", "?x=1", "/impressum", "/Impressum", "/IMPRESSUM/", "/agb/", "/start", "/start?quelle=x", "/ratgeber/", "/ratgeber/ein-beitrag"]) adressen.add(p);
const basis = Array.from(adressen);
for (const p of basis) { adressen.add(`${p}/`); adressen.add(p.toUpperCase()); adressen.add(`${p}?x=1`); }
let abweichungSchwester = 0, abweichungKopf = 0, mitAntwort = 0, mitKopf = 0;
const zeige = (x: unknown) => (x === null ? "null" : x === undefined ? "undefined" : JSON.stringify(x));
for (const p of Array.from(adressen)) {
  for (const ziel of ["de", "en"] as const) {
    const a = schwesterGross(p, ziel), b = schwesterSchmal(p, ziel);
    if (a !== null) mitAntwort++;
    if (a !== b) { abweichungSchwester++; if (abweichungSchwester <= 12) console.log(`  ROT   schwesterPfad(${JSON.stringify(p)}, "${ziel}"): große Tabelle ${zeige(a)}, schmale Fassung ${zeige(b)}`); }
  }
  const g = seoSeite(p), k = seoKopf(p);
  if (g) mitKopf++;
  const gleich = g ? !!k && k.pfad === g.pfad && k.titel === g.titel && k.beschreibung === g.beschreibung && k.sprache === (g.sprache ?? "de") && k.schwester === g.schwester : k === null;
  if (!gleich) { abweichungKopf++; if (abweichungKopf <= 12) console.log(`  ROT   seoKopf(${JSON.stringify(p)}) weicht von seoSeite ab: ${zeige(k)}`); }
}
ok(abweichungSchwester === 0, `schwesterPfad: ${abweichungSchwester} abweichende Antworten`);
ok(abweichungKopf === 0, `seoKopf: ${abweichungKopf} abweichende Antworten`);
// Ein Abschnitt, der nichts verglichen hat, ist nicht bestanden.
ok(ausClient >= 300, `Nur ${ausClient} Adressen aus dem Client gelesen — das Suchmuster findet nichts mehr`);
ok(mitAntwort >= 2000 && mitKopf >= 500, `Zu wenige echte Treffer (${mitAntwort} Schwester-Antworten, ${mitKopf} Köpfe) — der Vergleich wäre leer`);
// Der ungünstigste Fall ausdrücklich: je ein Paar in beide Richtungen, eine Seite ohne Schwester, Groß-/Kleinschreibung.
{
  const [de, en] = SEO_PAARE[SEO_PAARE.length - 1];
  ok(schwesterSchmal(de, "en") === en && schwesterSchmal(en, "de") === de && schwesterSchmal(de, "de") === de && schwesterSchmal(en, "en") === en, `Letztes Paar ${de} ↔ ${en} antwortet nicht in beide Richtungen`);
  ok(schwesterSchmal(`${de.toUpperCase()}/?x=1`, "en") === en, `${de}: groß geschrieben, mit Schrägstrich und Abfrage findet die Schwester nicht`);
  const allein = SEO_OHNE_SCHWESTER.find((p) => p !== p.toUpperCase()) ?? "";
  ok(!!allein && schwesterSchmal(allein.toUpperCase(), "de") === allein && seoSprachpaar(allein)?.schwester === undefined, `Seite ohne Schwester (${allein}) antwortet falsch`);
}
console.log(`   ${adressen.size} Adressen × 2 Sprachen verglichen (${ausTabelle} aus den Tabellen, ${ausClient} aus dem Client, dazu Varianten) · ${mitAntwort} mit Antwort · ${mitKopf} mit Kopf`);

// ── 3. Das, was Kopf und Fuß wirklich aufrufen ───────────────────────────────
abschnitt("3 · inSprache() im Client liefert dasselbe wie vorher");
{
  let inSprache: ((pfad: string, sprache: "de" | "en") => string) | null = null;
  try { inSprache = (await import("../client/src/i18n/sprache")).inSprache; } catch (e) { ok(false, "client/src/i18n/sprache.ts lässt sich nicht laden", String((e as Error).message).slice(0, 200)); }
  if (inSprache) {
    let ab = 0;
    for (const p of Array.from(adressen)) {
      if (inSprache(p, "de") !== p) ab++;
      if (inSprache(p, "en") !== (schwesterGross(p, "en") ?? p)) { ab++; if (ab <= 8) console.log(`  ROT   inSprache(${JSON.stringify(p)}, "en") = ${zeige(inSprache(p, "en"))}, vorher ${zeige(schwesterGross(p, "en") ?? p)}`); }
    }
    ok(ab === 0, `inSprache: ${ab} abweichende Antworten`);
  }
}

// ── 4. Die Wand ──────────────────────────────────────────────────────────────
abschnitt("4 · Die Wand: wer lädt die große Tabelle?");
const ENDEN = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
const finde = (p: string): string | null => { for (const e of ENDEN) { const f = p + e; if (fs.existsSync(path.join(W, f)) && fs.statSync(path.join(W, f)).isFile()) return f; } return null; };
const ziel = (von: string, s: string): string | null => s.startsWith("@/") ? finde(`client/src/${s.slice(2)}`) : s.startsWith("@shared/") ? finde(`shared/${s.slice(8)}`)
  : s.startsWith(".") ? finde(path.posix.normalize(path.posix.join(path.posix.dirname(von), s))) : null;
/** Feste Importe einer Datei, die beim Bau übrig bleiben: kein „import type“, kein nachgeladenes import(). */
const festeImporte = (datei: string): string[] => {
  if (!/\.tsx?$/.test(datei)) return [];
  const q = ts.createSourceFile(datei, lies(datei), ts.ScriptTarget.Latest, false, datei.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const aus: string[] = [];
  for (const n of q.statements) {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const c = n.importClause;
      const nurTypen = !!c && (c.isTypeOnly || (!c.name && !!c.namedBindings && ts.isNamedImports(c.namedBindings) && c.namedBindings.elements.length > 0 && c.namedBindings.elements.every((x) => x.isTypeOnly)));
      if (!nurTypen) aus.push(n.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier) && !n.isTypeOnly) aus.push(n.moduleSpecifier.text);
  }
  return aus;
};
const GROSS = new Set(["shared/fiaon-seo-seiten.ts", "shared/fiaon-seo-fragen.ts"]);
/** Alle Dateien, die ab `start` über feste Importe erreicht werden — dazu, wer eine der großen Dateien unmittelbar lädt. */
const erreicht = (start: string[]): { dateien: Set<string>; lader: string[] } => {
  const gesehen = new Set<string>(), lader = new Set<string>(), schlange = [...start];
  while (schlange.length) {
    const f = schlange.pop() as string; if (gesehen.has(f)) continue; gesehen.add(f);
    if (GROSS.has(f)) continue;
    for (const s of festeImporte(f)) { const z = ziel(f, s); if (!z) continue; if (GROSS.has(z)) lader.add(f); schlange.push(z); }
  }
  return { dateien: gesehen, lader: Array.from(lader).sort() };
};
{
  // a) Die schmale Fassung lädt die große Tabelle nicht — auch nicht über eine dritte Datei.
  const schmal = erreicht(["shared/fiaon-seo-browser/schwester.ts", "shared/fiaon-seo-browser/kopf.ts"]);
  ok(schmal.lader.length === 0 && !Array.from(schmal.dateien).some((f) => GROSS.has(f)), "shared/fiaon-seo-browser lädt die große SEO-Tabelle", schmal.lader.join(", "));
  ok(schmal.dateien.size >= 5, `Die Importe der schmalen Fassung wurden nicht gelesen (${schmal.dateien.size} Dateien)`);
  // b) sprache.ts lädt die große Tabelle nicht mehr.
  ok(!festeImporte("client/src/i18n/sprache.ts").some((s) => /fiaon-seo-(seiten|fragen)$/.test(s)), "client/src/i18n/sprache.ts lädt wieder die große SEO-Tabelle");
  ok(festeImporte("client/src/i18n/sprache.ts").includes("@shared/fiaon-seo-browser/schwester"), "client/src/i18n/sprache.ts nimmt die Schwesterseite nicht aus shared/fiaon-seo-browser/schwester");
  // c) Bestand geduldet, Neues rot: Diese Dateien im Client luden die große Tabelle am 01.01.2027. Wer eine umstellt
  //    (schwesterPfad → @shared/fiaon-seo-browser/schwester, seoSeite → seoKopf aus @shared/fiaon-seo-browser/kopf), streicht sie hier.
  const GEDULDET = new Set([
    "client/src/components/site/privat/PrivatKopf.tsx",         // seit E-699 (01.01.2027) der Kopf der Privat-Seiten, vorher GlassNav.tsx · im Haupt-Skript
    "client/src/components/site/GlobalFuss.tsx",                // schwesterPfad · im Haupt-Skript
    "client/src/components/site/privat/Weiterlesen.tsx",        // weiterNamen (Reihe „Weiterlesen“ der Privat-Seiten, E-700 Nachtrag 01.01.2027) · im Haupt-Skript
    "client/src/components/site/DunkleBuehne.tsx",              // seoSeite: titel, beschreibung, sprache · im Haupt-Skript
    "client/src/components/site/SeoDaten.tsx",                  // seoSeite: titel, beschreibung
    "client/src/pages/bonitaet-antrag.tsx",                     // seoSeite: titel
    "client/src/pages/site/bonitaetsauskunft/bausteine.tsx",    // seoSeite: titel, beschreibung
    "client/src/pages/site/global-lp.tsx",                      // seoSeite: titel, beschreibung, h1 (h1 steht nicht im schmalen Kopf)
    "client/src/pages/site/werkzeuge-hub.tsx",                  // SEO_WERKZEUGE (steht nicht in der schmalen Fassung)
  ]);
  const lader = clientDateien.filter((d) => festeImporte(d).some((s) => /(^|\/)fiaon-seo-(seiten|fragen)$/.test(s)));
  const neu = lader.filter((d) => !GEDULDET.has(d));
  ok(neu.length === 0, `${neu.length} neue Datei(en) im Client laden die große SEO-Tabelle — Schwesterseite: @shared/fiaon-seo-browser/schwester, Titel und Beschreibung: @shared/fiaon-seo-browser/kopf`, neu.join(", "));
  ok(clientDateien.length >= 500, `Nur ${clientDateien.length} Client-Dateien gelesen — der Ordner stimmt nicht`);
  const erledigt = Array.from(GEDULDET).filter((d) => !lader.includes(d));
  if (erledigt.length) console.log(`   Hinweis: umgestellt und aus der Liste GEDULDET zu streichen: ${erledigt.join(", ")}`);
  console.log(`   ${lader.length} Dateien im Client laden die große Tabelle noch (geduldeter Bestand).`);
  // d) Das Haupt-Skript: Was ab main.tsx über feste Importe erreicht wird, lädt jeder Besucher zuerst.
  const haupt = erreicht(["client/src/main.tsx"]);
  ok(haupt.dateien.size >= 80, `Ab client/src/main.tsx nur ${haupt.dateien.size} Dateien erreicht — die Import-Kette wird nicht mehr gelesen`);
  ok(haupt.dateien.has("client/src/i18n/sprache.ts") && haupt.dateien.has("shared/fiaon-seo-browser/paare.ts"), "Die Paartabelle wird ab main.tsx nicht erreicht — die Import-Kette wird nicht richtig gelesen");
  const hauptNeu = haupt.lader.filter((d) => !GEDULDET.has(d));
  ok(hauptNeu.length === 0, "Eine neue Datei zieht die große SEO-Tabelle ins Haupt-Skript", hauptNeu.join(", "));
  console.log(haupt.lader.length
    ? `   Das Haupt-Skript trägt die große Tabelle noch, über: ${haupt.lader.join(", ")}`
    : "   Das Haupt-Skript ist frei von der großen SEO-Tabelle.");
  // e) Der Server nimmt die große Tabelle (nur dort stehen die Seiten, die er selbst einträgt).
  const serverDateien: string[] = [];
  (function sammeln(ordner: string): void {
    for (const e of fs.readdirSync(path.join(W, ordner), { withFileTypes: true })) {
      const p = `${ordner}/${e.name}`;
      if (e.isDirectory()) sammeln(p); else if (/\.ts$/.test(e.name)) serverDateien.push(p);
    }
  })("server");
  const serverSchmal = serverDateien.filter((d) => /fiaon-seo-browser\//.test(lies(d).replace(/^\s*\/\/.*$/gm, "")));
  ok(serverSchmal.length === 0, "Der Server lädt die schmale Fassung — dort gilt die große SEO-Tabelle (shared/fiaon-seo-seiten.ts)", serverSchmal.join(", "));
  ok(serverDateien.length >= 100, `Nur ${serverDateien.length} Server-Dateien gelesen — der Ordner stimmt nicht`);
}

console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gut} geprüft, ${rot.length} rot`);
if (rot.length) process.exitCode = 1;
