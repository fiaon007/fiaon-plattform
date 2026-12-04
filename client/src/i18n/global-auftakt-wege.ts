// ═══════════════════════════════════════════════════════════════════════════
// DIE WÖRTER DER AUFTAKTE „WEGE UND DINGE“ (E-542 Bau-3, A3, 03.12.2026)
//
// Was auf den gläsernen Gegenständen aus auftakt/gegenstaende/Wege.tsx steht und nicht von außen kommt. Stationen und Ebenen
// bringen ihre Titel mit (Etappen der Seite), der Pflichtenring liest Termine und Namen nur aus fakten.ts / fakten-en.ts.
// Britisches Englisch; „business credit card“, nie „business card“ (im Britischen die Visitenkarte). Platzhalter-Firma aus
// shared/fiaon-global-ueberfahrt.ts. Kein Bankname, kein Betrag, keine Nummer, keine echte Adresse.
// ═══════════════════════════════════════════════════════════════════════════
const de = {
  konto: { art: "US-Geschäftskonto", waehrung: "USD", nummer: "Kontonummer", leitzahl: "Routing Number" },
  karte: { art: "US-Firmenkarte" },
  marke: { agent: "Registered Agent", agentOrt: "Im Gründungsstaat", adresse: "US-Adresse", telefon: "US-Telefonnummer" },
  bahn: { gesicht: "Ein Ansprechpartner" },
  ring: {
    monate: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
    /** /business/wissen/form-5472 — die Unterzeile der Seite. */
    jaehrlich: "Jährliche Meldung, auch ohne Umsatz",
    /** /business/wissen/llc-steuererklaerung — „Formulare und Fristen nach Struktur“; Strukturen wie in der Tabelle der Seite. */
    nachStruktur: "Formulare nach Struktur",
    struktur: { einer: "Ein Gesellschafter", mehrere: "Mehrere Gesellschafter", corporation: "Corporation", f5472: "Form 5472 mit 1120", f1065: "Form 1065", f1120: "Form 1120" },
  },
  /** /business/wissen/us-funding — „Ebene 1“ über dem ersten Titel. */
  ebenen: { etikett: "Ebene" },
};

const en: typeof de = {
  konto: { art: "US business account", waehrung: "USD", nummer: "Account number", leitzahl: "Routing number" },
  karte: { art: "US business credit card" },
  marke: { agent: "Registered agent", agentOrt: "In the state of formation", adresse: "US address", telefon: "US phone number" },
  bahn: { gesicht: "One dedicated contact" },
  ring: {
    monate: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    jaehrlich: "An annual filing, even without revenue",
    nachStruktur: "Forms by structure",
    struktur: { einer: "Single member", mehrere: "Several members", corporation: "Corporation", f5472: "Form 5472 with 1120", f1065: "Form 1065", f1120: "Form 1120" },
  },
  ebenen: { etikett: "Level" },
};

export const GLOBAL_AUFTAKT_WEGE_WOERTER = { de, en };
