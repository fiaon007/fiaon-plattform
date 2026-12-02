// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE WÖRTER DER ÜBERFAHRT (E-542, Kern, 01.12.2026)
//
// Die eine Quelle für die Wörter auf der gläsernen Urkunde und der Karte der „Überfahrt“ (Prototyp V2): je
// Bundesstaat die Kopfzeile, der Titel des Gründungsdokuments und das Unterschriftsfeld — deutsch und englisch.
// Die Namen der Staaten kommen nur lesend aus shared/fiaon-global-bundesstaaten.ts (E-465, die Staaten-Quelle).
//
// Fachlich: Titel und Feld sind die Namen der US-Formulare und stehen darum in beiden Sprachen englisch —
//   Delaware „Certificate of Formation“ / „Authorized Person“ · Florida „Articles of Organization“ /
//   „Authorized Representative“ · Wyoming „Articles of Organization“ / „Organizer“.
// Die Urkunde ist eine eigene Zeichnung: kein amtliches Formular, kein Amtssiegel. Name und Person sind Platzhalter.
// Österreich-Seite: Siegel ohne „Unternehmensberatung“ (siegelText(sprache, "ohne-beratung"); E-439, E-488).
// ═══════════════════════════════════════════════════════════════════════════
import { BUNDESSTAATEN, STAATEN_ANGEBOTEN, type AngebotenerStaat, type Sprache } from "./fiaon-global-bundesstaaten";

interface Zweisprachig { de: string; en: string }

export interface UeberfahrtStaat {
  schluessel: AngebotenerStaat;
  /** Name des Staats — aus BUNDESSTAATEN. */
  name: string;
  /** Kopfzeile der Urkunde, z. B. „State of Delaware“. */
  kopf: Zweisprachig;
  /** Titel des Gründungsdokuments. */
  titel: Zweisprachig;
  /** Unterschriftsfeld. */
  feld: Zweisprachig;
}

const beide = (s: string): Zweisprachig => ({ de: s, en: s });
const staat = (k: AngebotenerStaat, titel: string, feld: string): UeberfahrtStaat => ({
  schluessel: k,
  name: BUNDESSTAATEN[k].name,
  kopf: beide(`State of ${BUNDESSTAATEN[k].name}`),
  titel: beide(titel),
  feld: beide(feld),
});

export const UEBERFAHRT_STAATEN: Readonly<Record<AngebotenerStaat, UeberfahrtStaat>> = {
  delaware: staat("delaware", "Certificate of Formation", "Authorized Person"),
  florida: staat("florida", "Articles of Organization", "Authorized Representative"),
  wyoming: staat("wyoming", "Articles of Organization", "Organizer"),
};

/** Die Staaten in der Reihenfolge der Wahl (wie STAATEN_ANGEBOTEN). */
export const UEBERFAHRT_STAATEN_REIHE: readonly UeberfahrtStaat[] = STAATEN_ANGEBOTEN.map((k) => UEBERFAHRT_STAATEN[k]);

/** Die festen Wörter der Urkunde. */
export const URKUNDE_WOERTER: Readonly<Record<Sprache, { art: string; nameLabel: string; name: string; person: string }>> = {
  de: { art: "Limited Liability Company", nameLabel: "Name of Company", name: "IHRE FIRMA LLC", person: "Ihr Name" },
  en: { art: "Limited Liability Company", nameLabel: "Name of Company", name: "YOUR COMPANY LLC", person: "Your name" },
};

/** Der Ring des Siegels. Beide Fassungen sind gleich lang, damit der Ring geschlossen wirkt. */
export const SIEGEL_TEXTE: Readonly<Record<Sprache, { fiaon: string; ohneBeratung: string }>> = {
  de: { fiaon: "FIAON GLOBAL · UNTERNEHMENSBERATUNG · LONDON ·", ohneBeratung: "FIAON GLOBAL · LONDON · FIAON GLOBAL · LONDON ·" },
  en: { fiaon: "FIAON GLOBAL · BUSINESS CONSULTANCY · LONDON ·", ohneBeratung: "FIAON GLOBAL · LONDON · FIAON GLOBAL · LONDON ·" },
};

export type SiegelArt = "fiaon" | "ohne-beratung";
export const siegelText = (sprache: Sprache, art: SiegelArt = "fiaon"): string =>
  art === "ohne-beratung" ? SIEGEL_TEXTE[sprache].ohneBeratung : SIEGEL_TEXTE[sprache].fiaon;

/** Die Wörter der Karte: Städte (Schlüssel wie ORTE im Kartenkern) und das Meer. */
export const KARTEN_WOERTER: Readonly<Record<Sprache, { orte: Readonly<Record<"frankfurt" | "muenchen" | "zuerich" | "wien" | "london" | "miami" | "dover" | "tallahassee" | "cheyenne", string>>; atlantik: string }>> = {
  de: {
    orte: { frankfurt: "Frankfurt", muenchen: "München", zuerich: "Zürich", wien: "Wien", london: "London", miami: "Miami", dover: "Dover", tallahassee: "Tallahassee", cheyenne: "Cheyenne" },
    atlantik: "Atlantik",
  },
  en: {
    orte: { frankfurt: "Frankfurt", muenchen: "Munich", zuerich: "Zurich", wien: "Vienna", london: "London", miami: "Miami", dover: "Dover", tallahassee: "Tallahassee", cheyenne: "Cheyenne" },
    atlantik: "Atlantic",
  },
};

/** Alle Wörter einer Urkunde für einen Staat — passt direkt auf die Eigenschaften von <Urkunde>. */
export function urkundeWoerter(k: AngebotenerStaat, sprache: Sprache, siegel: SiegelArt = "fiaon") {
  const s = UEBERFAHRT_STAATEN[k], w = URKUNDE_WOERTER[sprache];
  return {
    staat: s.kopf[sprache], art: w.art, titel: s.titel[sprache], nameLabel: w.nameLabel, name: w.name,
    feld: s.feld[sprache], feldWert: w.person, siegelText: siegelText(sprache, siegel),
  };
}
