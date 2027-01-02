// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-567: KEIN RAUM VERLIERT BEIM UMZUG EINE FUNKTION
//
// Justin, 09.12.2026: „JEDE Seite … jeder Knopf, jedes Eingabefeld einfach alles … 100 % funktionieren“.
// Vergleicht jede Seite, die ins neue Office umgezogen ist (sie ruft useNeueSeite auf), mit ihrem Stand VOR dem Umzug
// (Git-Stand E567_BASIS, Vorgabe: der Stand direkt vor dem Raum-Umbau). Rot, wenn im neuen Stand fehlt:
//   · ein Server-Aufruf (Pfad aus api(`…`) / fetch("…")),
//   · ein Link-Ziel (href/navigate/setLocation auf /agent… oder /api…),
//   · ein Handler-Name aus onClick/onChange/onSubmit/onKeyDown,
//   · Eingabefelder (Anzahl input/select/textarea darf nicht sinken).
// Dazu die Regeln für Rückmeldungen: kein alert()/confirm() in umgezogenen Seiten.
// Seit dem Raum-Umbau: verglichen wird JEDE .tsx-Datei unter client/src, die sich seit E567_BASIS geändert hat
// (auch Bausteine eines Raums in components/), nicht nur die Seiten mit useNeueSeite.
// Und die Rundgänge: jedes Ziel (Klasse, id, data-Merkmal) aus rundgaenge.ts / rundgang-*.ts, das es vorher im
// Code gab, muss es weiter geben — sonst zeigt der Rundgang ins Leere (Regel: Office-Änderung zieht den Rundgang mit).
// NUR LESEND (git show), ohne Datenbank, ohne Server.
//   npx tsx scripts/pruef-e567-raeume.ts            (alle umgezogenen Seiten)
//   E567_BASIS=<commit> npx tsx scripts/pruef-e567-raeume.ts
// ═══════════════════════════════════════════════════════════════════════════
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const BASIS = process.env.E567_BASIS || "648bf8d0";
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
// Live-Stand (Vorgabe origin/main): Was eine ANDERE Arbeit auf main schon entfernt hat (z. B. E-585 Telefon),
// zählt nicht als Verlust dieses Umbaus — rot nur, wenn main es noch hat und der Umbau es verliert (19.12.2026).
const LIVE = process.env.E567_LIVE || "origin/main";
const live = (pfad: string): string | null => {
  try { return execFileSync("git", ["show", `${LIVE}:${pfad}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
};
// Gewollt ersetzte Server-Aufrufe (alter Weg → Nachfolger): zählt als erhalten, wenn der Nachfolger da ist.
// E-624 (22.12.2026): Die Schulung fragt die Office-Quelle statt der Verwaltungs-Route (die mit Office-Anmeldung 403 gab).
const ERSETZT: Record<string, string> = {
  "/api/fiaon/admin/academy/stand": "/api/fiaon/agent/academy/uebersicht",
};
// Gewollt ersetzte Handler je Datei (alt → Nachfolger, der verdrahtet sein muss; "" = entfällt, weil nichts mehr aufzuklappen ist).
// E-699 (01.01.2027): neuer Kopf und Fuß der Privat-Seiten. Das Menü öffnet setOffen, die Konto-Auswahl eroeffnen; im Fuß stehen alle Links offen.
const HANDLER_ERSETZT: Record<string, Record<string, string>> = {
  "client/src/components/GlassNav.tsx": { setMob: "setOffen", setShowModal: "eroeffnen" },
  "client/src/components/PremiumFooter.tsx": { setOffen: "", setWissenOffen: "" },
  // 02.01.2027 (Teil 7): Statt der Rückfrage „Wirklich bestätigen?“ steht jetzt ein Häkchen über dem Knopf.
  "client/src/pages/zugang-uebergabe.tsx": { setFrage: "setGeaendert" },
  // 02.01.2027 (Teil 9): Im Portal wählt man die Datei (setDatei) und die Art (setArt), der Knopf schickt sie ab (onClick={hochladen}).
  "client/src/pages/business-auftrag.tsx": { waehleDatei: "setDatei", hochladen: "hochladen" },
  // 02.01.2027 (Teil 12): Das Unterschriftsfeld ist ein eigener Baustein; „Löschen“ heißt dort leeren, die Seite bekommt die Striche statt des Bildes.
  "client/src/pages/app/Unterschrift.tsx": { aufziehen: "leeren" },
  "client/src/pages/mitarbeiter-abschluss.tsx": { setUnterschriftPng: "setSpur" },
};
// Ansichten, deren Bedienung in eine bestehende Datei umgezogen ist (E-699 Teil 9: „Mein Auftrag“ ist nur noch die Tür, bedient wird im Portal).
const UMGEZOGEN_NACH: Record<string, string[]> = {
  "client/src/pages/business-auftrag.tsx": ["client/src/pages/global-portal.tsx"],
  // E-699 Teil 10: zahlung.tsx ist nur noch der Ablauf; gemeldet und kopiert wird in den Körpern.
  "client/src/pages/zahlung.tsx": ["ZahlungFirma", "ZahlungPrivat", "Zettel", "Stand"].map((n) => `client/src/components/zahlung/${n}.tsx`),
  "client/src/pages/app/Unterschrift.tsx": ["client/src/components/zugang/UnterschriftFeld.tsx"],
};
// Felder, die zweimal dastanden und jetzt ein Baustein mit zwei Aufrufen sind (E-699 Teil 7: das E-Mail-Feld der Anmeldung und von „Passwort vergessen“).
const FELDER_ZUSAMMENGELEGT: Record<string, { baustein: RegExp; aufrufe: number }> = {
  "client/src/pages/business-konto.tsx": { baustein: /\{mailFeld\(/g, aufrufe: 2 },
};
const ohneKommentare = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

function merkmale(src: string) {
  const s = ohneKommentare(src);
  const menge = (re: RegExp, gruppe = 1) => new Set(Array.from(s.matchAll(re)).map((m) => m[gruppe].replace(/\$\{[^}]*\}/g, "${}").replace(/\s+/g, "")));
  return {
    api: new Set([...menge(/\bapi\(\s*[`"']([^`"']+)[`"']/g), ...menge(/\b(?:fetch|hochschicken)\(\s*[`"'](\/api[^`"']*)[`"']/g)].map((p) => p.split("?")[0])),
    ziele: new Set([...menge(/href=\{?\s*[`"'](\/(?:agent|api|akte)[^`"'#]*)[`"']/g), ...menge(/(?:navigate|setLocation)\(\s*[`"'](\/(?:agent|akte)[^`"'#]*)[`"']/g)].map((p) => p.split("?")[0])),
    handler: new Set([
      ...menge(/\bon(?:Click|Change|Submit|KeyDown|Input|Blur)=\{\s*(?:\(\s*\w*\s*\)\s*=>\s*)?(?:void\s+)?([A-Za-z_$][\w$]*)\s*[({]/g),
      ...menge(/\bonSubmit=\{\s*\(\s*\w+\s*\)\s*=>\s*\{\s*\w+\.preventDefault\(\);\s*(?:void\s+)?([A-Za-z_$][\w$]*)\s*\(/g),
    ]),
    // Eigene Feld-Bausteine zählen wie ein <input> (E-699: das Passwort-Feld im Antrag ist jetzt <Inp …>).
    felder: (s.match(/<(?:input|select|textarea|Inp|Sel)\b/g) ?? []).length,
    alert: /\b(?:window\.)?(?:alert|confirm)\(/.test(s),
  };
}

const alle = [...dateien(join(WURZEL, "client/src/pages/agent")), join(WURZEL, "client/src/pages/agent.tsx"), join(WURZEL, "client/src/pages/akte-tuer.tsx")];
const geaendert = (() => {
  try {
    const out = execFileSync("git", ["diff", "--name-only", BASIS, "--", "client/src"], { cwd: WURZEL, encoding: "utf8" });
    return out.split("\n").filter((f) => /\.tsx$/.test(f)).map((f) => join(WURZEL, f)).filter((f) => { try { statSync(f); return true; } catch { return false; } });
  } catch { return []; }
})();
const umgezogen = Array.from(new Set([
  ...alle.filter((p) => { try { return /useNeueSeite\(/.test(readFileSync(p, "utf8")); } catch { return false; } }),
  ...geaendert,
])).filter((p) => !p.includes("/office-neu/"));
console.log(`\nE-567 · Umgezogene Seiten: ${umgezogen.length} (Vergleich mit ${BASIS})\n`);

for (const p of umgezogen) {
  const rel = relative(WURZEL, p);
  const vorher = alt(rel);
  console.log(`── ${rel}`);
  if (!vorher) { ok(true, `${rel}: neu angelegt (kein Vorher-Stand)`); continue; }
  // Ausgelagerte Teile (neue Dateien im selben Ordner) zählen mit: alles, was die Seite jetzt importiert und neu ist.
  const jetztSrc = readFileSync(p, "utf8");
  // Dazu die Bausteine der Website (E-699: Kopf und Fuß der Privat-Seiten liegen in components/site/privat/, Anmeldefelder in components/zugang/).
  const ausgelagert = Array.from(jetztSrc.matchAll(/from\s+"(\.\/[^"]+|@\/components\/(?:site|zugang)\/[^"]+)"/g)).map((m) => (m[1].startsWith("@") ? join(WURZEL, "client/src", m[1].slice(2)) : join(p, "..", m[1])))
    .flatMap((b) => [`${b}.tsx`, `${b}/index.tsx`]).filter((f) => { try { statSync(f); return !alt(relative(WURZEL, f)); } catch { return false; } });
  const jetzt = [jetztSrc, ...[...ausgelagert, ...(UMGEZOGEN_NACH[rel] ?? []).map((f) => join(WURZEL, f))].map((f) => readFileSync(f, "utf8"))].join("\n");
  const v = merkmale(vorher), n = merkmale(jetzt);
  const liveSrc = live(rel);
  const l = liveSrc ? merkmale(liveSrc) : null;
  const fehlt = (a: Set<string>, b: Set<string>, nochLive?: Set<string>) => Array.from(a).filter((x) => !b.has(x) && (!nochLive || nochLive.has(x)));
  const apiFehlt = fehlt(v.api, n.api, l?.api).filter((x) => !(ERSETZT[x] && n.api.has(ERSETZT[x])));
  ok(apiFehlt.length === 0, `${rel}: alle Server-Aufrufe noch da (${v.api.size})`, apiFehlt);
  ok(fehlt(v.ziele, n.ziele, l?.ziele).length === 0, `${rel}: alle Link-Ziele noch da (${v.ziele.size})`, fehlt(v.ziele, n.ziele, l?.ziele));
  const ersatz = HANDLER_ERSETZT[rel] ?? {};
  // Auch verdrahtet: onClick={(e) => { setReiter(r); reiterZeigen(e); }} — derselbe Handler mit einem zweiten Schritt danach.
  const imBlock = (x: string) => new RegExp(`\\bon[A-Z]\\w*=\\{\\s*(?:\\([^)]*\\)\\s*=>\\s*)\\{[^}]*\\b${x.replace(/\$/g, "\\$")}\\(`).test(ohneKommentare(jetzt));
  const handlerFehlt = fehlt(v.handler, n.handler, l?.handler).filter((x) => !imBlock(x)).filter((x) => !(x in ersatz && (ersatz[x] === "" || n.handler.has(ersatz[x]) || new RegExp(`\\bon[A-Z]\\w*=\\{\\s*${ersatz[x]}\\s*\\}`).test(jetzt))));
  ok(handlerFehlt.length === 0, `${rel}: alle Handler noch verdrahtet (${v.handler.size})`, handlerFehlt);
  const zus = FELDER_ZUSAMMENGELEGT[rel];
  const dazu = zus ? Math.min(zus.aufrufe, (jetztSrc.match(zus.baustein) ?? []).length) - 1 : 0;
  ok(n.felder + dazu >= v.felder, `${rel}: Eingabefelder ${v.felder} → ${n.felder + dazu}`);
  // Räume: gar kein alert()/confirm(). Rahmen-Teile (z. B. shared.tsx mit dem Rückfall außerhalb der Hülle): nur kein NEUES.
  const istRaum = /useNeueSeite\(|office-neu\/bausteine/.test(jetzt);
  ok(istRaum ? !n.alert : !(n.alert && !v.alert), `${rel}: kein ${istRaum ? "" : "neues "}alert()/confirm() — Rückmeldungen im Bild (useMeldung / Dialog)`);
  // Die Bausteine-Regel gilt für Räume (Seite ruft useNeueSeite oder nimmt die Bausteine), nicht für Rahmen-Teile.
  if (/useNeueSeite\(|office-neu\/bausteine/.test(jetzt))
    ok(/useMeldung|on-gut|on-fehlertext|zeigeFehler/.test(jetzt) || n.api.size === 0, `${rel}: Rückmeldungen über die Bausteine`);
}

// ── Rundgänge: zeigt jedes Ziel weiter auf etwas, das es gibt? ─────────────────────────────────────────────────
console.log(`\n── Rundgang-Ziele (rundgaenge.ts, rundgang-*.ts)`);
const rundgangDateien = readdirSync(join(WURZEL, "client/src/pages/agent")).filter((n) => /^rundgaenge?\b.*\.ts$|^rundgang-.*\.ts$/.test(n)).map((n) => join(WURZEL, "client/src/pages/agent", n));
const zielTexte = rundgangDateien.flatMap((f) => Array.from(readFileSync(f, "utf8").matchAll(/ziel:\s*(['"`])((?:(?!\1).)+)\1/g)).map((m) => m[2]));
const merkmaleAusWaehler = (w: string) => {
  const m: string[] = [];
  for (const x of w.matchAll(/\[data-([\w-]+)="([^"]+)"\]/g)) m.push(`data-${x[1]}="${x[2]}"`);
  const ohneAttr = w.replace(/\[[^\]]*\]/g, " ");
  for (const x of ohneAttr.matchAll(/\.([A-Za-z_][\w-]*)/g)) m.push(`.${x[1]}`);
  for (const x of ohneAttr.matchAll(/#([A-Za-z_][\w-]*)/g)) m.push(`#${x[1]}`);
  return m;
};
const zeichen = Array.from(new Set(zielTexte.filter((z) => !z.includes("${")).flatMap(merkmaleAusWaehler)));
const sucheMuster = (z: string) => z.startsWith(".") ? `[[:space:]"'\`{]${z.slice(1)}([[:space:]"'\`}$]|$)` : z.startsWith("#") ? `id=["'{\`]+${z.slice(1)}["'}\`]` : z.replace(/"/g, '["\'`]');
const gibtEs = (z: string, rev: string | null) => {
  const args = rev ? ["grep", "-q", "-E", "-e", sucheMuster(z), rev, "--", "client/src"] : ["grep", "-q", "-E", "--untracked", "-e", sucheMuster(z), "--", "client/src"];
  try { execFileSync("git", args, { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; }
};
const verloren = zeichen.filter((z) => gibtEs(z, BASIS) && !gibtEs(z, null));
ok(verloren.length === 0, `Rundgänge: alle ${zeichen.length} Ziel-Merkmale, die es vorher gab, gibt es weiter`, verloren);

console.log(`\n${rot === 0 ? "GRÜN" : "ROT"}: ${gut} ok, ${rot} rot`);
process.exit(rot === 0 ? 0 : 1);
