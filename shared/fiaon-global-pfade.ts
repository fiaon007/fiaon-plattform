// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE DEUTSCH-ENGLISCHEN ADRESSPAARE (24.09.2026, E-234)
//
// Justin (24.09.2026): „Mach die englischen Fassungen der Business-Unterseiten."
// Jede deutsche Registerseite hat genau eine englische Schwester unter
// /en/business — mit englischem Pfad (wie /en/pricing neben /preise), damit
// die Adresse selbst ein Suchwort trägt. Diese Tabelle ist die EINE Quelle für
// das Paar: Register, Menü, Sprachumschalter, hreflang, Sitemap und Prüfstand
// lesen sie. Ein deutscher Pfad ohne Eintrag hier hat keine englische Seite.
// Bewusst eine kleine Datei außerhalb des Registers: GlobalNav lädt sie auf jeder
// Seite (der Sprachumschalter), der Inhalt der Seiten bleibt draußen. Die Tabelle
// der SEO-Seiten kennt die Unterseiten im Browser NICHT (der Server trägt sie erst
// ein) — schwesterPfad() taugt dort nicht, diese Paare schon.
// ═══════════════════════════════════════════════════════════════════════════

/**
 * E-509 (12.11.2026): Adressen von FIAON Global, die es nicht mehr gibt — sie leiten DAUERHAFT (301) weiter.
 * Der Paket-Finder (vier Fragen → eines von vier Paketen) ist seit dem einen Produkt der Konfigurator: /business/start.
 * Gelesen vom Server (server/routes.ts, Tabelle UMGEZOGEN — vor dem Vorrenderer, die Abfrage mit utm_* reist mit);
 * scripts/pruef-global-seiten.ts hält fest, dass keine Seite und kein Menüpunkt mehr auf eine dieser Adressen zeigt.
 * Schlüssel klein geschrieben, ohne Schrägstrich am Ende.
 */
export const GLOBAL_UMGEZOGEN: Record<string, string> = {
  "/business/paket-finder": "/business/start",
  "/en/business/package-finder": "/en/business/start",
};

/**
 * E-629 (23.12.2026): die 48 Staatsseiten — dieselbe Adresse in beiden Sprachen, nur Kalifornien heißt englisch anders.
 * Delaware, Florida und Wyoming stehen unten mit eigenem Eintrag. scripts/pruef-us-staaten.ts gleicht die Liste mit den Daten ab.
 */
const STAAT_ADRESSEN = ("alabama alaska arizona arkansas kalifornien:california colorado connecticut georgia hawaii idaho illinois indiana iowa kansas kentucky louisiana maine "
  + "maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada new-hampshire new-jersey new-mexico new-york north-carolina north-dakota ohio oklahoma "
  + "oregon pennsylvania rhode-island south-carolina south-dakota tennessee texas utah vermont virginia washington washington-dc west-virginia wisconsin").split(" ").map((x) => x.split(":"));

