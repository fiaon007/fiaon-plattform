// Die Dateien der Pressemappe zum Herunterladen (E-637, 23.12.2026) — eine Liste für /business/presse, /en/business/press und die
// Prüfstände (pruef-global-seiten, pruef-global-en): Jede Adresse hier muss es in client/public wirklich geben.
import { portraitUrl } from "./fiaon-portraits";

const BASIS = "https://fiaon.com";
export const PRESSE_DATEIEN = {
  portraet: `${BASIS}${portraitUrl("justin")}`,
  logoHell: `${BASIS}/marke/fiaon-global-logo-navy-auf-weiss.png`,
  logoDunkel: `${BASIS}/marke/fiaon-global-logo-weiss-auf-navy.png`,
} as const;

/** Der Weg der Datei in client/public (ohne Fassung hinter dem Fragezeichen) — null, wenn die Adresse nicht zur Pressemappe gehört. */
export function presseDatei(url: string): string | null {
  return (Object.values(PRESSE_DATEIEN) as string[]).includes(url) ? url.slice(BASIS.length).split("?")[0] : null;
}
