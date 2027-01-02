// ═══════════════════════════════════════════════════════════════════════════
// DER SCHMALE AUSZUG DER SEO-TABELLE FÜR DEN BROWSER (E-700 Teil D, 01.01.2027)
//
// Ausfall:  Das Haupt-Skript, das jeder Besucher zuerst lädt, trägt die ganze SEO-Tabelle (shared/fiaon-seo-seiten.ts,
//           305 KB Quelltext, im gebauten Skript 283 KB, gepackt 82 KB) — mit jedem Absatz jeder Seite.
// Ursache:  Der Browser fragt die Tabelle nur zwei Dinge: „Welche Adresse ist die Schwester in der anderen Sprache?“
//           (Sprachumschalter, Links in der aktuellen Sprache) und „Wie heißen Titel und Beschreibung dieser Seite?“.
// Fix:      Dieses Skript schreibt genau diese zwei Antworten als kleine Dateien nach shared/fiaon-seo-browser/:
//             paare.ts   die Sprachpaare (deutsche Adresse, englische Adresse) und die Seiten ohne Schwester
//             koepfe.ts  Titel und Beschreibung je Adresse
//             wege.ts    die Reihe „Weiterlesen“ der Privat-Seiten: Ziele und kurze Namen je Adresse (01.01.2027)
//           Quelle bleibt die SEO-Tabelle. Niemand pflegt eine zweite Liste von Hand.
//
// Aufruf nach jeder Änderung an Adresse, Sprachpaar, Titel oder Beschreibung einer Seite der SEO-Tabelle:
//     node_modules/.bin/tsx scripts/seo-browser.ts
// Mit --pruefen ändert es nichts und meldet nur, ob die Dateien zum Stand passen (Rückgabe 1 bei Abweichung).
// scripts/pruef-seo-browser.ts und scripts/seo-pruefen.ts rufen genau das auf.
//
// Nur die festen Einträge der Tabelle: Die Unterseiten von FIAON Global trägt erst der Server ein
// (server/lib/fiaon-global-seo.ts) — die kennt der Browser auch heute nicht, dafür gibt es shared/fiaon-global-pfade.ts.
// Darum lädt dieses Skript mit Absicht keine Datei aus server/.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs"; import path from "node:path";
import { SEO_SEITEN, weiterNamen } from "../shared/fiaon-seo-seiten";

const ORDNER = path.resolve(import.meta.dirname, "../shared/fiaon-seo-browser");
/** Dieselbe Normalisierung wie seoSeite() in der Tabelle: ohne Abfrage, ohne Schrägstrich am Ende, klein. */
const norm = (pfad: string) => (pfad.split("?")[0].replace(/\/+$/, "") || "/").toLowerCase();

// Die Form „Paar“ trägt nur, solange die Tabelle diese Regeln hält. Bricht eine, sagt das Skript es laut, statt still
// eine Tabelle zu schreiben, die im Browser etwas anderes antwortet als die SEO-Tabelle auf dem Server.
const bruch: string[] = [];
const paare: [string, string][] = [];
const einzeln: string[] = [];
const koepfe: [string, [string, string]][] = [];
for (const [adresse, s] of Object.entries(SEO_SEITEN)) {
  if (adresse !== s.pfad) bruch.push(`${adresse}: Schlüssel und pfad (${s.pfad}) sind verschieden`);
  if (adresse !== norm(adresse)) bruch.push(`${adresse}: Adresse ist nicht klein geschrieben oder endet mit Schrägstrich`);
  koepfe.push([adresse, [s.titel, s.beschreibung]]);
  const sprache = s.sprache ?? "de";
  if (!s.schwester) {
    if (sprache === "en") bruch.push(`${adresse}: englische Seite ohne deutsche Schwester`);
    else einzeln.push(adresse);
    continue;
  }
  const t = SEO_SEITEN[s.schwester];
  if (!t) bruch.push(`${adresse}: Schwester ${s.schwester} steht nicht in der Tabelle`);
  else if (t.schwester !== adresse) bruch.push(`${adresse}: Schwester ${s.schwester} zeigt nicht zurück`);
  else if ((t.sprache ?? "de") === sprache) bruch.push(`${adresse}: Schwester ${s.schwester} hat dieselbe Sprache`);
  if (sprache === "de") paare.push([adresse, s.schwester]);
}
if (bruch.length) {
  console.log(`Die SEO-Tabelle passt nicht mehr zur Form der Paartabelle (${bruch.length}):\n  ${bruch.slice(0, 20).join("\n  ")}`);
  console.log("Dann muss shared/fiaon-seo-browser/schwester.ts mit angepasst werden — nicht nur diese Liste.");
  process.exit(2);
}