/** Deutscher Pfad → englischer Pfad. */
export const GLOBAL_EN_PFADE: Record<string, string> = {
  // 29.10.2026 (E-461): Die Startseite von fiaon.com ist FIAON Global. /business ↔ /en/business bleibt als Paar
  // (beide leiten per 301 auf / und /en), damit alte Links auch beim Sprachwechsel richtig ankommen.
  "/": "/en",
  "/business": "/en/business",
  "/business/start": "/en/business/start",
  "/business/auftrag": "/en/business/auftrag",
  "/business/widerrufsbelehrung": "/en/business/widerrufsbelehrung",
  "/business/mustervertrag": "/en/business/mustervertrag",
  // Leistungen
  "/business/us-firmengruendung": "/en/business/us-company-formation",
  "/business/ein-itin": "/en/business/ein-itin",
  "/business/us-geschaeftskonto": "/en/business/us-business-bank-account",
  "/business/firmenkarten-kapital": "/en/business/us-business-credit-cards",
  "/business/us-pflichten": "/en/business/us-compliance",
  "/business/miami": "/en/business/miami",
  // Preise und Ablauf
  "/business/kosten": "/en/business/costs",
  "/business/ablauf": "/en/business/process",
  "/business/vergleich": "/en/business/comparison",
  "/business/fragen": "/en/business/faq",
  // Für wen
  "/business/tochtergesellschaft-usa": "/en/business/us-subsidiary",
  "/business/onlinehandel": "/en/business/e-commerce",
  "/business/agenturen-software": "/en/business/agencies-software",
  "/business/bau-immobilien": "/en/business/construction-property",
  "/business/aus-deutschland": "/en/business/from-germany",
  "/business/aus-der-schweiz": "/en/business/from-switzerland",
  "/business/privatpersonen": "/en/business/private-individuals",
  // Bundesstaaten
  "/business/florida": "/en/business/florida",
  "/business/delaware": "/en/business/delaware",
  "/business/wyoming": "/en/business/wyoming",
  "/business/bundesstaaten": "/en/business/us-states",
  ...Object.fromEntries(STAAT_ADRESSEN.map(([de, en]) => [`/business/${de}`, `/en/business/${en ?? de}`])),
  // Wissen → Knowledge (nicht „Guides“ — so heißt der Ratgeber der Privatkunden)
  "/business/wissen": "/en/business/knowledge",
  "/business/wissen/us-llc-steuern": "/en/business/knowledge/us-llc-tax",
  "/business/wissen/llc-oder-corporation": "/en/business/knowledge/llc-vs-corporation",
  "/business/wissen/llc-oder-gmbh": "/en/business/knowledge/llc-vs-gmbh",
  "/business/wissen/form-5472": "/en/business/knowledge/form-5472",
  "/business/wissen/bundesstaat-waehlen": "/en/business/knowledge/choosing-a-state",
  "/business/wissen/anbieter-pruefen": "/en/business/knowledge/checking-providers",
  "/business/wissen/llc-gruenden": "/en/business/knowledge/form-a-us-llc",
  "/business/wissen/ein-beantragen": "/en/business/knowledge/applying-for-an-ein",
  "/business/wissen/itin-beantragen": "/en/business/knowledge/applying-for-an-itin",
  "/business/wissen/registered-agent-adresse": "/en/business/knowledge/registered-agent-address",
  "/business/wissen/us-bankkonto-unterlagen": "/en/business/knowledge/us-bank-account-documents",
  "/business/wissen/us-bonitaet-aufbauen": "/en/business/knowledge/building-us-credit",
  "/business/wissen/business-credit-usa": "/en/business/knowledge/us-business-credit",
  "/business/wissen/us-firmenkarte-beantragen": "/en/business/knowledge/us-business-credit-card",
  "/business/wissen/llc-steuererklaerung": "/en/business/knowledge/llc-tax-returns",
  "/business/wissen/tochter-oder-zweigniederlassung": "/en/business/knowledge/subsidiary-or-branch",
  // 20.10.2026 (E-416): Anschrift und Telefon, US-Immobilie, Finanzierungswege.
  "/business/wissen/us-adresse-und-telefon": "/en/business/knowledge/us-address-and-phone",
  "/business/wissen/us-immobilie-finanzieren": "/en/business/knowledge/financing-us-property",
  "/business/wissen/finanzierungswege-usa": "/en/business/knowledge/us-financing-routes",
  // 27.10.2026 (E-439): zehn Ratgeber, Österreich, Konzeptseite.
  "/business/wissen/us-funding": "/en/business/knowledge/us-funding-for-foreign-owned-companies",
  "/business/wissen/sba-kredit-auslaender": "/en/business/knowledge/sba-loans-non-us-citizens",
  "/business/wissen/kreditkarten-stacking": "/en/business/knowledge/credit-card-stacking",
  "/business/wissen/us-llc-wohnsitz-deutschland": "/en/business/knowledge/us-llc-german-resident",
  "/business/wissen/markteintritt-usa": "/en/business/knowledge/us-market-entry",
  "/business/wissen/amazon-stripe-paypal-llc": "/en/business/knowledge/amazon-stripe-paypal-us-llc",
  "/business/wissen/llc-retten-oder-aufloesen": "/en/business/knowledge/reinstate-or-dissolve-us-llc",
  "/business/wissen/e2-visum": "/en/business/knowledge/e2-visa-own-us-company",
  "/business/wissen/nachteile-us-llc": "/en/business/knowledge/us-llc-disadvantages",
  // 23.12.2026 (E-629): vier neue Ratgeber.
  "/business/wissen/mitarbeiter-usa-entsenden": "/en/business/knowledge/posting-employees-to-the-us",
  "/business/wissen/operating-agreement": "/en/business/knowledge/operating-agreement",
  "/business/wissen/llc-name-pruefen": "/en/business/knowledge/check-an-llc-name",
  "/business/wissen/bestehende-llc-pruefen": "/en/business/knowledge/review-an-existing-us-llc",
  // 01.01.2027 (E-698): vier Ratgeber zum neuen Jahr (FG · 75 bis FG · 78).
  "/business/wissen/us-firma-fahrplan": "/en/business/knowledge/us-company-roadmap",
  "/business/wissen/us-llc-jahresunterlagen": "/en/business/knowledge/us-llc-year-end-records",
  "/business/wissen/e-rechnung-us-firma": "/en/business/knowledge/german-e-invoicing-us-company",
  "/business/wissen/us-bundesstaaten-2027": "/en/business/knowledge/us-state-changes-2027",
  // 01.01.2027 (E-700): Firmensuche je Staat (FG · 79) und Eröffnung vor Ort (FG · 80).
  "/business/wissen/handelsregister-usa": "/en/business/knowledge/us-company-registers",
  "/business/wissen/geschaeft-in-den-usa-eroeffnen": "/en/business/knowledge/open-a-business-in-the-us",
  "/business/aus-oesterreich": "/en/business/from-austria",
  "/business/was-ist-fiaon-global": "/en/business/what-is-fiaon-global",
  // 25.11.2026 (E-530): zehn Ratgeber mit Werkzeug (FG · 57 bis FG · 66; FG · 54–56 sind die Vertrauens-Seiten aus E-532).
  "/business/wissen/us-llc-fristen": "/en/business/knowledge/us-llc-deadlines",
  "/business/wissen/delaware-franchise-tax": "/en/business/knowledge/delaware-franchise-tax",
  "/business/wissen/boi-meldung": "/en/business/knowledge/boi-report",
  "/business/wissen/us-steuernummer": "/en/business/knowledge/us-tax-id-number",
  "/business/wissen/w-8ben-e-formular": "/en/business/knowledge/w-8ben-e-form",
  "/business/wissen/sales-tax-usa": "/en/business/knowledge/us-sales-tax",
  "/business/wissen/esta-geschaeftsreise-usa": "/en/business/knowledge/esta-business-travel-usa",
  "/business/wissen/markteintritt-usa-kosten": "/en/business/knowledge/us-market-entry-costs",
  "/business/wissen/us-llc-laufende-kosten": "/en/business/knowledge/us-llc-annual-costs",
  "/business/wissen/e2-visum-investitionssumme": "/en/business/knowledge/e2-visa-investment-amount",
  // 25.11.2026 (E-530 Korb A2, A8): Übersicht der Werkzeuge (FG · 67) und Datenseite Gebühren und Fristen 2027 (FG · 68).
  "/business/werkzeuge": "/en/business/tools",
  "/business/wissen/us-gebuehren-fristen-2027": "/en/business/knowledge/us-state-fees-deadlines-2027",
  // Standorte
  "/business/partner": "/en/business/partners",
  // 25.11.2026 (E-532): die Vertrauens-Seiten
  "/business/erfahrungen": "/en/business/client-experience",
  "/business/referenzen": "/en/business/references",
  "/business/presse": "/en/business/press",
  // E-635 (23.12.2026): die Leistungsseiten der internationalen Unternehmensberatung (shared/fiaon-felder) und ihre Übersicht.
  "/business/leistungen": "/en/business/services",
  "/business/us-gesellschaft-uebernehmen": "/en/business/existing-us-company",
  "/business/gesellschaften-international": "/en/business/international-companies",
  "/business/us-marke": "/en/business/us-trade-mark",
  "/business/fahrplan-usa": "/en/business/us-market-entry-roadmap",
  "/business/markteintritt-deutschland-schweiz": "/en/business/market-entry-germany-switzerland",
  "/business/mitarbeiter-usa": "/en/business/hiring-in-the-us",
  "/business/businessplan-e2-visum": "/en/business/e2-visa-business-plan",
  "/business/firmenfinanzierung": "/en/business/bank-file-business-financing",
  "/business/investorenunterlagen": "/en/business/investor-documents",
  "/business/foerdermittel": "/en/business/german-grants",
  "/business/zahlungsverkehr": "/en/business/payments-and-currency",
  "/business/geschaeftspartner-pruefen": "/en/business/business-partner-checks",
  "/business/standortbestimmung": "/en/business/business-review",
  "/business/strategie-mandat": "/en/business/strategy-engagement",
  "/business/finanzleitung-auf-zeit": "/en/business/interim-finance-lead",
  "/business/kosten-check": "/en/business/cost-review",
  "/business/nachfolge": "/en/business/succession-and-company-sale",
  "/business/firmenkauf": "/en/business/buying-a-company",
  "/business/ki-im-unternehmen": "/en/business/ai-in-your-company",
  "/business/website-us-nummer": "/en/business/website-and-us-number",
  "/business/so-arbeiten-wir": "/en/business/how-we-work",
  "/business/ueber-uns": "/en/business/about-us",
  "/business/erstgespraech": "/en/business/initial-call",
  "/business/fuer-steuerberater": "/en/business/for-tax-advisers",
  "/business/handwerk": "/en/business/skilled-trades",
  "/business/handel": "/en/business/retail-and-e-commerce",
  "/business/industrie": "/en/business/industry-and-engineering",
  "/business/software": "/en/business/software-and-agencies",
  // Impressum, Datenschutz und Cookie-Einstellungen gibt es nur deutsch — englische Seiten verlinken sie
  // unverändert (mit ?bereich=business, wie GlobalFuss). Sie stehen deshalb NICHT in dieser Tabelle.
};

