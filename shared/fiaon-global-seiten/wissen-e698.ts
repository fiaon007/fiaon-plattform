// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — VIER RATGEBER ZUM NEUEN JAHR (01.01.2027, E-698)
// Je Seite eine Datei in e698/: Fahrplan 2027, Unterlagen zum Jahreswechsel, E-Rechnung mit US-Firma, Bundesstaaten 2027.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "./typen";
import { SEITE as FAHRPLAN } from "./e698/us-firma-fahrplan";
import { SEITE as JAHRESUNTERLAGEN } from "./e698/us-llc-jahresunterlagen";
import { SEITE as E_RECHNUNG } from "./e698/e-rechnung-us-firma";
import { SEITE as BUNDESSTAATEN_2027 } from "./e698/us-bundesstaaten-2027";

export const WISSEN_E698: GlobalSeite[] = [FAHRPLAN, JAHRESUNTERLAGEN, E_RECHNUNG, BUNDESSTAATEN_2027];
