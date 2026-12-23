/**
 * E-629 (23.12.2026): baut aus shared/fiaon-global-seiten/us-staaten/daten/*.json die drei generierten Dateien
 *   daten/index.ts   (alle Datensätze, nur Server),   liste-daten.ts   (kurze Liste, auch Browser)   und
 *   eigene.ts        (Vor- und Nachteile für Delaware, Florida, Wyoming — die drei Staaten mit eigener, älterer Seite).
 *   npx tsx scripts/us-staaten-erzeugen.ts            schreiben
 *   npx tsx scripts/us-staaten-erzeugen.ts --pruefen  nur vergleichen (Exit 1, wenn veraltet) — ruft pruef-us-staaten.ts auf
 */
import fs from "node:fs";
import path from "node:path";
import type { StaatDaten, StaatKurz } from "../shared/fiaon-global-seiten/us-staaten/typen";

const ORDNER = path.resolve(import.meta.dirname, "../shared/fiaon-global-seiten/us-staaten");
const KEINE = /^(keine|keiner|none|no|—|-)$/i;
const satzOderNull = (de: string, en: string) => (KEINE.test(de.trim()) || KEINE.test(en.trim()) ? null : { de: de.trim(), en: en.trim() });

export function staatenDateien(): { pfad: string; inhalt: string }[] {
  const dateien = fs.readdirSync(path.join(ORDNER, "daten")).filter((f) => f.endsWith(".json")).sort();
  const daten = dateien.map((f) => JSON.parse(fs.readFileSync(path.join(ORDNER, "daten", f), "utf8")) as StaatDaten);
  const kurz: StaatKurz[] = daten.map((d) => ({
    code: d.code, de: d.name_de, en: d.name_en, slug: d.slug, gruendung: d.gruendung.usd, laufend: d.laufend.usd, turnus: d.laufend.turnus, ausland: d.ausland.usd,
    kst: satzOderNull(d.steuer.koerperschaft.kurz_de, d.steuer.koerperschaft.kurz_en),
    est: satzOderNull(d.steuer.einkommen.kurz_de, d.steuer.einkommen.kurz_en),
    ust: satzOderNull(d.steuer.umsatz.kurz_de, d.steuer.umsatz.kurz_en),
    inhaber: d.register.inhaber, veroeffentlichung: d.veroeffentlichung.pflicht,
    plus: { de: d.vorteile.de[0], en: d.vorteile.en[0] }, minus: { de: d.nachteile.de[0], en: d.nachteile.en[0] },
  }));
  const kopf = "// GENERIERT aus daten/*.json — nie von Hand ändern: npx tsx scripts/us-staaten-erzeugen.ts (E-629)\n";
  const eigene = Object.fromEntries(daten.filter((d) => ["DE", "FL", "WY"].includes(d.code)).map((d) => [d.code, { plus: d.vorteile, minus: d.nachteile }]));
  return [
    { pfad: path.join(ORDNER, "eigene.ts"), inhalt: `${kopf}export const EIGENE_ABWAEGUNG = ${JSON.stringify(eigene, null, 1)} as const;\n` },
    {
      pfad: path.join(ORDNER, "daten/index.ts"),
      inhalt: `${kopf}// NUR Server und Prüfstände (alle 51 Datensätze). Der Browser lädt je Seite eine Datei.\nimport type { StaatDaten } from "../typen";\n${daten.map((d) => `import ${d.code} from "./${d.code.toLowerCase()}.json";`).join("\n")}\n\nexport const STAAT_DATEN = [${daten.map((d) => d.code).join(", ")}] as unknown as readonly StaatDaten[];\n`,
    },
    { pfad: path.join(ORDNER, "liste-daten.ts"), inhalt: `${kopf}import type { StaatKurz } from "./typen";\n\nexport const STAATEN_KURZ: readonly StaatKurz[] = [\n${kurz.map((k) => `  ${JSON.stringify(k)},`).join("\n")}\n];\n` },
  ];
}

if (process.argv[1]?.endsWith("us-staaten-erzeugen.ts")) {
  let alt = 0;
  for (const d of staatenDateien()) {
    const ist = fs.existsSync(d.pfad) ? fs.readFileSync(d.pfad, "utf8") : "";
    if (ist === d.inhalt) continue;
    alt++;
    if (process.argv.includes("--pruefen")) console.log(`VERALTET ${path.relative(process.cwd(), d.pfad)}`);
    else { fs.writeFileSync(d.pfad, d.inhalt); console.log(`geschrieben ${path.relative(process.cwd(), d.pfad)}`); }
  }
  if (!alt) console.log("alles aktuell");
  if (alt && process.argv.includes("--pruefen")) process.exit(1);
}
