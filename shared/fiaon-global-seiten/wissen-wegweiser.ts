// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — VON DER ÜBERSICHT „WISSEN“ ZU BRANCHEN UND LEISTUNGEN (01.01.2027, E-700)
//
// Ausfall: Die Branchen-Seiten, „Über uns“ und die Übersicht der Leistungen hatten höchstens zwei Links aus dem Inhalt
// anderer Seiten (Messung aller Adressen vom 01.01.2027). Seiten mit so wenigen Wegen holen Suchmaschinen selten ab.
// Ursache: Aus dem Wissen, der am häufigsten geholten Übersicht, führte kein Weg zu ihnen.
// Fix: zwei Karten-Reihen am Ende der Übersicht (vorhandener Baustein „karten“ mit Link). Kein neuer Text: Name und Zeile
// jeder Karte kommen aus dem Verzeichnis der Leistungen (shared/fiaon-felder/register) oder aus dem Menü
// (shared/fiaon-global-menue) — dieselben Worte, die dort schon stehen.
// Bewusst KEIN Baustein „verzeichnis“: Die Überschriften der Verzeichnisse sind die Stationen im ersten Bild der Übersicht
// (Auftakt, höchstens zehn) — zwei weitere hätten das erste Bild verändert (scripts/pruef-auftakt.ts).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock } from "./typen";
import { verzeichnisIn } from "../fiaon-felder/register-en";
import { globalMenuePunkt } from "../fiaon-global-menue";
import { globalEnPfad } from "../fiaon-global-pfade";

type Sprache = "de" | "en";
type Karte = { titel: string; text: string; pfad: string };
const pfadIn = (de: string, sp: Sprache): string => (sp === "en" ? globalEnPfad(de) : de);

/** Die Karte einer Leistungsseite: Name und Zeile aus dem Verzeichnis der Leistungen. */
function leistung(slug: string, sp: Sprache): Karte {
  const f = verzeichnisIn(sp).feld(slug);
  return { titel: f.name, text: f.zeile, pfad: pfadIn(`/business/${slug}`, sp) };
}

/** Die Karte einer Seite aus dem Menü: Titel und Zeile des Menüs (die Zeile bekommt ihren Punkt, wie die Zeilen der Leistungen). */
function ausMenue(pfad: string, sp: Sprache): Karte {
  const m = globalMenuePunkt(pfad);
  if (!m) throw new Error(`Wegweiser der Übersicht „Wissen“: ${pfad} steht nicht im Menü`);
  const t = sp === "en" ? m.en : m;
  return { titel: t.titel, text: `${t.text}.`, pfad: pfadIn(pfad, sp) };
}

/** Die zwei Karten-Reihen, deutsch oder englisch — gleicher Aufbau in beiden Sprachen. */
export function wissenWegweiser(sp: Sprache): GlobalBlock[] {
  const en = sp === "en";
  return [
    {
      typ: "karten", id: "branchen", h2: en ? "By sector" : "Nach Branche", spalten: 3,
      karten: [leistung("handel", sp), leistung("industrie", sp), leistung("handwerk", sp), leistung("software", sp), ausMenue("/business/bau-immobilien", sp)],
    },
    {
      typ: "karten", id: "leistungsseiten", h2: en ? "Services and company" : "Leistungen und Unternehmen", spalten: 2,
      karten: [ausMenue("/business/leistungen", sp), leistung("businessplan-e2-visum", sp), leistung("ueber-uns", sp), ausMenue("/business/was-ist-fiaon-global", sp)],
    },
  ];
}
