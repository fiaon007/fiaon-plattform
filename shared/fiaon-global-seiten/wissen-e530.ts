// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — ZEHN RATGEBER MIT WERKZEUG (25.11.2026, E-530)
// Je Seite eine Datei in e530/ (geschrieben, Quelle für Quelle gegengeprüft, übersetzt, gegengeprüft) und ein
// Rechenmodul in werkzeuge/ (Baustein „werkzeug“: Fristen-Planer, Franchise Tax, BOI, Steuernummer, W-8, Sales Tax,
// ESTA, Budget, Jahreskosten, E-2-Investition). Kennung FG · 54 bis FG · 63, Reihenfolge wie die Kennung.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "./typen";
import { SEITE as US_LLC_FRISTEN } from "./e530/us-llc-fristen";
import { SEITE as DELAWARE_FRANCHISE_TAX } from "./e530/delaware-franchise-tax";
import { SEITE as BOI_MELDUNG } from "./e530/boi-meldung";
import { SEITE as US_STEUERNUMMER } from "./e530/us-steuernummer";
import { SEITE as W_8BEN_E } from "./e530/w-8ben-e-formular";
import { SEITE as SALES_TAX } from "./e530/sales-tax-usa";
import { SEITE as ESTA } from "./e530/esta-geschaeftsreise-usa";
import { SEITE as MARKTEINTRITT_KOSTEN } from "./e530/markteintritt-usa-kosten";
import { SEITE as LAUFENDE_KOSTEN } from "./e530/us-llc-laufende-kosten";
import { SEITE as E2_INVESTITION } from "./e530/e2-visum-investitionssumme";

/** Zehn Ratgeber mit Werkzeug (art wissen), FG · 54 bis FG · 63. */
export const WISSEN_E530: GlobalSeite[] = [
  US_LLC_FRISTEN, DELAWARE_FRANCHISE_TAX, BOI_MELDUNG, US_STEUERNUMMER, W_8BEN_E,
  SALES_TAX, ESTA, MARKTEINTRITT_KOSTEN, LAUFENDE_KOSTEN, E2_INVESTITION,
];
