// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS GANZE REGISTER, MIT DEN 48 STAATSSEITEN (23.12.2026, E-629)
//
// Server und Prüfstände lesen das Register HIER. Der Browser liest ./index — ohne die Staatsseiten, sonst lüde jede
// Unterseite rund 700 KB Text, den niemand sieht. Der Browser holt den einen Staat nach (client/src/lib/us-staat-laden.ts).
// Beim ersten Import kommen die Staatsseiten in dieselben Listen (GLOBAL_SEITEN, GLOBAL_SEITEN_EN) und in globalSeite().
// ═══════════════════════════════════════════════════════════════════════════
import { globalSeitenErgaenzen } from "./index";
import { US_STAATEN_SEITEN, US_STAATEN_SEITEN_EN } from "./us-staaten/alle";
import { FELD_GLOBAL_DE, FELD_GLOBAL_EN } from "../fiaon-felder/alle";

globalSeitenErgaenzen(US_STAATEN_SEITEN, US_STAATEN_SEITEN_EN);
// E-635 (23.12.2026): die Leistungsseiten der internationalen Unternehmensberatung (eigene Bauteile, Art „feld“).
globalSeitenErgaenzen(FELD_GLOBAL_DE, FELD_GLOBAL_EN);

export * from "./index";
