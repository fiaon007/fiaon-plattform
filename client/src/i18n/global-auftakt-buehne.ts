// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE WÖRTER AUF DER KARTE DER AUFTAKTE (E-542 Bau-3, A1 Bühne, 03.12.2026)
//
// Höchstens zwei, drei leise Beschriftungen je Szene. Städte und „Atlantik“ stehen in shared/fiaon-global-ueberfahrt.ts
// (KARTEN_WOERTER), die Bundesstaaten in shared/fiaon-global-bundesstaaten.ts — hier nur, was es dort nicht gibt.
// `wege` heißen wie die drei Spalten der Vergleichsseite (/business/vergleich), `leitung` und `sitz` wie auf /business/wissen/us-llc-steuern:
// Eine US-Gesellschaft hat ihren Sitz in den USA; geführt wird sie dort, wo die Geschäftsleitung sitzt.
// Hausform der Wörterbücher (const de, dann const en: typeof de) — die Wortwände lesen beide Hälften.
// ═══════════════════════════════════════════════════════════════════════════
const de = {
  laender: { de: "Deutschland", ch: "Schweiz", at: "Österreich", usa: "USA" },
  wege: { selbst: "Selbst gründen", dienst: "Gründungsdienst", fiaon: "FIAON Global" },
  leitung: "Ort der Geschäftsleitung",
  sitz: "Sitz der Gesellschaft",
};

const en: typeof de = {
  laender: { de: "Germany", ch: "Switzerland", at: "Austria", usa: "USA" },
  wege: { selbst: "Form it yourself", dienst: "Formation service", fiaon: "FIAON Global" },
  leitung: "Place of management",
  sitz: "Registered office",
};

export const AUFTAKT_BUEHNE_WOERTER = { de, en };
