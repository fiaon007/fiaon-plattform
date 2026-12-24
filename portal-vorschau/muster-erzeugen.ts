// Nur lokal (E-645): schreibt die Portal-Antwort einer Beispiel-Akte als JSON — Vorlage für die Portal-Vorschau (muster.json). Nie gegen Produktion.
// Beispiel-Akten legt scripts/pruef-portal-neuigkeiten-lokal.ts in einer Kopie der lokalen Prüf-Datenbank an (Aufruf dort im Kopf).
//   env -i PATH="$PATH" HOME="$HOME" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null SESSION_SECRET=nur-lokal \
//     DATABASE_URL=postgresql://fiaon@127.0.0.1:54329/fiaon_pruefstand_e456_x node_modules/.bin/tsx portal-vorschau/muster-erzeugen.ts <REF> portal-vorschau/muster.json
import fs from "node:fs";
const url = new URL(String(process.env.DATABASE_URL ?? "http://x"));
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !/^\/fiaon_pruefstand_e456/.test(url.pathname)) { console.error("ABBRUCH: nur lokale Prüf-Datenbank."); process.exit(2); }
globalThis.fetch = (async () => { throw new Error("kein Netz"); }) as typeof fetch;
const [ref, aus] = process.argv.slice(2);
const L: any = await import("../server/lib/fiaon-global-bereich"); const M: any = await import("../server/lib/fiaon-global-mandat"); const N: any = await import("../server/lib/fiaon-global-neuigkeiten");
const A: any = await import("../server/lib/fiaon-global-auftrag");
const erzeuge = L.globalTokenErzeugen ?? A.globalTokenErzeugen ?? M.globalTokenErzeugen; const token = erzeuge ? erzeuge(ref, 365 * 864e5) : "0.x";
const a = await L.globalBereichKundenSicht(ref, token); if (!a) { console.error("keine Akte", ref); process.exit(1); }
Object.assign(a, await M.globalMandatKundenZusatz(ref, token, "de", true, { kontoId: null }));
a.neuigkeiten = await N.globalNeuigkeitenKunde(ref, "de").catch(() => null);
fs.writeFileSync(aus, JSON.stringify({ ref, token, auftrag: a }, null, 1)); console.log("geschrieben", aus, Object.keys(a).length, "Felder");
const { sqlPool } = await import("../server/lib/db-pool"); await sqlPool.end?.({ timeout: 2 }).catch?.(() => {}); process.exit(0);
