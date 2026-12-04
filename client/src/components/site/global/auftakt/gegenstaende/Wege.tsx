// ═══════════════════════════════════════════════════════════════════════════
// WEGE UND DINGE — SECHS GLÄSERNE GEGENSTÄNDE DER UNTERSEITEN (E-542 Bau-3, A3, 03.12.2026) — eine Tür
//
// Justin (01.12.2026) zu V2 „Die Überfahrt“: „TOP!“ — und zu den Unterseiten: „Warum sehen alle anderen Seiten gleich aus?“
// Darum schwebt auf jeder Unterseite EIN Gegenstand aus demselben Glas wie die Urkunde der Startseite. Hier die Wege und Dinge:
//   GBahn        die Flugbahn mit Stationen — Bogen (Glaslinse, Lichtfaden, Perlen), Treppe (Glasscheiben), Prüfliste (Glasblatt)
//   GEbenen      drei Glasebenen übereinander          GRing        der Pflichtenring (Termine nur aus den Fakten)
//   GKonto       das US-Geschäftskonto „IHRE FIRMA LLC“ GFirmenkarte EINE Firmenkarte, auf Wunsch am Ende einer kurzen Bahn
//   GMarke       die Adress-Marke: ein gläsernes Schild, mit Telefon die Nummer darauf (A6)
//   GDreiWege    drei gläserne Bahnen nebeneinander — der Vergleich als Gegenstand (A6)
// Bauweise: reine Bausteine mit { sp, … } aus auftakt/typen.ts, Wörter aus i18n/global-auftakt-wege.ts, Bewegung nur im Stilblatt
// (styles/global-auftakt-wege.css) ab var(--at-g). Teile in ./wege/. Wer welchen Gegenstand bekommt, steht in plan.ts.
// ═══════════════════════════════════════════════════════════════════════════
import type { GegenstandEigenschaften } from "../typen";
import { Bogen } from "./wege/Bahn";
import { FirmenkarteRahmen } from "./wege/Firmenkarte";
import { bogenLage } from "./wege/bogen-lage";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-auftakt-wege.css";
export { GBahn } from "./wege/Bahn";
export { GEbenen } from "./wege/Ebenen";
export { GRing } from "./wege/Ring";
export { GKonto } from "./wege/Konto";
export { GMarke } from "./wege/Marke";
export { GDreiWege } from "./wege/DreiWege";
/** Die Firmenkarte — mit Stationen (ab drei, höchstens vier) liegt sie am Ende einer kurzen Bahn. */
export function GFirmenkarte({ sp, stationen }: GegenstandEigenschaften<"firmenkarte">) {
  // Ab drei Stationen liegt die Karte am Ende einer kurzen Bahn (mehr als vier werden es nicht — es bleibt EINE Karte im Bild).
  const kurz = stationen && stationen.length > 2 ? stationen.slice(0, 4) : null;
  return <FirmenkarteRahmen sp={sp} hoehe={kurz ? bogenLage(kurz.length, "karte-gross").H / 10 : 34} bahn={kurz ? <Bogen sp={sp} stationen={kurz} ende="karte" gross /> : undefined} />;
}
