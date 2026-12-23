// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — ALLE 48 STAATSSEITEN (23.12.2026, E-629) — NUR FÜR SERVER UND PRÜFSTÄNDE
// Diese Datei zieht alle Datensätze herein. Der Browser darf sie nie laden (Prüfstand scripts/pruef-us-staaten.ts).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../typen";
import { STAAT_DATEN } from "./daten/index";
import { STAATEN_EIGENE } from "./liste";
import { staatSeite } from "./seite";

const MIT_SEITE = STAAT_DATEN.filter((d) => !STAATEN_EIGENE.includes(d.code));
export const US_STAATEN_SEITEN: GlobalSeite[] = MIT_SEITE.map((d) => staatSeite(d, "de"));
export const US_STAATEN_SEITEN_EN: GlobalSeite[] = MIT_SEITE.map((d) => staatSeite(d, "en"));
