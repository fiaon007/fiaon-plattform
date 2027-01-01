// ═══════════════════════════════════════════════════════════════════════════
// KARTE UND DATEN DER 51 STAATEN FÜR ANDERE SEITEN (E-634, 23.12.2026)
// Redaktionen, Hochschulen und Blogs dürfen Karte und Tabelle mit Quelle verwenden. Hier stehen Adressen, Wortlaut, Zitat und der
// Code zum Einbauen — für den Browser, das Vorab-HTML und den Datenblock „Dataset“. Bild und Tabelle entstehen aus denselben
// Datensätzen wie die Staatsseiten (scripts/us-staaten-erzeugen.ts, scripts/us-staaten-karte-bild.ts).
// Im Code steht der Link offen sichtbar unter dem Bild und heißt nur „FIAON Global“: kein Suchwort, nichts Verstecktes.
// ═══════════════════════════════════════════════════════════════════════════
import { STAATEN_GEPRUEFT, STAATEN_UEBERSICHT, type StaatSprache } from "./liste";

const BASIS = "https://fiaon.com";
export const EINBETTEN_BILD = { de: "/daten/karte-llc-gebuehren-us-bundesstaaten.png", en: "/daten/map-llc-fees-us-states.png" } as const;
export const EINBETTEN_CSV = "/daten/us-bundesstaaten-llc-2027.csv";
export const EINBETTEN_MASS = { breit: 1600, hoch: 1240 } as const;

export const EINBETTEN_WORTE = {
  de: {
    name: "Was eine LLC in jedem US-Bundesstaat kostet",
    alt: "Karte der 50 US-Bundesstaaten und Washington, D.C.: Gebühr für die Gründung einer LLC je Staat, Farbe nach der jährlichen Gebühr",
    text: "Sie schreiben über Gründungen in den USA oder unterrichten dazu? Übernehmen Sie Karte und Tabelle, mit Quelle.",
    inhalt: ["Gründungsgebühr und laufende Gebühr aller 50 Staaten und D.C.", "Körperschaftsteuer, Einkommensteuer und Sales Tax", "Amtliche Quelle zu jeder Gebühr"],
    kopieren: "Code kopieren", kopiert: "Code kopiert", markiert: "Code markiert – bitte von Hand kopieren", bild: "Bild öffnen", tabelle: "Tabelle (CSV)",
    codeName: "Code zum Einbauen", quelle: "Quelle", zitat: "So zitieren Sie", angaben: "PNG 1600 × 1240 · CSV mit 51 Zeilen, Deutsch und Englisch",
    lizenz: "Verwendung mit Quellenangabe",
  },
  en: {
    name: "What an LLC costs in every US state",
    alt: "Map of the 50 US states and Washington, D.C.: fee for forming an LLC in each state, coloured by the annual fee",
    text: "Writing or teaching about forming a company in the US? You are welcome to use the map and the table with a source credit.",
    inhalt: ["Formation fee and recurring fee for all 50 states and D.C.", "Corporate income tax, personal income tax and sales tax", "Official source for every fee"],
    kopieren: "Copy the code", kopiert: "Code copied", markiert: "Code selected – please copy it manually", bild: "Open the image", tabelle: "Table (CSV)",
    codeName: "Code to embed", quelle: "Source", zitat: "How to cite", angaben: "PNG 1600 × 1240 · CSV with 51 rows, German and English",
    lizenz: "Use with a source credit",
  },
} as const;

export const einbettenZiel = (sp: StaatSprache): string => `${BASIS}${STAATEN_UEBERSICHT[sp]}`;

/** Der Code zum Einbauen: Bild mit Verweis auf die Übersicht, darunter die sichtbare Quellenzeile. */
export function einbettenCode(sp: StaatSprache): string {
  const w = EINBETTEN_WORTE[sp], ziel = einbettenZiel(sp);
  return [
    `<figure style="margin:0">`,
    `  <a href="${ziel}"><img src="${BASIS}${EINBETTEN_BILD[sp]}" alt="${w.alt}" width="${EINBETTEN_MASS.breit}" height="${EINBETTEN_MASS.hoch}" loading="lazy" style="width:100%;height:auto"></a>`,
    `  <figcaption>${w.quelle}: <a href="${ziel}">FIAON Global</a>, ${STAATEN_GEPRUEFT[sp]}</figcaption>`,
    `</figure>`,
  ].join("\n");
}

/** Die Zeile zum Zitieren. */
export const einbettenZitat = (sp: StaatSprache): string =>
  sp === "en"
    ? `FIAON Global, “${EINBETTEN_WORTE.en.name}”, as at ${STAATEN_GEPRUEFT.en}, ${einbettenZiel(sp)}`
    : `FIAON Global, „${EINBETTEN_WORTE.de.name}“, Stand ${STAATEN_GEPRUEFT.de}, ${einbettenZiel(sp)}`;

/** Der Datenblock „Dataset“ der Übersicht (Google Dataset Search) — ohne Angebot, ohne Preis. */
export function staatenDatensatz(sp: StaatSprache, kopf: { beschreibung: string; erschienen: string }): Record<string, unknown> {
  const url = einbettenZiel(sp), w = EINBETTEN_WORTE[sp];
  return {
    "@context": "https://schema.org", "@type": "Dataset", "@id": `${url}#daten`, url, name: w.name, description: kopf.beschreibung, inLanguage: sp,
    usageInfo: `${url}#verwenden`, dateModified: STAATEN_GEPRUEFT.iso, datePublished: kopf.erschienen,
    creator: { "@id": `${BASIS}/#fiaon-global` }, publisher: { "@id": `${BASIS}/#fiaon-global` }, isPartOf: { "@id": `${url}#seite` },
    // E-700 (01.01.2027): die Bedingung der Verwendung als Lizenz-Angabe — genau das, was der Abschnitt „Karte und Daten verwenden“ sagt
    // (übernehmen erlaubt, mit Quelle). Bewusst kein Name einer fremden Lizenz (etwa Creative Commons): Eine solche ist nicht vereinbart.
    license: { "@type": "CreativeWork", name: w.lizenz, url: `${url}#verwenden` },
    spatialCoverage: { "@type": "Country", name: "United States" }, variableMeasured: [...w.inhalt],
    image: `${BASIS}${EINBETTEN_BILD[sp]}`,
    distribution: [
      { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${BASIS}${EINBETTEN_CSV}` },
      { "@type": "DataDownload", encodingFormat: "image/png", contentUrl: `${BASIS}${EINBETTEN_BILD[sp]}` },
    ],
  };
}
