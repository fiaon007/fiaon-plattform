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
import { STAATEN_GEPRUEFT } from "../shared/fiaon-global-seiten/us-staaten/liste";

const ORDNER = path.resolve(import.meta.dirname, "../shared/fiaon-global-seiten/us-staaten");
const KEINE = /^(keine|keiner|none|no|—|-)$/i;
const satzOderNull = (de: string, en: string) => (KEINE.test(de.trim()) || KEINE.test(en.trim()) ? null : { de: de.trim(), en: en.trim() });

// E-634: die Tabelle zum Verwenden (CSV nach RFC 4180, UTF-8 mit BOM) — eine Zeile je Staat, Deutsch und Englisch.
const JAHRE = { jaehrlich: 1, alle_zwei_jahre: 2, alle_zehn_jahre: 10, keine: 1 } as const;
const TURNUS = { jaehrlich: "yearly", alle_zwei_jahre: "every-two-years", alle_zehn_jahre: "every-ten-years", keine: "none" } as const;
const feld = (v: string | number): string => { const t = String(v); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
export function staatenCsv(daten: StaatDaten[]): string {
  const kopf = ["code", "state_de", "state_en", "formation_fee_usd", "recurring_fee_usd", "recurring_interval", "average_per_year_usd", "five_year_total_usd", "foreign_registration_usd",
    "corporate_income_tax_de", "corporate_income_tax_en", "personal_income_tax_de", "personal_income_tax_en", "sales_tax_de", "sales_tax_en", "owners_in_public_register", "newspaper_notice_required",
    "source_formation", "source_recurring", "page_de", "page_en", "checked_on"];
  const rund = (n: number) => Math.round(n * 100) / 100;
  const zeilen = [...daten].sort((a, b) => a.name_en.localeCompare(b.name_en, "en")).map((d) => {
    const jahr = d.laufend.usd / JAHRE[d.laufend.turnus], en = d.slug === "kalifornien" ? "california" : d.slug;
    return [d.code, d.name_de, d.name_en, d.gruendung.usd, d.laufend.usd, d.laufend.usd ? TURNUS[d.laufend.turnus] : "none", rund(jahr), rund(d.gruendung.usd + 5 * jahr), d.ausland.usd,
      d.steuer.koerperschaft.kurz_de, d.steuer.koerperschaft.kurz_en, d.steuer.einkommen.kurz_de, d.steuer.einkommen.kurz_en, d.steuer.umsatz.kurz_de, d.steuer.umsatz.kurz_en,
      { ja: "yes", nein: "no", teilweise: "partly" }[d.register.inhaber], d.veroeffentlichung.pflicht ? "yes" : "no", d.gruendung.url, d.laufend.url,
      `https://fiaon.com/business/${d.slug}`, `https://fiaon.com/en/business/${en}`, STAATEN_GEPRUEFT.iso].map(feld).join(",");
  });
  return `\ufeff${[kopf.join(","), ...zeilen].join("\r\n")}\r\n`;
}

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
    { pfad: path.resolve(import.meta.dirname, "../client/public/daten/us-bundesstaaten-llc-2027.csv"), inhalt: staatenCsv(daten) },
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
