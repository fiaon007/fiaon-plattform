// ═══════════════════════════════════════════════════════════════════════════
// DIE STEUERUNG ZWISCHEN SEITENKOPF UND KARTENBÜHNE (E-542 Bau-3, A1, 03.12.2026)
//
// Der Seitenkopf (useAuftakt.ts) liegt im Seiten-Bündel und entscheidet, WANN es losgeht. Die Bühne mit Karte und Uhr
// (AuftaktBuehne.tsx) kommt als eigener Bündel-Teil nach. Beide teilen sich diese kleine Steuerung — wie held-steuer.ts auf der
// Startseite. Nichts davon löst ein neues React-Bild aus.
// ═══════════════════════════════════════════════════════════════════════════

/** Ablauf in Sekunden ab dem Augenblick data-at="1". Die Gegenstände lesen --at-g (Stilblatt), die Karte die Zeiten in szenen-zeiten.ts. */
export const AUFTAKT_ZEIT = {
  /** Einsatz des Gegenstands (= --at-g im Stilblatt). */
  GEGENSTAND: 1.9,
  GEGENSTAND_KURZ: 0.15,
  /** Dann steht alles: data-at-fertig (Merker für Prüfungen und Fotos). */
  FERTIG: 3.9,
  FERTIG_KURZ: 1.9,
  /** Kommt die Bühne später als so viele Sekunden nach dem Start, steht sie gleich im Endbild und blendet nur ein. */
  BUEHNE_SPAETESTENS: 1.3,
} as const;

/** Eine Spalte (Text oben, Bühne darunter) — dieselbe Abfrage steht in styles/global-auftakt.css und im Raster von global-seiten.css. */
export const AUFTAKT_EINSPALTIG = "(max-width: 1020px)";

export interface AuftaktSteuer {
  /** Der Auftakt hat begonnen (data-at="1") oder steht schon im Endbild. */
  los: boolean;
  /** Kurzfassung (≈ 1,2 s): wer neu lädt, zurückkommt, von fiaon.com kommt oder hier schon einen Auftakt sah. */
  kurz: boolean;
  /** Wann es losging (performance.now()). */
  startZeit: number;
  /** Alles steht (Ende, „weniger Bewegung“, Druck, Tastatur). */
  fertig: boolean;
  /** Von der Bühne eingetragen: startet ihre Uhr. */
  starte: () => void;
  /** Von der Bühne eingetragen: sofort das Endbild. */
  springeZumEnde: () => void;
  /** Von der Bühne eingetragen (A6): Uhr anhalten, solange der Einwilligungs-Hinweis hochkant über dem Platz liegt — und weiter. */
  halt: () => void;
  weiter: () => void;
}

export const neueAuftaktSteuer = (): AuftaktSteuer => ({ los: false, kurz: false, startZeit: 0, fertig: false, starte: () => {}, springeZumEnde: () => {}, halt: () => {}, weiter: () => {} });
