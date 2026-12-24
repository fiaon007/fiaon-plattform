/**
 * Porträts unter client/public/portraits/<kuerzel>.jpg (E-288).
 *
 * - Stand je Bild: Die Dateien liegen 30 Tage im Browser-Speicher (server/vite.ts) — ein neues Bild
 *   unter altem Namen bekommt deshalb ?v=<Stand>, sonst sähen Besucher noch wochenlang das alte.
 * - KI-Kennzeichnung (Art. 50 Abs. 4 KI-VO): Ein realistisches, mit KI erzeugtes Bild einer echten
 *   Person trägt am Bild den Hinweis „Porträt mit KI erstellt“.
 *
 * 05.10.2026: Justins neues Website-Porträt („Charakter-Nahaufnahme“, aus seinen echten Fotos mit KI
 * erzeugt, von ihm ausgewählt) ersetzt das alte Büro-Foto vollständig.
 *
 * 25.11.2026 (E-530): Dasselbe Porträt trägt die KI-Kennzeichnung jetzt auch maschinenlesbar in der Datei — XMP mit dem
 * IPTC-Feld Digital Source Type „trainedAlgorithmicMedia“ (mit KI erzeugt) und der Bildbeschreibung samt Hinweis. Die Pixel
 * sind unverändert; der neue Stand sorgt nur dafür, dass Suchmaschinen und Browser die gekennzeichnete Datei holen.
 *
 * 24.12.2026 (E-645, Justin: „die Bilder der Mitarbeiter im einheitlichen Stil“): Alle Porträts tragen jetzt denselben
 * Navy-Studio-Grund, denselben Ausschnitt (Augen auf 39 % der Höhe, Gesicht 44 % der Breite) und dieselbe Farbstimmung.
 * Die Personen sind dieselben Aufnahmen wie vorher; getauscht ist nur der Hintergrund (auf dem Mac freigestellt, nichts neu
 * erzeugt). Justins Datei trägt weiter die XMP-Kennzeichnung. Werkzeug: FIAON/10_Nacharbeit/werkzeuge/team-portraits.
 */
/** Stand aller Porträts; ein einzelnes Bild mit eigenem Stand steht in STAND. */
const STAND_ALLE = "2026-12-24";
const STAND: Record<string, string> = {};
const KI: Record<string, true> = { justin: true };
const ALT: Record<string, { de: string; en: string }> = {
  justin: { de: "Justin Schwarzott, Gründer von FIAON", en: "Justin Schwarzott, founder of FIAON" },
};

export const KI_PORTRAIT_HINWEIS = { de: "Porträt mit KI erstellt", en: "Portrait created with AI" } as const;

export function portraitUrl(kuerzel: string): string {
  return `/portraits/${kuerzel}.jpg?v=${STAND[kuerzel] ?? STAND_ALLE}`;
}

/**
 * Wer im Haus ein einheitliches Porträt hat — erkannt am vollen Namen. Portal und Akte kennen nur das Konto eines Mitarbeiters;
 * dort lag bisher ein selbst hochgeladenes Bild (jedes anders) oder nur ein Anfangsbuchstabe. Seit E-645 zeigt das Klienten-Portal
 * für diese Namen das Hausporträt: dieselbe Person, derselbe Stil wie auf der Website.
 */
const HAUS_PORTRAIT: Record<string, string> = {
  "justin schwarzott": "justin", "florentine lombardi": "florentine", "daniel stripling": "daniel", "diana zeller": "diana",
  "lucas böhnert": "lucas", "angelique laukert": "angelique", "viktoria reichert": "viktoria", "hans-jürgen gerhold": "hans-juergen",
};
export function hausPortraitFuer(name: string | null | undefined): string | null {
  return HAUS_PORTRAIT[String(name ?? "").trim().toLowerCase().replace(/\s+/g, " ")] ?? null;
}

export function portraitMitKi(kuerzel: string): boolean {
  return KI[kuerzel] === true;
}

export function portraitAlt(kuerzel: string, name: string, sprache: "de" | "en" = "de"): string {
  return ALT[kuerzel]?.[sprache] ?? name;
}
