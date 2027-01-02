// Die Wörter der Presse-Bühne auf der Startseite (components/site/global/GlobalPresse.tsx). Der Server liest denselben Satz für Leser ohne
// Skript (server/lib/fiaon-startseite-vorab.ts). Die Presse-Zeile selbst steht in shared/fiaon-global-saetze.ts (PRESSE_ZEILE).
export const PRESSE_BUEHNE = {
  de: {
    satz: "Justin Schwarzott von der Londoner Unternehmensberatung FIAON ordnet ein, ab welchem US-Umsatz sich eine eigene Gesellschaft in den USA rechnet — und was Exporteure bei Zöllen beachten sollten.",
    lesen: "Artikel lesen",
    fenster: "öffnet den Artikel in einem neuen Fenster",
  },
  en: {
    satz: "Justin Schwarzott of the London consultancy FIAON explains from what level of US revenue a company of your own in the United States pays off — and what exporters should watch for with tariffs.",
    lesen: "Read the article (in German)",
    fenster: "opens the article in a new window",
  },
} as const;
