// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — ZWEI RATGEBER AUS DER SUCHMASCHINEN-RUNDE (01.01.2027, E-700)
// Handelsregister USA (alle amtlichen Firmensuchen) und Geschäft in den USA eröffnen (Laden, Café, Büro).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "./typen";
import { SEITE as HANDELSREGISTER } from "./e700/handelsregister-usa";
import { SEITE as GESCHAEFT } from "./e700/geschaeft-usa";

export const WISSEN_E700: GlobalSeite[] = [HANDELSREGISTER, GESCHAEFT];
