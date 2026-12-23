// E-629 (23.12.2026): Prüft die zusätzlichen Abschnitte (e629/ausbau.ts) schon vor dem Einhängen: Wortregeln, gleiche Bauart
// in beiden Sprachen, gleiche Zahlen, keine doppelten Anker. Lauf: npx tsx scripts/pruef-ausbau-e629.ts
import * as de from "../shared/fiaon-global-seiten/e629/ausbau";
import * as en from "../shared/fiaon-global-seiten/en/e629/ausbau";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { wandPruefen } from "../shared/fiaon-wortverbote";

let gut = 0; const fehler: string[] = [];
const ok = (b: boolean, t: string) => { if (b) gut++; else fehler.push(t); };
const texte = (x: unknown): string[] => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(texte) : x && typeof x === "object" ? Object.values(x).flatMap(texte) : []);
const ziffern = (t: string) => (t.match(/\d+/g) ?? []).sort().join(" ");
const namen = Object.keys(de).filter((k) => Array.isArray((de as any)[k]));
for (const n of namen) {
  const a = (de as any)[n] as any[]; const b = (en as any)[`${n}_EN`] as any[];
  ok(Array.isArray(b) && a.length === b.length, `${n}: Anzahl DE/EN`);
  a.forEach((x, i) => {
    const y = b?.[i]; if (!y) return;
    if (x.typ) { ok(x.typ === y.typ && x.id === y.id, `${n}[${i}]: Typ/Anker DE ${x.typ}#${x.id} ≠ EN ${y.typ}#${y.id}`); ok(/^[a-z0-9-]+$/.test(x.id), `Anker ${x.id}`); }
    ok(JSON.stringify(x, (k, v) => (typeof v === "string" ? "" : v)) === JSON.stringify(y, (k, v) => (typeof v === "string" ? "" : v)), `${n}[${i}]: Aufbau DE/EN verschieden`);
    const td = texte({ ...x, id: "", typ: "", welche: "" }); const te = texte({ ...y, id: "", typ: "", welche: "" });
    ok(ziffern(td.join(" ").replace(/[.,](?=\d)/g, "")) === ziffern(te.join(" ").replace(/[.,](?=\d)/g, "")), `${n}[${i}]: Zahlen DE/EN: ${ziffern(td.join(" ").replace(/[.,](?=\d)/g, ""))} | ${ziffern(te.join(" ").replace(/[.,](?=\d)/g, ""))}`);
    for (const t of td) { const f = globalWortPruefen(t); ok(!f || (Array.isArray(f) && !f.length), `${n}[${i}] DE „${t.slice(0, 70)}“: ${JSON.stringify(f)}`); const w = wandPruefen(t, ["aufgabe_an_betreuer"] as any); ok(!w || (Array.isArray(w) && !w.length) || (w as any).ok === true, `${n}[${i}] Wand „${t.slice(0, 70)}“: ${JSON.stringify(w).slice(0, 200)}`); }
    for (const t of te) { const f = globalWortPruefenEn(t); ok(!f || (Array.isArray(f) && !f.length), `${n}[${i}] EN “${t.slice(0, 70)}”: ${JSON.stringify(f)}`); }
  });
}
console.log(`${gut} Prüfungen gut, ${fehler.length} Fehler`); fehler.forEach((f) => console.log("  ✗", f)); process.exit(fehler.length ? 1 : 0);
