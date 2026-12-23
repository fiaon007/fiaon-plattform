// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — VOR- UND NACHTEILE AUF DEN SEITEN DELAWARE, FLORIDA, WYOMING (23.12.2026, E-629)
// Die drei Staaten haben ihre eigenen, älteren Seiten (staaten.ts). Der Abschnitt kommt aus demselben Datensatz wie Karte und
// Tabelle der Übersicht — hier nur die Texte dieser drei Staaten (eigene.ts, generiert), damit der Browser nicht alle lädt.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock } from "../typen";
import { EIGENE_ABWAEGUNG } from "./eigene";

const NAME = { DE: "Delaware", FL: "Florida", WY: "Wyoming" } as const;

export function staatAbwaegung(code: keyof typeof NAME, sp: "de" | "en"): GlobalBlock {
  const name = NAME[code]; const d = EIGENE_ABWAEGUNG[code]; const en = sp === "en";
  return {
    typ: "fuerwider", id: "vor-nachteile", h2: en ? `${name} LLC: pros and cons` : `${name} LLC: Vorteile und Nachteile`,
    plus: { titel: en ? `Advantages of ${name}` : `Vorteile von ${name}`, punkte: [...d.plus[sp]] },
    minus: { titel: en ? `Disadvantages of ${name}` : `Nachteile von ${name}`, punkte: [...d.minus[sp]] },
  };
}
