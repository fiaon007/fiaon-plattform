// ═══════════════════════════════════════════════════════════════════════════
// DIE STADT IM KUNDENPORTAL: welches Licht, welche Datei (E-699 Teil 9). Die Bühne selbst steht in pages/global-portal-buehne.tsx.
// Dieses kleine Stück lädt mit der Auftragsseite, damit das Bild schon unterwegs ist, während die Daten geholt werden.
// ═══════════════════════════════════════════════════════════════════════════
export type Licht = "morgen" | "tag" | "abend";
const STAND = 1;   // neue Bilder unter altem Namen: Zahl erhöhen
/** Zu diesem Licht gibt es schon die Kamerafahrt (stadt-<licht>.mp4 und -h.mp4). Ohne Eintrag bleibt es beim Standbild, und niemand fragt danach. */
export const STADT_FILME: readonly Licht[] = [];
export const STADT_TELEFON = "(max-width: 600px)";
export const STADT_MASSE = "max(100vw, 1180px)";

/** Das Licht folgt der Uhr des Kunden, wie der Gruß: „Guten Morgen“, „Guten Tag“, „Guten Abend“. */
export const lichtJetzt = (): Licht => { const h = new Date().getHours(); return h < 11 ? "morgen" : h < 18 ? "tag" : "abend"; };
/** Die Farbe ganz oben im Bild: Die Adressleiste des Telefons geht darin auf. */
export const STADT_HIMMEL: Record<Licht, string> = { morgen: "#183f8f", tag: "#1849a6", abend: "#102c79" };
export const stadtPfad = (licht: Licht, was: string) => `/buero/stadt-${licht}${was}?v=${STAND}`;
/** Die Auswahl für <source> (Telefon, hoch) und <img> (breit). */
export const stadtAuswahl = (licht: Licht, telefon: boolean) => telefon
  ? `${stadtPfad(licht, "-h-s.webp")} 780w, ${stadtPfad(licht, "-h.webp")} 1170w`
  : `${stadtPfad(licht, "-s.webp")} 1440w, ${stadtPfad(licht, ".webp")} 2400w`;

/** Holt das Bild der Übersicht vorab, mit derselben Auswahl wie die Bühne. Der Browser nimmt es dann aus seinem Speicher. */
export function stadtVorladen() {
  try {
    const telefon = window.matchMedia(STADT_TELEFON).matches;
    const bild = new Image();
    (bild as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "high";
    bild.sizes = telefon ? "100vw" : STADT_MASSE;
    bild.srcset = stadtAuswahl(lichtJetzt(), telefon);
  } catch { /* ohne Vorladen kommt das Bild mit der Bühne */ }
}
