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
const STAND_ALLE = "2026-12-24-2";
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
 * Hängt den Stand der Porträts an eine Bild-Adresse, die nicht unter /portraits liegt (die Team-Bilder der Leistungsseiten
 * unter /felder). Die Dateien werden 30 Tage zwischengespeichert; ohne Stand sähe ein Besucher nach einem Tausch so lange das alte Bild.
 */
export function mitPortraitStand(adresse: string): string {
  return `${adresse}?v=${STAND_ALLE}`;
}

/**
 * Wer im Haus ein einheitliches Porträt hat — erkannt am vollen Namen. Portal und Akte kennen nur das Konto eines Mitarbeiters;
 * dort lag bisher ein selbst hochgeladenes Bild (jedes anders) oder nur ein Anfangsbuchstabe. Seit E-645 zeigt das Klienten-Portal
 * für diese Namen das Hausporträt: dieselbe Person, derselbe Stil wie auf der Website.
 */
/** Schlüssel eines Namens: ohne Akzente und Umlaut-Punkte, klein, nur Buchstaben. So trifft auch „Lucas Boehnert“, „Hans Jürgen Gerhold“ oder ein Titel davor. */
const nameSchluessel = (n: unknown): string => String(n ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/\b(dr|prof|dipl|ing|mag)\b\.?/g, " ").replace(/[^a-z]+/g, " ").trim();
const HAUS_PORTRAIT = new Map<string, string>([
  ["justin schwarzott", "justin"], ["florentine lombardi", "florentine"], ["daniel stripling", "daniel"], ["diana zeller", "diana"],
  ["lucas bohnert", "lucas"], ["lucas boehnert", "lucas"], ["angelique laukert", "angelique"], ["viktoria reichert", "viktoria"],
  ["hans jurgen gerhold", "hans-juergen"], ["hans juergen gerhold", "hans-juergen"],
]);
export function hausPortraitFuer(name: string | null | undefined): string | null {
  return HAUS_PORTRAIT.get(nameSchluessel(name)) ?? null;
}

/** Alle Personen mit Hausporträt. Zu jeder gibt es auch portraits/klein (168 px) und portraits/mittel (344 px), geprüft in scripts/pruef-vorladen.ts. */
export const HAUS_PORTRAITS: readonly string[] = Array.from(new Set(HAUS_PORTRAIT.values()));

/**
 * Dasselbe Porträt für einen kleinen Kreis (bis 72 px): 344 Pixel breit, rund 10 statt 90 KB. Jede andere Adresse (ein selbst
 * hochgeladenes Bild) bleibt, wie sie ist.
 */
export function portraitFuerKreis<T extends string | null | undefined>(adresse: T): T | string {
  const m = /^\/portraits\/([a-z-]+)\.jpg(\?.*)?$/.exec(adresse ?? "");
  return m && HAUS_PORTRAITS.includes(m[1]) ? `/portraits/mittel/${m[1]}.webp${m[2] ?? ""}` : adresse;
}

export function portraitMitKi(kuerzel: string): boolean {
  return KI[kuerzel] === true;
}

export function portraitAlt(kuerzel: string, name: string, sprache: "de" | "en" = "de"): string {
  return ALT[kuerzel]?.[sprache] ?? name;
}
