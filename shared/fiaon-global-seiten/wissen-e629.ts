// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — VIER NEUE RATGEBER (23.12.2026, E-629)
// Je Seite eine Datei in e629/: Mitarbeiter entsenden, Operating Agreement, Name der LLC, bestehende LLC prüfen.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "./typen";
import { SEITE as ENTSENDEN } from "./e629/mitarbeiter-usa-entsenden";
import { SEITE as OPERATING_AGREEMENT } from "./e629/operating-agreement";
import { SEITE as NAME_PRUEFEN } from "./e629/llc-name-pruefen";
import { SEITE as BESTEHENDE_LLC } from "./e629/bestehende-llc-pruefen";

export const WISSEN_E629: GlobalSeite[] = [ENTSENDEN, OPERATING_AGREEMENT, NAME_PRUEFEN, BESTEHENDE_LLC];
