// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE 51 US-STAATEN: DAS DATENMODELL (23.12.2026, E-629)
//
// Justin (23.12.2026): „schreibe zu JEDEN Bundesstaat eine Vor und Nachteile liste - verlinke alles“.
//
// ── WIE ES GEBAUT IST ─────────────────────────────────────────────────────
//   daten/<code>.json   je Staat eine Datei mit den geprüften Fakten (amtliche Quelle je Feld), Vor- und Nachteilen, Fragen
//   liste-daten.ts      GENERIERT daraus (scripts/us-staaten-erzeugen.ts): die wenigen Felder, die auch andere Seiten brauchen
//   liste.ts            Adressen, Titel, Beschreibungen, Ränge — klein, darf in den Browser
//   seite.ts            baut aus EINEM Datensatz die Seite (deutsch und englisch, dieselbe Funktion)
//   uebersicht.ts       /business/bundesstaaten — Karte, Ranglisten, alle Staaten
//   alle.ts             alle Datensätze und Seiten — NUR Server und Prüfstände (zu groß für den Browser)
// Der Browser lädt auf einer Staatsseite nur den Datensatz dieses einen Staats (client/src/lib/us-staat-laden.ts).
//
// FIAON gründet in Delaware, Florida und Wyoming (shared/fiaon-global-bundesstaaten.ts). Diese drei behalten ihre eigenen
// Seiten (staaten.ts) und stehen hier nur für Übersicht, Vergleich und ihre Vor- und Nachteile.
// ═══════════════════════════════════════════════════════════════════════════

export type StaatSprache = "de" | "en";
export type Turnus = "jaehrlich" | "alle_zwei_jahre" | "alle_zehn_jahre" | "keine";

export interface StaatFrage { f_de: string; a_de: string; f_en: string; a_en: string }
export interface StaatListe { de: string[]; en: string[] }

/** Ein Staat, wie er in daten/<code>.json steht. */
export interface StaatDaten {
  code: string; name_de: string; name_en: string; slug: string;
  /** Gebühr des Staats für die Gründung einer LLC (Online-Weg, wo es ihn gibt). */
  gruendung: { usd: number; detail_de: string; detail_en: string; url: string };
  /** Was eine kleine LLC mindestens wiederkehrend an den Staat zahlt. */
  laufend: { usd: number; turnus: Turnus; name: string; frist_de: string; frist_en: string; verzug_de: string; verzug_en: string; url: string };
  /** Zusätzliche Registrierung einer LLC aus einem anderen Staat (foreign qualification). */
  ausland: { usd: number; /** Laufende Gebühr der registrierten Gesellschaft, falls sie von `laufend.usd` abweicht. */ laufend?: number; name: string; url: string };
  express: { ja: boolean; de: string; en: string; url?: string };
  veroeffentlichung: { pflicht: boolean; de: string; en: string; url?: string };
  register: { inhaber: "ja" | "nein" | "teilweise"; de: string; en: string; url?: string };
  steuer: {
    koerperschaft: { kurz_de: string; kurz_en: string; de: string; en: string; url: string };
    eigene: { ja: boolean; de: string; en: string; url?: string };
    einkommen: { kurz_de: string; kurz_en: string; url: string };
    umsatz: { kurz_de: string; kurz_en: string; schnitt_de: string; schnitt_en: string; url: string };
  };
  wirtschaft: { de: string; en: string; url: string }[];
  vorteile: StaatListe; nachteile: StaatListe; passt: StaatListe; passt_weniger: StaatListe;
  besonderheit: { titel_de: string; titel_en: string; de: string; en: string };
  fragen: StaatFrage[];
  quellen: { titel: string; titel_en: string; url: string }[];
}

/** Die kleinen Felder für Übersicht, Vergleich, Verweise — generiert (liste-daten.ts). */
export interface StaatKurz {
  code: string; de: string; en: string; slug: string;
  gruendung: number; laufend: number; turnus: Turnus; ausland: number;
  /** Kurzform der Steuersätze; `null` = der Staat erhebt sie nicht. */
  kst: { de: string; en: string } | null; est: { de: string; en: string } | null; ust: { de: string; en: string } | null;
  inhaber: "ja" | "nein" | "teilweise"; veroeffentlichung: boolean;
  /** Der erste Vor- und Nachteil — für die Übersicht. */
  plus: { de: string; en: string }; minus: { de: string; en: string };
}
