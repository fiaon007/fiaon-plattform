/** E-665 — Link zur Vorführung erzeugen (14 Tage gültig, braucht SESSION_SECRET): node_modules/.bin/tsx scripts/vorfuehrung-link.ts [Tage] */
import { vorfuehrungSchluessel } from "../server/lib/fiaon-pruef-vorfuehrung";
console.log(`/business/vorfuehrung/${vorfuehrungSchluessel(Number(process.argv[2]) || 14)}`);
process.exit(0);
