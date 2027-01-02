// ═══════════════════════════════════════════════════════════════════════════
// SCHRIFTEN FÜR INTERNE BEREICHE UND KUNDENBEREICHE (01.01.2027, E-699)
//
// Outfit, JetBrains Mono und Fraunces (Office, Chefbüro, /app, /mein-bereich, /banking) und Newsreader kursiv (Portal und Angebote von
// FIAON Global) liegen noch bei Google. Bisher holte das Haupt-Stilblatt sie für JEDE Seite, und die Seite wartete darauf.
// Jetzt lädt sie nur, wer sie braucht, und ohne etwas aufzuhalten. Auf öffentlichen Seiten geht kein Abruf an Google.
// Der Prüfungs- und Angebotsweg braucht sie nur noch im bisherigen Kleid (lib/weg-schalter.ts).
// Was öffentlich ist, sagt shared/fiaon-oeffentlich.ts. Prüfstand: scripts/pruef-schriften.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { istOeffentlich, istWeg } from "@shared/fiaon-oeffentlich";
import { WEG_FEIN } from "@/lib/weg-schalter";

const ABRUF = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700"
  + "&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Newsreader:ital,opsz,wght@1,6..72,300;1,6..72,400&display=swap";

let geladen = false;
export function zusatzSchriften(pfad: string): void {
  if (geladen || typeof document === "undefined" || (istOeffentlich(pfad) && (WEG_FEIN || !istWeg(pfad)))) return;
  geladen = true;
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = ABRUF;
  document.head.appendChild(l);
}
