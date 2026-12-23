// BERATUNGSFELDER — ADRESSEN (E-635). Die Paare deutsch/englisch stehen in shared/fiaon-global-pfade.ts (eine Quelle).
// Diese Datei ist bewusst klein: App.tsx liest sie im Hauptbündel, um die Leistungsseiten von den Registerseiten zu trennen.
import { GLOBAL_DE_PFADE, globalEnPfad } from "../fiaon-global-pfade";

export type FeldSprache = "de" | "en";
/** Die Übersicht „Leistungen“ ist eine eigene Ansicht, keine Leistungsseite. */
export const FELD_UEBERSICHT = "leistungen";
/** Alle Kennungen (= letzter Teil der deutschen Adresse). scripts/pruef-felder.ts gleicht die Liste mit dem Verzeichnis ab. */
export const FELD_SLUGS = [
  "us-firmengruendung", "firmenkarten-kapital", "us-gesellschaft-uebernehmen", "gesellschaften-international", "us-marke", "fahrplan-usa", "markteintritt-deutschland-schweiz",
  "mitarbeiter-usa", "businessplan-e2-visum", "firmenfinanzierung", "investorenunterlagen", "foerdermittel", "zahlungsverkehr", "us-pflichten", "geschaeftspartner-pruefen",
  "standortbestimmung", "strategie-mandat", "finanzleitung-auf-zeit", "kosten-check", "nachfolge", "firmenkauf", "ki-im-unternehmen", "website-us-nummer",
  "so-arbeiten-wir", "ueber-uns", "erstgespraech", "fuer-steuerberater", "handwerk", "handel", "industrie", "software",
] as const;
const MENGE = new Set<string>([...FELD_SLUGS, FELD_UEBERSICHT]);
export const feldPfad = (slug: string, sprache: FeldSprache): string => (sprache === "en" ? globalEnPfad(`/business/${slug}`) : `/business/${slug}`);
/** Alle Adressen der Leistungsseiten samt Übersicht, deutsch oder englisch. */
export const feldPfade = (sprache: FeldSprache): string[] => [FELD_UEBERSICHT, ...FELD_SLUGS].map((s) => feldPfad(s, sprache));
/** Adresse ohne Anhang und ohne Schrägstrich am Ende. */
export const feldNormPfad = (pfad: string): string => pfad.replace(/[?#].*$/, "").replace(/(.)\/+$/, "$1");
/** Gehört die Adresse zu einer Leistungsseite (oder zur Übersicht)? Dann Kennung und Sprache, sonst null. */
export function feldAusPfad(pfad: string): { slug: string; sprache: FeldSprache } | null {
  const p = pfad.replace(/[?#].*$/, "").replace(/(.)\/+$/, "$1"); const en = p.startsWith("/en/"); const de = en ? GLOBAL_DE_PFADE[p] : p;
  if (!de || !de.startsWith("/business/")) return null;
  const slug = de.slice("/business/".length);
  return MENGE.has(slug) ? { slug, sprache: en ? "en" : "de" } : null;
}
