// ═══════════════════════════════════════════════════════════════════════════
// BERATUNGSFELDER — DAS VERZEICHNIS DER 23 LEISTUNGEN (E-633, 23.12.2026)
// Menü, Übersicht, Banner der Startseite und „Verwandte Leistungen“ lesen nur diese Liste.
// ═══════════════════════════════════════════════════════════════════════════
export interface FeldGruppe { id: string; name: string; satz: string; bild: string }
export interface FeldEintrag {
  slug: string; gruppe: string;
  /** Voller Name der Leistung. */
  name: string;
  /** Kurzer Name für enge Flächen (≤ 24 Zeichen). */
  kurz: string;
  /** Ein Satz: Was Sie danach haben. */
  zeile: string;
  /** Satzteil nach „Wir …“ (Banner „Ein Satz“). */
  verb: string;
  bild: string; lage?: string; film?: string;
  /** Zweites Motiv: für Karten auf Seiten, die `bild` schon zeigen — kein Foto steht zweimal auf einer Seite (E-645). */
  zweit?: string;
  /** Hauptthema: US-Gesellschaft und US-Finanzierung. */
  haupt?: boolean;
  /** Was vor dem Livegang noch fehlt — nur intern, nie im Kundentext. */
  sperre?: "vertrag" | "hmrc" | "partnerverguetung";
}

export const GRUPPEN: FeldGruppe[] = [
  { id: "gesellschaften", name: "Internationale Gesellschaften", satz: "Gründen, übernehmen, Marken sichern.", bild: "london" },
  { id: "markteintritt", name: "Markteintritt", satz: "Aus Europa in die USA. Aus den USA nach Europa.", bild: "einfahrt" },
  { id: "finanzierung", name: "Finanzierung", satz: "In den USA und zu Hause.", bild: "mappe" },
  { id: "pruefung", name: "Prüfung und Risiko", satz: "Pflichten im Blick, Partner geprüft.", bild: "etage" },
  { id: "strategie", name: "Strategie und Führung", satz: "Wo Ihr Unternehmen steht und was als Nächstes kommt.", bild: "bruecke" },
  { id: "nachfolge", name: "Kauf, Verkauf, Nachfolge", satz: "Ein Unternehmen übergeben oder übernehmen.", bild: "werkstatt" },
  { id: "digital", name: "KI und Digitalisierung", satz: "Was eine KI übernimmt und wie US-Kunden Sie erreichen.", bild: "empfang" },
];

