// WELCHE FASSUNG DER STARTSEITE GILT FÜR ALLE? (E-698, 02.01.2027)
//
// Ein Schalter für beide Seiten: den Browser (client/src/components/site/global/hausansicht.ts) und das HTML vom Server
// (server/lib/fiaon-startseite-vorab.ts, für Suchmaschinen und Leser ohne Skript). So zeigt Google nie etwas anderes als der Besucher.
//   false  die bisherige Seite für alle, die feine nur über fiaon.com/?ansicht=fein
//   true   die feine Seite für alle, die bisherige nur noch über fiaon.com/?ansicht=alt
// Umlegen erst nach Justins Freigabe. Beide Adressen mit ?ansicht= nennen Google immer „/“ als die eine Adresse (canonical).
export const FEINE_STARTSEITE_FUER_ALLE: boolean = false;
