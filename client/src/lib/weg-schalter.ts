// WELCHES KLEID TRÄGT DER PRÜFUNGS- UND ANGEBOTSWEG? (E-699, 02.01.2027)
//
// Solange der Schalter auf false steht, sehen Kunden das bisherige Kleid und laden kein Byte des neuen. Ansehen: ?kleid=fein an die Adresse
// hängen, es gilt dann in diesem Fenster bis zum Schließen; zurück mit ?kleid=alt. (Der Name „ansicht“ ist auf diesem Weg schon vergeben:
// ?ansicht=alles zeigt die ganze Seite statt der geführten Schritte.)
// Diese Datei steckt im Haupt-Skript (lib/zusatz-schriften.ts fragt sie) und bleibt darum klein. Die Stile lädt lib/weg-kleid.ts.
// Beim Umschalten für alle zusammen ändern: den Schalter hier, `hausSchrift` in shared/fiaon-oeffentlich.ts und scripts/pruef-weg-kleid.ts.

export const FEINER_WEG_FUER_ALLE: boolean = false;
const MERKER = "fiaon_weg_kleid";

function gewuenscht(): boolean {
  if (typeof window === "undefined") return FEINER_WEG_FUER_ALLE;
  const ausAdresse = new URLSearchParams(window.location.search).get("kleid");
  const wunsch = ausAdresse === "fein" || ausAdresse === "alt" ? ausAdresse : null;
  let gilt: string | null = wunsch;
  try {
    if (wunsch) sessionStorage.setItem(MERKER, wunsch);
    gilt = sessionStorage.getItem(MERKER);
  } catch { /* Speicher gesperrt (privates Fenster): Es gilt nur die Adresse. */ }
  return gilt ? gilt === "fein" : FEINER_WEG_FUER_ALLE;
}

/** Einmal je Laden entschieden: So wechselt das Kleid nie mitten im Weg. */
export const WEG_FEIN: boolean = gewuenscht();