export const FELDER: FeldEintrag[] = [
  // E-700 (01.01.2027): Der Name ist der Linktext in Kopfmenü, Fuß, Übersicht und Tafel — er trägt das Hauptsuchwort der Seite (vorher „US-Gesellschaft gründen“).
  { slug: "us-firmengruendung", gruppe: "gesellschaften", name: "Firma in den USA gründen", kurz: "US-Gesellschaft", zeile: "Ihre eigene LLC in Delaware, Florida oder Wyoming, angemeldet und dokumentiert.", verb: "gründen Ihre US-Gesellschaft", bild: "staatshaus", lage: "80% 40%", zweit: "florida", haupt: true },
  { slug: "firmenkarten-kapital", gruppe: "finanzierung", name: "US-Finanzierung", kurz: "US-Finanzierung", zeile: "Finanzierung und Firmenkreditkarten für Ihre US-Gesellschaft, vollständig vorbereitet.", verb: "begleiten Ihre US-Finanzierung", bild: "stadt", zweit: "terrasse", film: "stadt", haupt: true },
  { slug: "us-gesellschaft-uebernehmen", gruppe: "gesellschaften", name: "Bestehende US-Gesellschaft übernehmen", kurz: "Bestehende US-LLC", zeile: "Ihre vorhandene LLC geprüft, geordnet und ab dann betreut.", verb: "bringen Ihre bestehende LLC in Ordnung", bild: "archiv", zweit: "ruhe", lage: "60% 60%", sperre: "vertrag" },
  { slug: "gesellschaften-international", gruppe: "gesellschaften", name: "Gesellschaften in weiteren Ländern", kurz: "Weitere Länder", zeile: "Großbritannien, Estland, Schweiz und die Emirate, je mit klarem Zweck.", verb: "gründen in vier weiteren Ländern", bild: "london", zweit: "tallinn", sperre: "hmrc" },
  { slug: "us-marke", gruppe: "gesellschaften", name: "Marke in den USA schützen", kurz: "US-Marke", zeile: "Ihr Name beim US-Markenamt angemeldet, durch einen zugelassenen US-Anwalt.", verb: "sichern Ihre Marke in den USA", bild: "praegung", zweit: "druck", sperre: "vertrag" },
  { slug: "fahrplan-usa", gruppe: "markteintritt", name: "Fahrplan für den Markteintritt USA", kurz: "Markteintritt USA", zeile: "Zwölf Monate auf einer Seite: Weg, Kosten, Fristen, Zuständige.", verb: "planen Ihren Markteintritt in den USA", bild: "hafen", zweit: "autobahn", sperre: "vertrag" },
  { slug: "markteintritt-deutschland-schweiz", gruppe: "markteintritt", name: "Markteintritt Deutschland und Schweiz", kurz: "Eintritt DE und CH", zeile: "Für Unternehmen aus den USA und Großbritannien, die hier verkaufen wollen.", verb: "öffnen den Weg nach Deutschland und in die Schweiz", bild: "frankfurt", zweit: "zuerich", sperre: "vertrag" },
  { slug: "mitarbeiter-usa", gruppe: "markteintritt", name: "Mitarbeiter in den USA einstellen", kurz: "Personal in den USA", zeile: "Die erste Einstellung in den USA, vom Vertrag bis zur Lohnabrechnung geordnet.", verb: "ordnen Ihre erste Einstellung in den USA", bild: "loft", zweit: "zuhause", sperre: "vertrag" },
  { slug: "businessplan-e2-visum", gruppe: "markteintritt", name: "Businessplan für das E-2-Visum", kurz: "E-2-Businessplan", zeile: "Der Geschäftsplan, den Ihr US-Einwanderungsanwalt für den Antrag braucht.", verb: "schreiben Ihren Geschäftsplan für das E-2-Visum", bild: "flugsteig", zweit: "gastraum", lage: "40% 60%", sperre: "vertrag" },
  { slug: "firmenfinanzierung", gruppe: "finanzierung", name: "Bankmappe und Firmenfinanzierung", kurz: "Bankmappe", zeile: "Eine Mappe, mit der Ihre Hausbank arbeiten kann: Zahlen, Planung, Vorhaben.", verb: "bereiten Ihre Bankmappe vor", bild: "mappe", zweit: "schalter", sperre: "vertrag" },
  { slug: "investorenunterlagen", gruppe: "finanzierung", name: "Unterlagen für Investoren", kurz: "Investoren", zeile: "Präsentation, Finanzmodell und Datenraum aus einem Guss.", verb: "bauen Ihre Unterlagen für Investoren", bild: "saal", zweit: "zettel", sperre: "vertrag" },
  { slug: "foerdermittel", gruppe: "finanzierung", name: "Fördermittel in Deutschland", kurz: "Fördermittel", zeile: "Welche Programme passen, und der Antrag dazu, bevor Sie investieren.", verb: "finden passende Fördermittel", bild: "halle", zweit: "leitungen", sperre: "vertrag" },
  { slug: "zahlungsverkehr", gruppe: "finanzierung", name: "Zahlungsverkehr und Währung", kurz: "Zahlungsverkehr", zeile: "Dollar einnehmen, Euro ausgeben und wissen, was der Tausch kostet.", verb: "ordnen Ihren Zahlungsverkehr in Dollar und Euro", bild: "muenzen", zweit: "terminal", sperre: "partnerverguetung" },
  { slug: "us-pflichten", gruppe: "pruefung", name: "Jahresbetreuung der US-Pflichten", kurz: "US-Pflichten", zeile: "Staatsgebühr, Registered Agent und US-Meldung, jedes Jahr zur Frist.", verb: "halten Ihre US-Fristen ein", bild: "nacht", zweit: "schalter" },
  { slug: "geschaeftspartner-pruefen", gruppe: "pruefung", name: "Geschäftspartner prüfen", kurz: "Partner prüfen", zeile: "Ein Bericht mit Ampel, bevor Sie zahlen, liefern oder unterzeichnen.", verb: "prüfen Ihre Geschäftspartner", bild: "etage", zweit: "container", sperre: "vertrag" },
  { slug: "standortbestimmung", gruppe: "strategie", name: "Standortbestimmung", kurz: "Standortbestimmung", zeile: "Acht Bereiche Ihres Unternehmens, eine Übersicht, drei nächste Schritte.", verb: "bestimmen Ihren Standort", bild: "theodolit", zweit: "treppe", lage: "70% 40%", sperre: "vertrag" },
  { slug: "strategie-mandat", gruppe: "strategie", name: "Strategie-Mandat", kurz: "Strategie-Mandat", zeile: "Drei Monate, drei Vorhaben, ein fester Takt.", verb: "begleiten Ihre wichtigsten Vorhaben", bild: "pass", zweit: "terrasse", sperre: "vertrag" },
  { slug: "finanzleitung-auf-zeit", gruppe: "strategie", name: "Finanzleitung oder Beirat auf Zeit", kurz: "Finanzleitung auf Zeit", zeile: "Liquidität, Zahlen und Bankgespräche, geführt für sechs Monate.", verb: "übernehmen Ihre Finanzleitung auf Zeit", bild: "bruecke", zweit: "platz", sperre: "vertrag" },
  { slug: "kosten-check", gruppe: "strategie", name: "Kosten-Check", kurz: "Kosten-Check", zeile: "Verträge, Gebühren und Beiträge: was Sie weiter zahlen und was Sie sparen können.", verb: "prüfen Ihre laufenden Kosten", bild: "belege", zweit: "leitungen", lage: "64% 50%", sperre: "vertrag" },
  { slug: "nachfolge", gruppe: "nachfolge", name: "Nachfolge und Firmenverkauf", kurz: "Nachfolge", zeile: "Vom ersten Gespräch über den Wert bis zur Übergabe der Schlüssel.", verb: "begleiten Ihre Nachfolge", bild: "werkstatt", zweit: "zuzweit", lage: "60% 70%", sperre: "vertrag" },
  { slug: "firmenkauf", gruppe: "nachfolge", name: "Firmenkauf begleiten", kurz: "Firmenkauf", zeile: "Suche, Prüfung, Kaufpreis und Finanzierung für Ihren Zukauf.", verb: "führen Sie durch den Firmenkauf", bild: "steg", zweit: "schluessel", sperre: "vertrag" },
  { slug: "ki-im-unternehmen", gruppe: "digital", name: "KI im Unternehmen", kurz: "KI im Unternehmen", zeile: "Anrufe, Belege, Angebote: was eine KI übernimmt und was bei Ihnen bleibt.", verb: "richten KI in Ihrem Unternehmen ein", bild: "empfang", zweit: "dach", lage: "60% 50%", sperre: "vertrag" },
  { slug: "website-us-nummer", gruppe: "digital", name: "Website, Domain und US-Nummer", kurz: "Website und US-Nummer", zeile: "Ihr Auftritt für US-Kunden: Seite, Adresse, Telefon.", verb: "bauen Ihren Auftritt für US-Kunden", bild: "laden", zweit: "eckladen", lage: "70% 50%" },
];

