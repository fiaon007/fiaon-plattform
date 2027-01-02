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

const GLOBAL = new Set<string>([...Object.keys(GLOBAL_EN_PFADE), ...Object.values(GLOBAL_EN_PFADE)]);
/** Öffentliche Seiten, die in keiner der beiden Adresslisten stehen. */
const WEITERE = /^\/($|en$|start$|karte-sichern$|antrag(-neu)?$|login$|passwort-vergessen$|abo-kuendigen$|agb(\/|$)|termin(\/|$)|justin$|ratgeber(\/|$)|zahlung\/|business\/(start$|lp\/|wissen(\/|$))|en\/business\/(start$|knowledge(\/|$)))/;
/** Anmeldungen und persönliche Links im gemeinsamen Eingang (styles/eingang.css): eigener Grund, eigene Schrift, kein Hintergrundfilm. */
const EINGANG = /^\/(app\/login|nummer-aktualisieren|(zugang|unterlagen|abmelden|app\/unterschrift|mitarbeiter\/abschluss)\/[^/]+|datenraum\/(zugang|raum)|business\/(login|passwort-vergessen|zugang|konto)|en\/business\/(login|forgot-password|access|account))$/;
/** Das Kundenportal von FIAON Global mit jeder Auftragsnummer (styles/global-buero.css): dasselbe. */
const PORTAL = /^\/(en\/)?business\/auftrag(\/|$)/;

/** Kundenbereiche, die zum Teil in der Suchmaschinen-Tabelle stehen (mit noindex): Sie brauchen beides. */
const INNEN = /^\/(app|mein-bereich|banking|demo|als-kunde|bonitaet-service|vereinbarung|scp-datenraum)(\/|$)/;

/**
 * Der Prüfungs- und Angebotsweg (persönliche Links, 02.01.2027): eigener, deckender Grund. Der Hintergrundfilm war dort auf keiner von 35 Seiten
 * zu sehen und lud trotzdem, am Telefon 460 KB. Seine Schriften holt dieser Weg im bisherigen Kleid weiter nach (client/src/lib/zusatz-schriften.ts).
 */
const WEG = /^\/business\/(angebot|pruefung|vorfuehrung)\//;

const norm = (pfad: string): string => (pfad.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();

export const istWeg = (pfad: string): boolean => WEG.test(norm(pfad));

export function istOeffentlich(pfad: string): boolean {
  const p = norm(pfad);
  return EINGANG.test(p) || PORTAL.test(p) || WEG.test(p) || (!INNEN.test(p) && (WEITERE.test(p) || GLOBAL.has(p) || !!seoSprachpaar(p)));
}

/** Öffentliche Seiten, deren Seitenkörper in „Inter“ steht: /start (bleibt, wie sie ist). Seit dem 02.01.2027 tragen auch die Leistungsseiten die Hausschrift. */
const ANDERE_SCHRIFT = /^\/(start|karte-sichern)$/;

/**
 * Trägt die ganze Seite „FIAON Inter“? Dann steht „fi-haus“ an <html> (Server: fiaon-seiten-seo.ts, Browser: App.tsx), und auch der
 * Seitenkörper nutzt diese Schrift (styles/schriften.css). Sonst holte der Browser für seine unsichtbare Grundzeile „Inter“ dazu (46 KB).
 */
export const hausSchrift = (pfad: string): boolean => istOeffentlich(pfad) && !istWeg(pfad) && !ANDERE_SCHRIFT.test(norm(pfad));
