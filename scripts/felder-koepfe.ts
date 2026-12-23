// Schreibt shared/fiaon-felder/koepfe.ts neu: Kopfzeile, Überschrift und Beschreibung jeder Leistungsseite (deutsch und englisch),
// damit Kacheln und „Weiterlesen“ im Browser sie zeigen können, ohne den Text der Seite zu laden.
// Aufruf nach jeder Änderung an held.h1, held.h1b oder seo.beschreibung:  node_modules/.bin/tsx scripts/felder-koepfe.ts
// Mit --pruefen ändert es nichts und meldet nur, ob die Datei zum Stand passt (Rückgabe 1 bei Abweichung).
import fs from "node:fs"; import path from "node:path";
import { FELD_GLOBAL_DE, FELD_GLOBAL_EN } from "../shared/fiaon-felder/alle";
const ziel = path.resolve(import.meta.dirname, "../shared/fiaon-felder/koepfe.ts");
const zeilen = [...FELD_GLOBAL_DE, ...FELD_GLOBAL_EN].map((s) => `  ${JSON.stringify(s.pfad)}: ${JSON.stringify({ auge: s.auge, h1: s.h1, ...(s.h1b ? { h1b: s.h1b } : {}), beschreibung: s.seo.beschreibung })},`);
const text = `// ERZEUGT von scripts/felder-koepfe.ts — nicht von Hand ändern (scripts/pruef-felder-en.ts prüft den Stand).\n// Kopfzeile, Überschrift und Beschreibung jeder Leistungsseite, nach Adresse.\nexport const FELD_KOEPFE: Record<string, { auge: string; h1: string; h1b?: string; beschreibung: string }> = {\n${zeilen.join("\n")}\n};\n`;
if (process.argv.includes("--pruefen")) { const ist = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : ""; if (ist !== text) { console.log("koepfe.ts ist nicht auf dem Stand: node_modules/.bin/tsx scripts/felder-koepfe.ts"); process.exit(1); } console.log("koepfe.ts passt."); }
else { fs.writeFileSync(ziel, text); console.log(`${zeilen.length} Köpfe geschrieben.`); }