const KOPF = "// ERZEUGT von scripts/seo-browser.ts — nicht von Hand ändern (scripts/pruef-seo-browser.ts prüft den Stand).\n";
const dateien: Record<string, string> = {
  "paare.ts": `${KOPF}// Die Sprachpaare der SEO-Tabelle (shared/fiaon-seo-seiten.ts): [deutsche Adresse, englische Adresse]. Darunter die Seiten ohne Schwester.\n`
    + `export const SEO_PAARE: [string, string][] = [\n${paare.map((p) => `  ${JSON.stringify(p)},`).join("\n")}\n];\n`
    + `export const SEO_OHNE_SCHWESTER: string[] = [\n${einzeln.map((p) => `  ${JSON.stringify(p)},`).join("\n")}\n];\n`,
  "koepfe.ts": `${KOPF}// Titel und Beschreibung jeder Seite der SEO-Tabelle (shared/fiaon-seo-seiten.ts), nach Adresse: [Titel, Beschreibung].\n`
    + `export const SEO_KOEPFE: Record<string, [string, string]> = {\n${koepfe.map(([a, k]) => `  ${JSON.stringify(a)}: ${JSON.stringify(k)},`).join("\n")}\n};\n`,
};

// „Weiterlesen“: Namen einmal, je Seite nur die Ziele. Rechtstexte tragen die Reihe nicht, unter zwei Zielen erscheint sie nicht.
const wegNamen = new Map<string, string>();
const wege: [string, string][] = [];
for (const [adresse, s] of Object.entries(SEO_SEITEN)) {
  if (s.art === "recht") continue;
  const ziele = weiterNamen(adresse).filter((z) => z.pfad !== adresse);
  if (ziele.length < 2) continue;
  for (const z of ziele) wegNamen.set(z.pfad, z.name);
  wege.push([adresse, ziele.map((z) => z.pfad).join(" ")]);
}
dateien["wege.ts"] = `${KOPF}// Die Reihe „Weiterlesen“ am Ende der Privat-Seiten (client/src/components/site/privat/Weiterlesen.tsx): Ziele je Seite, darunter die Namen.\n`
  + `export const SEO_WEGE: Record<string, string> = {\n${wege.map(([a, z]) => `  ${JSON.stringify(a)}: ${JSON.stringify(z)},`).join("\n")}\n};\n`
  + `export const SEO_WEG_NAMEN: Record<string, string> = {\n${Array.from(wegNamen).map(([p, n]) => `  ${JSON.stringify(p)}: ${JSON.stringify(n)},`).join("\n")}\n};\n`;

const pruefen = process.argv.includes("--pruefen");
const alt: string[] = [];
for (const [name, text] of Object.entries(dateien)) {
  const ziel = path.join(ORDNER, name);
  if (pruefen) { if ((fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : "") !== text) alt.push(name); }
  else { fs.mkdirSync(ORDNER, { recursive: true }); fs.writeFileSync(ziel, text); }
}
if (pruefen && alt.length) {
  console.log(`shared/fiaon-seo-browser/${alt.join(" und ")} ${alt.length > 1 ? "sind" : "ist"} nicht auf dem Stand: node_modules/.bin/tsx scripts/seo-browser.ts`);
  process.exit(1);
}
console.log(pruefen
  ? `shared/fiaon-seo-browser passt (${paare.length} Paare, ${einzeln.length} Seiten ohne Schwester, ${koepfe.length} Köpfe, ${wege.length} Reihen „Weiterlesen“).`
  : `${paare.length} Paare, ${einzeln.length} Seiten ohne Schwester und ${koepfe.length} Köpfe, dazu ${wege.length} Reihen „Weiterlesen“ geschrieben.`);
