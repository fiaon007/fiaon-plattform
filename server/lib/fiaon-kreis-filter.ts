// ═══════════════════════════════════════════════════════════════════════════
// KREIS-FILTER: FIAON GLOBAL | PRIVAT | ALLE (E-568, 22.12.2026)
//
// Justin, 21.12.: „Das gesamte Chef- und Admin-Büro ist 100 % ausgelegt auf
// Global … Privatkunden sollen kaum Aufmerksamkeit bekommen.“ Einige Seiten
// des Chefbüros zeigen Firmen und Privatkunden gemischt, weil ihre Route keinen
// Filter kannte. Diese Datei gibt ihnen EINEN optionalen Filter `kreis`.
//
// ── DIE REGEL ──────────────────────────────────────────────────────────────
// · Ohne `kreis` (oder mit einem unbekannten Wert) liefert kreisAus() null —
//   jede Route fügt dann NICHTS an ihre Abfrage, die Antwort bleibt Byte für
//   Byte wie vorher (Office, alte /admin-Seiten, Automatiken).
// · Merkmale nur aus vorhandenen, verlässlichen Feldern — kein neues Raten:
//     Bestellzeile  produktkategorieSql(alias) = 'global' (fiaon-produktkategorie.ts)
//     Person        globalKundeSql(person) (E-272, fiaon-global-kunde.ts)
// · „privat“ heißt: einer Bestellung bzw. Person zugeordnet UND nicht Global.
//   Zeilen ohne Zuordnung (z. B. ein Bankeingang ohne Antrag, eine Mail ohne
//   Kunde) stehen nur unter „Alle“. Deshalb gilt immer: Global + Privat ≤ Alle.
// · Geld: Der Filter schränkt nur ein, WELCHE Zeilen eine Route zeigt. Er
//   rechnet keinen Umsatz neu. Kopfzahlen aus der Umsatz-Quelle
//   (fiaon-umsatz-quelle.ts / umsatzBausteine) bleiben ungefiltert.
// ═══════════════════════════════════════════════════════════════════════════
import { produktkategorieSql } from "./fiaon-produktkategorie";
import { globalKundeSql } from "./fiaon-global-kunde";

export type KreisWahl = "global" | "privat";

/** Liest den Filter aus der Anfrage — nur „global“ oder „privat“, sonst null (= wie bisher, alles). */
export function kreisAus(wert: unknown): KreisWahl | null {
  const k = String(Array.isArray(wert) ? wert[0] : wert ?? "").trim().toLowerCase();
  return k === "global" || k === "privat" ? k : null;
}

/** Bedingung für eine Bestellzeile (Alias der Tabelle fiaon_applications). Ohne Kreis: "" — nichts ändert sich. */
export function kreisBestellungSql(kreis: KreisWahl | null, alias: string): string {
  if (!kreis) return "";
  const kat = produktkategorieSql(alias);
  return kreis === "global"
    ? `(${kat} = 'global')`
    : `(${alias}.ref IS NOT NULL AND ${kat} <> 'global')`;
}

/** Bedingung für eine Person (Ausdruck wie „pm.person_id“). Ohne Kreis: "" — nichts ändert sich. */
export function kreisPersonSql(kreis: KreisWahl | null, personAusdruck: string): string {
  if (!kreis) return "";
  return kreis === "global"
    ? `(${globalKundeSql(personAusdruck)})`
    : `((${personAusdruck}) IS NOT NULL AND NOT ${globalKundeSql(personAusdruck)})`;
}
