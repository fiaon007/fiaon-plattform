// ═══════════════════════════════════════════════════════════════════════════
// IST DAS EINE ÖFFENTLICHE SEITE? IN WELCHER SCHRIFT STEHT SIE? (01.01.2027, E-699)
//
// Öffentliche Seiten tragen ihren eigenen Grund und ihre eigene Schrift. Zwei Dinge, die nur die internen Bereiche und Kundenbereiche
// brauchen, lud bis dahin trotzdem jede Seite mit:
//   · die Schriften Outfit, JetBrains Mono, Fraunces (client/src/lib/zusatz-schriften.ts),
//   · den Hintergrundfilm hinter der Anwendung (client/src/components/FiaonRaum.tsx, rund 460 KB am Handy), der dort ganz verdeckt ist.
// Im Zweifel antwortet die Funktion „nein“: Dann lädt eine Seite beides wie bisher.
// Prüfstand: scripts/pruef-schriften.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { seoSprachpaar } from "./fiaon-seo-browser/schwester";
import { GLOBAL_EN_PFADE } from "./fiaon-global-pfade";
import { feldAusPfad } from "./fiaon-felder/pfade";

const GLOBAL = new Set<string>([...Object.keys(GLOBAL_EN_PFADE), ...Object.values(GLOBAL_EN_PFADE)]);
/** Öffentliche Seiten, die in keiner der beiden Adresslisten stehen. */
const WEITERE = /^\/($|en$|start$|karte-sichern$|antrag(-neu)?$|login$|passwort-vergessen$|abo-kuendigen$|agb(\/|$)|termin(\/|$)|justin$|ratgeber(\/|$)|zahlung\/|business\/(start$|lp\/|wissen(\/|$))|en\/business\/(start$|knowledge(\/|$)))/;

/** Kundenbereiche, die zum Teil in der Suchmaschinen-Tabelle stehen (mit noindex): Sie brauchen beides. */
const INNEN = /^\/(app|mein-bereich|banking|demo|als-kunde|bonitaet-service|vereinbarung|scp-datenraum|(en\/)?business\/auftrag)(\/|$)/;

const norm = (pfad: string): string => (pfad.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();

export function istOeffentlich(pfad: string): boolean {
  const p = norm(pfad);
  return !INNEN.test(p) && (WEITERE.test(p) || GLOBAL.has(p) || !!seoSprachpaar(p));
}

/** Öffentliche Seiten, deren Seitenkörper noch in „Inter“ oder der Systemschrift steht: /start, Honorarrechner, Anzeigen-Seiten, Rechtstexte von FIAON Global. */
const ANDERE_SCHRIFT = /^\/(start|karte-sichern|(en\/)?business\/(start|lp\/.+|widerrufsbelehrung|mustervertrag))$/;

/**
 * Trägt die ganze Seite „FIAON Inter“? Dann steht „fi-haus“ an <html> (Server: fiaon-seiten-seo.ts, Browser: App.tsx), und auch der
 * Seitenkörper nutzt diese Schrift (styles/schriften.css). Sonst holte der Browser für seine unsichtbare Grundzeile „Inter“ dazu (46 KB).
 */
export const hausSchrift = (pfad: string): boolean => istOeffentlich(pfad) && !ANDERE_SCHRIFT.test(norm(pfad)) && !feldAusPfad(pfad);
