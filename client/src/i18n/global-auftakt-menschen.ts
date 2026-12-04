// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE WÖRTER ZU MENSCHEN UND BELEGEN (E-542 Bau-3, 03.12.2026)
//
// Für die Auftakte „team“, „register“, „presse“ (auftakt/gegenstaende/Menschen.tsx) und die Team-Leiste in der Gesprächskarte
// (global-seite/TeamLeiste.tsx). Hausform: „const de“, dann „const en: typeof de“. Alles andere wird geholt, nicht getippt:
// Namen und Rollen aus shared/fiaon-global-team.ts, der KI-Hinweis aus shared/fiaon-portraits.ts, Firma, Sitz und Registernummer
// aus shared/fiaon-firma.ts, „Auf einen Blick“ aus i18n/global-seite.ts.
//
// Der Satz über den Porträts nennt die Menschen hinter dem Mandat — er verspricht nie, mit wem das Gespräch stattfindet.
//
// A6 (04.12.2026): die Pressemappe (statt Zeitungsblatt) und die ruhige Zeile unter dem Registersiegel. Die Mappe nennt, was die Seite
// verspricht („das Unternehmen in wenigen Sätzen, die prüfbaren Fakten und der direkte Weg zu uns“): Unternehmen · Fakten · Kontakt.
// ═══════════════════════════════════════════════════════════════════════════

const de = {
  /** Über den Porträts in der Gesprächskarte; im Auftakt trägt die Liste denselben Namen (nur für Vorleseprogramme). */
  menschen: "Die Menschen hinter Ihrem Mandat.",
  /** Name der kleinen Schrittzeile unter den Porträts (nur für Vorleseprogramme). */
  stationen: "Die Stationen",
  /** Das Registersiegel: Beschriftung über der Nummer und die Zeile darunter (Companies House steht als Tatsache, nicht im Siegel). */
  register: { nummer: "Registernummer", eingetragen: "Eingetragen bei Companies House (England und Wales)" },
  /** Die Pressemappe: Kopf und Zeilen des Faktenblatts („die prüfbaren Fakten“), Aufschrift der Tasche. */
  presse: { kopf: "Fakten", marke: "FIAON Global", unternehmen: "Unternehmen", sitz: "Sitz", register: "Register", mappe: "Pressemappe", inhalt: "Unternehmen · Fakten · Kontakt" },
};

const en: typeof de = {
  menschen: "The people behind your engagement.",
  stationen: "The steps",
  register: { nummer: "Company No.", eingetragen: "Registered at Companies House (England and Wales)" },
  presse: { kopf: "Facts", marke: "FIAON Global", unternehmen: "Company", sitz: "Registered office", register: "Register", mappe: "Press kit", inhalt: "Company · Facts · Contact" },
};

export const AUFTAKT_MENSCHEN = { de, en };