/** Seiten neben den Leistungen: Unternehmen und Branchen. Sie zählen nicht zu den dreiundzwanzig und stehen nicht im Banner. */
export const GRUPPEN_WEITERE: FeldGruppe[] = [
  { id: "unternehmen", name: "Unternehmen", satz: "Wer wir sind und wie wir arbeiten.", bild: "treppe" },
  { id: "branchen", name: "Branchen", satz: "Womit Betriebe Ihrer Art beginnen.", bild: "zahnrad" },
];
export const WEITERE: FeldEintrag[] = [
  { slug: "so-arbeiten-wir", gruppe: "unternehmen", name: "So arbeiten wir", kurz: "So arbeiten wir", zeile: "Vom ersten Gespräch zur Übergabe: fünf Stationen, ein festes Honorar.", verb: "", bild: "treppe" },
  { slug: "ueber-uns", gruppe: "unternehmen", name: "Über uns", kurz: "Über uns", zeile: "Drei Namen, eine Gesellschaft in London und alles zum Nachprüfen.", verb: "", bild: "strasse" },
  { slug: "erstgespraech", gruppe: "unternehmen", name: "Das Erstgespräch", kurz: "Erstgespräch", zeile: "Dreißig Minuten mit Tagesordnung. Sie wählen das Anliegen.", verb: "", bild: "sessel" },
  { slug: "fuer-steuerberater", gruppe: "unternehmen", name: "Für Steuerberater und Anwälte", kurz: "Für Steuerberater", zeile: "Ihr Mandant will in die USA, das Steuermandat bleibt in Ihrer Kanzlei.", verb: "", bild: "bibliothek" },
  { slug: "handwerk", gruppe: "branchen", name: "Handwerk", kurz: "Handwerk", zeile: "Volle Auftragsbücher, vorgestrecktes Material, offene Nachfolge.", verb: "", bild: "dachstuhl" },
  { slug: "handel", gruppe: "branchen", name: "Handel und E-Commerce", kurz: "Handel", zeile: "Ware, Zoll, Währung: was vom Verkauf in die USA übrig bleibt.", verb: "", bild: "lager" },
  { slug: "industrie", gruppe: "branchen", name: "Industrie und Maschinenbau", kurz: "Industrie", zeile: "Wann sich eine eigene Gesellschaft beim Kunden in den USA trägt.", verb: "", bild: "zahnrad" },
  { slug: "software", gruppe: "branchen", name: "Software und Agenturen", kurz: "Software", zeile: "US-Kunden, US-Verträge und die Frage, wie lange das Geld reicht.", verb: "", bild: "rechner" },
];
const ALLE = [...FELDER, ...WEITERE];
export const feld = (slug: string): FeldEintrag => {
  const f = ALLE.find((x) => x.slug === slug);
  if (!f) throw new Error(`Beratungsfeld „${slug}“ fehlt im Verzeichnis`);
  return f;
};
export const gruppe = (id: string): FeldGruppe => [...GRUPPEN, ...GRUPPEN_WEITERE].find((g) => g.id === id)!;
export const felderVon = (gruppeId: string): FeldEintrag[] => ALLE.filter((f) => f.gruppe === gruppeId);
/** Zahlwörter bis dreiundzwanzig — eigene Zahlen stehen im Text ausgeschrieben. */
export const FELDER_ANZAHL_WORT = "Dreiundzwanzig";
