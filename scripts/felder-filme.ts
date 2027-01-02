// Schreibt auf, welche Kamerafahrten der Leistungsseiten fertig in client/public/felder liegen (E-699, 02.01.2027).
// Aufruf nach jeder neuen Auflage: node_modules/.bin/tsx scripts/felder-filme.ts   Prüfen ohne Schreiben: … --pruefen
import fs from "node:fs"; import path from "node:path";
const W = path.resolve(import.meta.dirname, ".."), O = path.join(W, "client/public/felder"), Z = path.join(W, "shared/fiaon-felder/filme.ts");
const alle = fs.readdirSync(O).filter((d) => d.endsWith(".mp4")).map((d) => d.slice(0, -4)).sort(); const hoch = alle.filter((n) => n.endsWith("-h")).map((n) => n.slice(0, -2)), quer = alle.filter((n) => !n.endsWith("-h"));
const liste = (l: string[]) => `[${l.map((n) => JSON.stringify(n)).join(", ")}]`;
const neu = `// VON SELBST GESCHRIEBEN: scripts/felder-filme.ts. Welche Kamerafahrten fertig sind (client/public/felder/<name>.mp4 quer, <name>-h.mp4 hoch).
// Steht ein Motiv nicht hier, zeigt die Seite das ruhende Bild und fragt den Film gar nicht erst ab.
export const FILME_QUER: readonly string[] = ${liste(quer)};
export const FILME_HOCH: readonly string[] = ${liste(hoch)};
`;
const alt = fs.existsSync(Z) ? fs.readFileSync(Z, "utf8") : ""; if (process.argv.includes("--pruefen")) { console.log(alt === neu ? "Filmliste stimmt." : "Filmliste ist veraltet: scripts/felder-filme.ts laufen lassen."); process.exit(alt === neu ? 0 : 1); }
fs.writeFileSync(Z, neu); console.log(`${quer.length} quer, ${hoch.length} hoch`);
