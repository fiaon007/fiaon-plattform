// ═══════════════════════════════════════════════════════════════════════════
// DIE GRENZE DER BUSINESS-WELT — eine Regel für Browser und Server (E-459, 29.10.2026)
//
// Business ist alles unter /business und /en/business — und die Seiten, die außerhalb dieser Adressen ganz zur
// Business-Welt gehören: seit E-459 die Vertrauensseite „Ist FIAON seriös?“ (Justin 29.10.: „alles auf Business“),
// seit E-461 die Startseite selbst — „wenn man fiaon.com aufmacht sollte Business kommen nicht mehr Privat, wir
// tauschen es quasi aus“ (Justin 29.10.). / und /en sind FIAON Global; /business und /en/business leiten dauerhaft
// dorthin (server/routes.ts, UMGEZOGEN). Die Privat-Startseite wohnt seither unter PRIVAT_START.
// Bewusst eine winzige Datei: client/src/lib/bereich.ts lädt sie auf JEDER Seite (Kopf und Fuß schalten danach um);
// die Liste der Vorschaubilder (fiaon-og-business.ts, 26 KB) bleibt damit beim Server.
// ═══════════════════════════════════════════════════════════════════════════
import { SERIOES_PFAD } from "./fiaon-serioes";
// E-530 (25.11.2026): die Personenseite des Gründers (/justin-schwarzott, /en/justin-schwarzott) — ganz im Rahmen von FIAON Global.
import { GRUENDER_PFAD } from "./fiaon-gruender";

/** Die Startseite von fiaon.com — seit E-461 FIAON Global (vorher /business und /en/business). */
export const BUSINESS_START = { de: "/", en: "/en" } as const;

/** Die Startseite für Privatkunden — seit E-461 eine eigene Adresse (vorher / und /en). */
export const PRIVAT_START = { de: "/privat", en: "/en/private" } as const;

/** Die Buchungsseite des Gründers (E-124) — seit E-533 (25.11.2026) in der Business-Welt: Justins Link geht an Global-Leads
 *  (Entscheidung der Sitzung „Unternehmensberater FIAON Global“, 25.11.: „seit 12.11. ist FIAON 100 % Global, B2C läuft aus“).
 *  Kopf, Fuß und Ladebildschirm sind dort jetzt die von FIAON Global; die Seite selbst (noindex) bleibt, wie sie ist. */
export const GRUENDER_TERMIN_PFADE = ["/justin", "/termin/justin"] as const;

/** Seiten außerhalb von /business, die ganz zur Business-Welt gehören (Adresse bleibt, Rahmen und Daten: FIAON Global). */
export const BUSINESS_EIGENE_PFADE: ReadonlySet<string> = new Set([BUSINESS_START.de, BUSINESS_START.en, SERIOES_PFAD.de, SERIOES_PFAD.en, GRUENDER_PFAD.de, GRUENDER_PFAD.en, ...GRUENDER_TERMIN_PFADE]);

/** Gehört die Adresse zur Business-Welt? */
export const istBusinessPfad = (pfad: string): boolean => {
  const p = (pfad.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();
  return /^\/(en\/)?business(\/|$)/.test(p) || BUSINESS_EIGENE_PFADE.has(p);
};
