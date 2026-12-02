// Portal-Wache von Hand (E-544): je laufender Global-Akte die Widersprüche im Kundenportal. NUR LESEN — legt keine Aufgabe an.
// Aufruf gegen die Produktion nur mit Lese-Verbindung (default_transaction_read_only=on).
for (const k of ["log", "warn"] as const) { const alt = console[k].bind(console); console[k] = (...x: unknown[]) => { if (!x.map(String).join(" ").startsWith("[")) alt(...x); }; }
const { portalWacheBericht } = await import("../server/lib/fiaon-global-portal-wache");
const { sqlPool } = await import("../server/lib/db-pool");
let n = 0;
for (const b of await portalWacheBericht()) { console.log(`\n${b.firma} · ${b.ref}: ${b.befunde.length ? `${b.befunde.length} Befund(e)` : "stimmt"}`); for (const x of b.befunde) { n++; console.log(`  - ${x}`); } }
console.log(`\nGesamt: ${n} Befund(e).`);
await sqlPool.end(); process.exit(n ? 1 : 0);
