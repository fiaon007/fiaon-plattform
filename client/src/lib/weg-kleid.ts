// DAS FEINE KLEID DES PRÜFUNGS- UND ANGEBOTSWEGS (E-699, 02.01.2027)
//
// Die geführte Prüfung, der Prüfungsraum und alle Angebotsseiten bekommen dasselbe Maß wie die übrige Website. Worte, Beträge, Verträge und
// Abläufe bleiben gleich, nur das Kleid ist neu. Wer es sieht, entscheidet lib/weg-schalter.ts.
import { useEffect, useLayoutEffect, useState } from "react";
import { WEG_FEIN } from "@/lib/weg-schalter";

export { WEG_FEIN };

let da = !WEG_FEIN;
const stile: Promise<void> = WEG_FEIN ? import("@/styles/weg/weg.css").then(() => undefined, () => undefined).then(() => { da = true; }) : Promise.resolve();

let traeger = 0; // Seiten stecken ineinander (Ladebild, Vorführung): Erst die letzte zieht das Kleid wieder aus.
/**
 * Zieht der Seite das Kleid an (id="weg" am <html>, damit auch der Vertragsleser darunter fällt, der direkt am Seitenkörper hängt) und sagt,
 * ob gezeigt werden darf: im bisherigen Kleid immer, im feinen, sobald die Stile da sind.
 */
export function useWegKleid(): boolean {
  const [bereit, setBereit] = useState(da);
  useLayoutEffect(() => {
    if (!WEG_FEIN) return;
    const d = document.documentElement; traeger += 1; d.id = "weg";
    return () => { traeger -= 1; if (!traeger && d.id === "weg") d.removeAttribute("id"); };
  }, []);
  useEffect(() => { let weg = false; if (!bereit) void stile.then(() => { if (!weg) setBereit(true); }); return () => { weg = true; }; }, [bereit]);
  return bereit;
}
