// ═══════════════════════════════════════════════════════════════════════════
// DIE GLÄSERNEN UNTERLAGEN DER UNTERSEITEN (E-542 Bau-3, 03.12.2026) — eine Tür für acht Gegenstände
//
// Justin (01.12.2026) zu V2 „Die Überfahrt“: „das Design gefällt mir sehr gut … TOP!“ und zu den Unterseiten: „Warum sehen alle
// anderen Seiten gleich aus?“ Darum schwebt auf jeder Unterseite EIN Gegenstand, der nur zu ihr gehört. Alle acht sind aus demselben
// Glas wie die Urkunde der Startseite. Wer welchen bekommt, steht in plan.ts; die Eigenschaften in typen.ts.
//
// Bauweise: reine Bausteine mit { sp, … }, Wörter aus i18n/global-auftakt-urkunden.ts, Bewegung nur im Stilblatt ab var(--at-g).
// ═══════════════════════════════════════════════════════════════════════════
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-ueberfahrt-urkunde.css";
import "@/styles/global-auftakt-urkunden.css";

export { GMandat, GProjekte, GUrkunde } from "./urkunden/Gruendung";
export { GKasten, GNummern, GPaar, GStapel, GVertrag } from "./urkunden/Unterlagen";
