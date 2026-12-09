// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-567: KEIN RAUM VERLIERT BEIM UMZUG EINE FUNKTION
//
// Justin, 09.12.2026: „JEDE Seite … jeder Knopf, jedes Eingabefeld einfach alles … 100 % funktionieren“.
// Vergleicht jede Seite, die ins neue Office umgezogen ist (sie ruft useNeueSeite auf), mit ihrem Stand VOR dem Umzug
// (Git-Stand E567_BASIS, Vorgabe: der Commit der Grundlage). Rot, wenn im neuen Stand fehlt:
//   · ein Server-Aufruf (Pfad aus api(`…`) / fetch("…")),
//   · ein Link-Ziel (href/navigate/setLocation auf /agent… oder /api…),
//   · ein Handler-Name aus onClick/onChange/onSubmit/onKeyDown,
//   · Eingabefelder (Anzahl input/select/textarea darf nicht sinken).
// Dazu die Regeln für Rückmeldungen: kein alert()/confirm() in umgezogenen Seiten.
// NUR LESEND (git show), ohne Datenbank, ohne Server.
//   npx tsx scripts/pruef-e567-raeume.ts            (alle umgezogenen Seiten)
//   E567_BASIS=<commit> npx tsx scripts/pruef-e567-raeume.ts
// ═══════════════════════════════════════════════════════════════════════════
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const BASIS = process.env.E567_BASIS || "d0649214";
const WURZEL = process.cwd();
let gut = 0, rot = 0;
const ok = (b: boolean, text: string, mehr?: unknown) => {
  if (b) { gut++; console.log(`  ok    ${text}`); }
  else { rot++; console.log(`  ROT   ${text}${mehr !== undefined ? ` — ${typeof mehr === "string" ? mehr : JSON.stringify(mehr)}` : ""}`); }
};

function dateien(ordner: string): string[] {
  const out: string[] = [];
  for (const n of readdirSync(ordner)) {
    const p = join(ordner, n);
    if (statSync(p).isDirectory()) out.push(...dateien(p));
    else if (/\.tsx$/.test(n)) out.push(p);
  }
  return out;
}
const alt = (pfad: string): string | null => {
  try { return execFileSync("git", ["show", `${BASIS}:${pfad}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
};
const ohneKommentare = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

function merkmale(src: string) {
  const s = ohneKommentare(src);
  const menge = (re: RegExp, gruppe = 1) => new Set(Array.from(s.matchAll(re)).map((m) => m[gruppe].replace(/\$\{[^}]*\}/g, "${}").replace(/\s+/g, "")));
  return {
    api: new Set([...menge(/\bapi\(\s*[`"']([^`"']+)[`"']/g), ...menge(/fetch\(\s*[`"'](\/api[^`"']*)[`"']/g)].map((p) => p.split("?")[0])),
    ziele: new Set([...menge(/href=\{?\s*[`"'](\/(?:agent|api|akte)[^`"'#]*)[`"']/g), ...menge(/(?:navigate|setLocation)\(\s*[`"'](\/(?:agent|akte)[^`"'#]*)[`"']/g)].map((p) => p.split("?")[0])),
    handler: menge(/\bon(?:Click|Change|Submit|KeyDown|Input|Blur)=\{\s*(?:\(\)\s*=>\s*)?(?:void\s+)?([A-Za-z_$][\w$]*)\s*[({]/g),
    felder: (s.match(/<(input|select|textarea)\b/g) ?? []).length,
    alert: /\b(?:window\.)?(?:alert|confirm)\(/.test(s),
  };
}

const alle = [...dateien(join(WURZEL, "client/src/pages/agent")), join(WURZEL, "client/src/pages/agent.tsx"), join(WURZEL, "client/src/pages/akte-tuer.tsx")];
const umgezogen = alle.filter((p) => !p.includes("/office-neu/")).filter((p) => { try { return /useNeueSeite\(/.test(readFileSync(p, "utf8")); } catch { return false; } });
console.log(`\nE-567 · Umgezogene Seiten: ${umgezogen.length} (Vergleich mit ${BASIS})\n`);

for (const p of umgezogen) {
  const rel = relative(WURZEL, p);
  const vorher = alt(rel);
  console.log(`── ${rel}`);
  if (!vorher) { ok(true, `${rel}: neu angelegt (kein Vorher-Stand)`); continue; }
  // Ausgelagerte Teile (neue Dateien im selben Ordner) zählen mit: alles, was die Seite jetzt importiert und neu ist.
  const jetztSrc = readFileSync(p, "utf8");
  const ausgelagert = Array.from(jetztSrc.matchAll(/from\s+"(\.\/[^"]+)"/g)).map((m) => join(p, "..", m[1]))
    .flatMap((b) => [`${b}.tsx`, `${b}/index.tsx`]).filter((f) => { try { statSync(f); return !alt(relative(WURZEL, f)); } catch { return false; } });
  const jetzt = [jetztSrc, ...ausgelagert.map((f) => readFileSync(f, "utf8"))].join("\n");
  const v = merkmale(vorher), n = merkmale(jetzt);
  const fehlt = (a: Set<string>, b: Set<string>) => Array.from(a).filter((x) => !b.has(x));
  ok(fehlt(v.api, n.api).length === 0, `${rel}: alle Server-Aufrufe noch da (${v.api.size})`, fehlt(v.api, n.api));
  ok(fehlt(v.ziele, n.ziele).length === 0, `${rel}: alle Link-Ziele noch da (${v.ziele.size})`, fehlt(v.ziele, n.ziele));
  ok(fehlt(v.handler, n.handler).length === 0, `${rel}: alle Handler noch verdrahtet (${v.handler.size})`, fehlt(v.handler, n.handler));
  ok(n.felder >= v.felder, `${rel}: Eingabefelder ${v.felder} → ${n.felder}`);
  ok(!n.alert, `${rel}: kein alert()/confirm() — Rückmeldungen im Bild (useMeldung / Dialog)`);
  ok(/useMeldung|on-gut|on-fehlertext|zeigeFehler/.test(jetzt) || n.api.size === 0, `${rel}: Rückmeldungen über die Bausteine`);
}

console.log(`\n${rot === 0 ? "GRÜN" : "ROT"}: ${gut} ok, ${rot} rot`);
process.exit(rot === 0 ? 0 : 1);
