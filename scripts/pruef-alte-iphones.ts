// ═════════════════════════════════════════════════════════════════════
// PRÜFSTAND: ÖFFNET SICH DIE WEBSITE AUCH AUF ÄLTEREN IPHONES? (E-699, 01.01.2027)
//
//   npx tsx scripts/pruef-alte-iphones.ts
//
// Ausfall: Vom 13.11.2026 bis 01.01.2027 blieben /start, /antrag und /login auf iPhones vor iOS 16.4 leer, alle anderen Seiten zeigten
// nur den nackten Vorab-Text. Ursache war ein einziges Muster mit „Rückblick“ (?<=…) in der Haupt-Datei: Safari kennt es erst seit 16.4
// und bricht beim Laden ab. iPhone 6s, 7 und SE (1. Reihe) bekommen nur iOS 15.
//
// Gebaut wird wie für den Browser (esbuild, in Stücken, ohne Datei auf der Platte). Geprüft wird alles, was Besucher und Kunden laden
// können; die Räume des Teams (Office, Chefbüro) laufen auf neuen Geräten und zählen nicht mit.
// ═════════════════════════════════════════════════════════════════════
import { build } from "esbuild";
import { globalSeitenTeile } from "../shared/fiaon-global-seiten/vite-teile";

/** Was Safari 15 nicht kennt und der Bau nicht von selbst übersetzt. */
const ZU_NEU: readonly (readonly [RegExp, string])[] = [
  [/\(\?<[=!]/, "Muster mit Rückblick (Safari erst ab 16.4): shared/fiaon-saetze-teilen.ts benutzen"],
  [/\.(?:toSorted|toReversed|toSpliced)\(/, "Listen-Kopie toSorted/toReversed/toSpliced (Safari erst ab 16): [...liste].sort() nehmen"],
  [/\bObject\.groupBy\(|\bMap\.groupBy\(|\bPromise\.withResolvers\(|\bArray\.fromAsync\(|\bURL\.canParse\(/, "Befehl erst ab Safari 16.4 oder neuer"],
];
// Die Prüfung prüft zuerst sich selbst: Findet sie die Zeile nicht, die den Ausfall ausgelöst hat, ist sie wertlos.
if (!ZU_NEU[0][0].test("text.split(/(?<=\\.)\\s+/)") || !ZU_NEU[1][0].test("liste.toSorted()")) { console.log("ROT: Die Prüfung erkennt den alten Fehler nicht"); process.exit(1); }
/** Räume des Teams und der Leitung. */
const INNEN = /client\/src\/(?:pages\/(?:agent|admin|chef)[/.-]|components\/(?:admin|agent|office)\/|pages\/akte-tuer)/;

const teile = globalSeitenTeile();
const bau = await build({
  entryPoints: ["client/src/main.tsx"], bundle: true, splitting: true, format: "esm", outdir: "/gedacht", write: false, metafile: true, minify: false,
  jsx: "automatic", target: "es2020", logLevel: "error", charset: "utf8",
  loader: { ".png": "empty", ".jpg": "empty", ".jpeg": "empty", ".webp": "empty", ".svg": "empty", ".mp4": "empty", ".woff2": "empty", ".woff": "empty", ".css": "empty", ".glb": "empty", ".mp3": "empty" },
  define: { "import.meta.env": "{}" },
  // Bilder und Schriften aus client/public („/kino/…“) liefert der Server, sie gehören nicht in den Bau.
  plugins: [{ name: "global-seiten", setup(b) { // dieselben erzeugten Module wie im echten Bau (vite.config.ts)
    b.onResolve({ filter: /^virtual:fiaon-/ }, (w) => ({ path: w.path, namespace: "erzeugt" }));
    b.onLoad({ filter: /.*/, namespace: "erzeugt" }, (w) => ({ contents: teile.load(`\0${w.path}`) ?? "", loader: "js" }));
  } }, { name: "oeffentlich", setup(b) { b.onResolve({ filter: /^\// }, (w) => (w.kind === "entry-point" || w.path.startsWith(process.cwd()) ? null : { path: w.path, external: true })); } }],
});
const stuecke = bau.metafile!.outputs, texte = new Map(bau.outputFiles!.map((d) => [d.path, d.text]));
const text = (name: string) => texte.get(name) ?? texte.get(`/${name.replace(/^(?:\.\.\/)+/, "")}`) ?? "";
const start = Object.keys(stuecke).find((n) => stuecke[n].entryPoint === "client/src/main.tsx");
if (!start || Object.keys(stuecke).length < 50) { console.log("ROT: Haupt-Datei oder Seiten nicht gefunden"); process.exit(1); }

const wege = new Map<string, string>([[start, "jede Seite"]]), offen = [start]; let innen = 0;
while (offen.length) {
  const n = offen.shift()!;
  for (const i of stuecke[n].imports) {
    if (i.external || !stuecke[i.path] || wege.has(i.path)) continue;
    const seite = stuecke[i.path].entryPoint;
    if (i.kind === "dynamic-import" && seite && INNEN.test(seite)) { innen++; continue; }
    wege.set(i.path, i.kind === "dynamic-import" && seite ? seite.replace("client/src/", "") : wege.get(n)!); offen.push(i.path);
  }
}
let rot = 0;
for (const [n, weg] of wege) {
  const t = text(n); if (!t) { console.log(`  ROT   ${n}: Stück ohne Text`); rot++; continue; }
  for (const [muster, grund] of ZU_NEU) {
    let zeile = 0, datei = "?";
    for (const z of t.split("\n")) {
      const d = /^\/\/ ((?:client|shared|node_modules)\/\S+)/.exec(z); if (d) { datei = d[1]; continue; }
      zeile++;
      if (/^\s*\/\//.test(z) || /\bmitRueckblick\d*\(/.test(z) || !muster.test(z)) continue; // mitRueckblick fängt alte Browser ab
      rot++; console.log(`  ROT   ${datei}  (geladen für: ${weg})\n          ${z.trim().slice(0, 150)}\n          → ${grund}`);
    }
  }
}
console.log(`\n${rot ? "ROT" : "GRÜN"} — ${wege.size} Stücke geprüft (Website, Antrag, Kundenbereich), ${innen} Räume des Teams ausgelassen, ${rot} Stellen`);
process.exit(rot ? 1 : 0);