/** Englischer Pfad → deutscher Pfad. */
export const GLOBAL_DE_PFADE: Record<string, string> = Object.fromEntries(Object.entries(GLOBAL_EN_PFADE).map(([de, en]) => [en, de]));

/**
 * Die englische Adresse zu einer deutschen — mit Anker und Abfrage (#pakete, ?art=privat).
 * Unbekannte Pfade bleiben, wie sie sind (der Prüfstand meldet sie).
 */
export function globalEnPfad(dePfad: string): string {
  const m = dePfad.match(/^([^?#]*)(.*)$/);
  const basis = m?.[1] || "/business";
  const rest = m?.[2] ?? "";
  const en = GLOBAL_EN_PFADE[basis];
  return en ? `${en}${rest}` : dePfad;
}

/** Die deutsche Adresse zu einer englischen — oder null. */
export function globalDePfad(enPfad: string): string | null {
  const basis = enPfad.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return GLOBAL_DE_PFADE[basis] ?? null;
}

/**
 * Die Schwester einer Business-Adresse in der Zielsprache — oder null.
 * Kennt auch „Mein Auftrag" mit Auftragsnummer (/business/auftrag/FIAON-…): die Nummer
 * behält ihre Schreibweise (nur der Schlüssel der Tabelle ist klein geschrieben).
 */
export function globalSchwester(pfad: string, ziel: "de" | "en"): string | null {
  const basis = (pfad.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/");
  const auftrag = basis.match(/^(\/(?:en\/)?business\/auftrag)(\/.+)$/i);
  const kopf = auftrag ? auftrag[1] : basis;
  const rest = auftrag ? auftrag[2] : "";
  const klein = kopf.toLowerCase();
  // 29.10.2026 (E-461): /en selbst ist englisch (die englische Startseite) — vorher galt nur /en/… als englisch.
  const istEn = klein === "/en" || klein.startsWith("/en/");
  if ((ziel === "en") === istEn) return basis;
  const treffer = ziel === "en" ? GLOBAL_EN_PFADE[klein] : GLOBAL_DE_PFADE[klein];
  return treffer ? `${treffer}${rest}` : null;
}
