// ═══════════════════════════════════════════════════════════════════════════
// DIE PERSONENSEITE /justin-schwarzott ALS SEITE VON FIAON GLOBAL (E-530, 25.11.2026)
//
// Ziel: Google, Bing und KI-Suchen (ChatGPT, Gemini, Perplexity) erkennen Justin Schwarzott eindeutig als Gründer und
// Director der FIAON LTD — und die Suche nach seinem Namen findet eine eigene Seite von fiaon.com (Recherche E-530:
// ki.md, marke_extern.md). Wie die Vertrauensseite (shared/fiaon-serioes-seite.ts) ist die Seite ein Datensatz im
// Format der Business-Unterseiten (shared/fiaon-global-seiten/typen.ts) und erscheint in deren Vorlage
// (client/src/pages/site/global-seite.tsx, mit Porträt). Sie steht NICHT im Register; der Server trägt Korpus und FAQ
// selbst ein (server/lib/fiaon-global-seo.ts), den Datenblock ProfilePage + Person baut server/lib/fiaon-seiten-seo.ts
// mit gruenderPersonLd() von hier.
//
// Inhalt nur aus dem Faktenblatt (Ampel GRÜN): Gründer, Director und Company Secretary der FIAON LTD (Companies House
// Nr. 17318250, eingetragen am 3. Juli 2026, Identität vom Register bestätigt), österreichischer Unternehmer, FIAON Global
// (Wortlaut der Global-Seiten), die Presse-Zeile genau einmal mit Link und sinngemäß, Fachgebiete mit Ratgebern, Termin
// über /justin. Bewusst NICHT: Werbe-Adjektive, Zahlen zu Umsatz, Klienten oder Mandaten, Wohnort, Geburtsdatum, andere
// Gesellschaften, LinkedIn, eine Aussage über „nicht verbunden“. Im Seitentext kein Wort zu Konto, Karte oder Finanzierung
// (auch nicht in den Kacheln „Weiterlesen“): Die Seite nennt Österreich (Staatsangehörigkeit) und die Schweiz — die stehen
// nie neben Konto, Karte oder Finanzierung. Der Rahmen (Menü, Firmenblock #fiaon-global) ist der aller Business-Seiten.
// Nachbesserung nach der Doppelprüfung (25.11.2026): „Im Register nachprüfen“ verspricht nur noch, was das Register zeigt
// (Ämter, Gesellschaft, Gründungstag, Staatsangehörigkeit, Identität) — vorher „Jede Angabe dieser Seite steht im Register“.
// Feste Sätze (S3, S8, S10, PRODUKTNAME, Presse-Zeile) kommen aus shared/fiaon-global-saetze.ts — hier nicht getippt.
// Freigabe Justin 25.11.2026 (E-530): „Text ja, KI-Porträt erstmal, österreichisch bleibt drin und besser beschrieben“. Darum
// nach 06_Marketing/2026-11-25_E-530_Gruenderseite_Text_zur_Freigabe.md („Neu nach deiner Antwort“) vier Stellen neu, DE und EN:
// „Auf einen Blick“ Herkunft (vorher „Staatsangehörigkeit: österreichisch“), „Kurz beantwortet“ (vorher „Er ist österreichischer
// Unternehmer.“), Kurzprofil Absatz 2 (vorher „… ist österreichischer Unternehmer.“) und die Frage „Woher kommt …?“ (neu).
// Nur Register-Fakten, kein Wohnort; Österreich nie als Markt von FIAON Global und nie neben Konto, Karte oder Finanzierung.
// Einbau-Runde (25.11.2026): EN-Kurzprofil wörtlich wie DE „ist Österreicher und Unternehmer“ → „is Austrian and an entrepreneur“
// (vorher „is an Austrian entrepreneur“, die alte Fassung). Die EN-Zusätze „(booking page in German)“, „(in German)“ und
// „not quoted“ bleiben bewusst: Sie sagen englischen Lesern, dass Termin und Artikel deutsch sind und nichts wörtlich zitiert ist.
// Ausbau (23.12.2026): Zuständigkeit statt „wer entscheidet“ (Regel 01.12.: keine Angst-Sätze), „aus dem deutschsprachigen Raum“
// statt einer Länderliste, die heutigen Hotlines aus shared/fiaon-firma.ts statt der abgeschalteten Schweizer Nummer. Neu: „Wofür er
// steht“, die Zeitleiste „Stationen“ (jede Station belegt: Companies House, Presse-Beitrag, Veröffentlichung auf fiaon.com), die
// Werkzeuge und zwei Fragen. Das Porträt steht seit E-542 als gläserner Gegenstand im Kopf (auftakt/plan.ts), im Vorab-HTML als Bild.
// Register am 23.12.2026 neu gelesen: Director und Company Secretary seit 3. Juli 2026, Identität bestätigt, Gesellschaft aktiv.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "./fiaon-global-seiten/typen";
import { FIAON_FIRMA as F, hotlinesSatz } from "./fiaon-firma";
import { PRESSE_ZEILE, satz, weitererSatz } from "./fiaon-global-saetze";
import { globalSeite } from "./fiaon-global-seiten";
import { WERKZEUGE_ZAHL } from "./fiaon-global-seiten/e530-a2-werkzeuge";
import { COMPANIES_HOUSE_URL, SERIOES_PFAD } from "./fiaon-serioes";
import { KI_PORTRAIT_HINWEIS, portraitAlt, portraitUrl } from "./fiaon-portraits";
import {
  FIAON_AMTSTRAEGER_URL, GRUENDER_AMTSTRAEGER_URL, GRUENDER_ERSCHIENEN, GRUENDER_KOPF as K, GRUENDER_PERSON_ID, GRUENDER_PFAD, GRUENDER_STAND,
} from "./fiaon-gruender";

const BASIS = "https://fiaon.com";
/** Die Sätze eines festen Wortlauts (getrennt an „Punkt Leerzeichen“) — um einen Teil zu zeigen, ohne ihn neu zu tippen. */
const saetzeVon = (text: string): string[] => text.split(/(?<=\.)\s+/);
/** Der Satz eines festen Wortlauts, der so beginnt — über seinen Anfang gesucht, nicht über die Stelle (bekommt der Wortlaut
 *  einen Satz mehr oder weniger, bleibt es der richtige). Fehlt er, steht der ganze Wortlaut da; pruef-global-seiten §16 meldet das. */
const satzMitAnfang = (text: string, anfang: string): string => saetzeVon(text).find((x) => x.startsWith(anfang)) ?? text;
/** Aus S8: Recht und Steuern liegen bei Partnern in eigener Verantwortung. */
const RECHT_UND_STEUERN = { de: satzMitAnfang(satz("S8"), "Recht und Steuern"), en: satzMitAnfang(satz("S8", "en"), "Legal and tax") };

// ── Fachgebiete: je Eintrag die deutsche und die englische Adresse, dazu der Name des Links (eine Liste für beide Sprachen) ──
// Bestehende Ratgeber und die zehn neuen der Runde E-530. Nur Themen der Gründung, der Steuernummern, der Pflichten und des
// Markteintritts — nichts zu Konto, Karte oder Finanzierung.
// Einbau-Runde E-530 (25.11.2026, nach der Prüfung vor dem Live-Gang): Jeder Link trägt den Namen aus der Freigabe-Datei
// (06_Marketing/2026-11-25_E-530_Gruenderseite_Text_zur_Freigabe.md, „8 Links: LLC gründen · …“), englisch sinngleich, und KEINE
// Textzeile. Vorher zeigte das Verzeichnis h1 + h1b und die SEO-Beschreibung der Zielseite — Sätze, die Justin nie gesehen hat,
// darunter „Konto“, „Konten“, „Finanzierung“ (EN „account“, „financing“) und Österreich als Zielgruppe („für Deutsche, Österreicher
// und Schweizer“, „DE, AT, CH“). Die Wand dafür: pruef-global-seiten §16 (alles Sichtbare der Seite, auch das Verzeichnis).
type Fachgebiet = readonly [dePfad: string, enPfad: string, deTitel: string, enTitel: string];
const FACHGEBIETE = {
  gruendung: [
    ["/business/wissen/llc-gruenden", "/en/business/knowledge/form-a-us-llc", "LLC gründen", "Form a US LLC"],
    ["/business/wissen/bundesstaat-waehlen", "/en/business/knowledge/choosing-a-state", "Bundesstaat wählen", "Choosing a state"],
    ["/business/wissen/llc-oder-corporation", "/en/business/knowledge/llc-vs-corporation", "LLC oder Corporation", "LLC or corporation"],
    ["/business/wissen/tochter-oder-zweigniederlassung", "/en/business/knowledge/subsidiary-or-branch", "Tochter oder Zweigniederlassung", "Subsidiary or branch"],
    ["/business/wissen/us-steuernummer", "/en/business/knowledge/us-tax-id-number", "US-Steuernummer", "US tax ID number"],
    ["/business/wissen/ein-beantragen", "/en/business/knowledge/applying-for-an-ein", "EIN beantragen", "Applying for an EIN"],
    ["/business/wissen/itin-beantragen", "/en/business/knowledge/applying-for-an-itin", "ITIN beantragen", "Applying for an ITIN"],
    ["/business/wissen/w-8ben-e-formular", "/en/business/knowledge/w-8ben-e-form", "W-8BEN-E-Formular", "W-8BEN-E form"],
  ],
  pflichten: [
    ["/business/wissen/us-llc-fristen", "/en/business/knowledge/us-llc-deadlines", "Fristen einer US-LLC", "US LLC deadlines"],
    ["/business/wissen/form-5472", "/en/business/knowledge/form-5472", "Form 5472", "Form 5472"],
    ["/business/wissen/boi-meldung", "/en/business/knowledge/boi-report", "BOI-Meldung", "BOI report"],
    ["/business/wissen/delaware-franchise-tax", "/en/business/knowledge/delaware-franchise-tax", "Delaware Franchise Tax", "Delaware franchise tax"],
    ["/business/wissen/sales-tax-usa", "/en/business/knowledge/us-sales-tax", "Sales Tax USA", "US sales tax"],
    ["/business/wissen/us-llc-laufende-kosten", "/en/business/knowledge/us-llc-annual-costs", "Laufende Kosten einer US-LLC", "Running costs of a US LLC"],
    ["/business/wissen/us-llc-wohnsitz-deutschland", "/en/business/knowledge/us-llc-german-resident", "US-LLC mit Wohnsitz in Deutschland", "US LLC, German resident"],
  ],
  markteintritt: [
    ["/business/wissen/markteintritt-usa", "/en/business/knowledge/us-market-entry", "Markteintritt USA", "US market entry"],
    ["/business/wissen/markteintritt-usa-kosten", "/en/business/knowledge/us-market-entry-costs", "Kosten des Markteintritts", "Costs of US market entry"],
    ["/business/wissen/esta-geschaeftsreise-usa", "/en/business/knowledge/esta-business-travel-usa", "ESTA für Geschäftsreisen", "ESTA for business travel"],
    ["/business/wissen/e2-visum", "/en/business/knowledge/e2-visa-own-us-company", "E-2-Visum", "E-2 visa"],
    ["/business/wissen/e2-visum-investitionssumme", "/en/business/knowledge/e2-visa-investment-amount", "E-2-Investitionssumme", "E-2 investment amount"],
  ],
} as const satisfies Record<string, readonly Fachgebiet[]>;

/** Alle Ziele der Fachgebiete als Paare (deutsch → englisch) — für die Prüfstände. */
export const GRUENDER_FACHGEBIETE: readonly (readonly [string, string])[] =
  [...FACHGEBIETE.gruendung, ...FACHGEBIETE.pflichten, ...FACHGEBIETE.markteintritt].map(([de, en]) => [de, en] as const);
/** Die Einträge eines Verzeichnisses: nur Paare, deren beide Seiten im Register stehen — wie der Browser (global-seite.tsx zeigt
 *  ein Ziel ohne Registerseite nicht). So zeigt auch das Vorab-HTML nie auf eine 404-Adresse, egal in welcher Reihenfolge die
 *  neuen Ratgeber eingebaut werden; dass jedes Fachgebiet im Register steht, prüft pruef-global-seiten §16 an GRUENDER_FACHGEBIETE.
 *  Je Eintrag der freigegebene Name als Titel und keine Textzeile (text: null) — siehe oben. */
const eintraege = (liste: readonly Fachgebiet[], sp: "de" | "en") =>
  liste.filter(([de, en]) => !!globalSeite(de) && !!globalSeite(en))
    .map(([de, en, titelDe, titelEn]) => ({ pfad: sp === "en" ? en : de, titel: sp === "en" ? titelEn : titelDe, text: null }));

/** Das Porträt im Kopf der Seite — mit sichtbarem Hinweis am Bild (KI-Verordnung Art. 50 Abs. 4, shared/fiaon-portraits.ts). */
export const GRUENDER_PORTRAET = {
  de: { src: portraitUrl("justin"), alt: portraitAlt("justin", F.director, "de"), hinweis: KI_PORTRAIT_HINWEIS.de, breite: 800, hoehe: 800 },
  en: { src: portraitUrl("justin"), alt: portraitAlt("justin", F.director, "en"), hinweis: KI_PORTRAIT_HINWEIS.en, breite: 800, hoehe: 800 },
} as const;

const QUELLEN_DE = [
  { titel: `Companies House (England and Wales): ${F.name}, Nr. ${F.companyNo}`, url: COMPANIES_HOUSE_URL },
  { titel: `Companies House: Amtsträger der ${F.name}`, url: FIAON_AMTSTRAEGER_URL },
  { titel: `Companies House: ${F.director}, Ernennungen`, url: GRUENDER_AMTSTRAEGER_URL },
];
const QUELLEN_EN = [
  { titel: `Companies House (England and Wales): ${F.name}, No. ${F.companyNo}`, url: COMPANIES_HOUSE_URL },
  { titel: `Companies House: officers of ${F.name}`, url: FIAON_AMTSTRAEGER_URL },
  { titel: `Companies House: ${F.director}, appointments`, url: GRUENDER_AMTSTRAEGER_URL },
];

const de: GlobalSeite = {
  pfad: GRUENDER_PFAD.de, sprache: "de", schwester: GRUENDER_PFAD.en, art: "partner",
  seo: { titel: K.de.titel, beschreibung: K.de.beschreibung },
  stand: GRUENDER_STAND, erschienen: GRUENDER_ERSCHIENEN, kennung: "FG · Gründer",
  auge: "FIAON Global · Gründer",
  h1: K.de.h1, h1b: K.de.h1b, lead: K.de.lead,
  ziffern: [
    { wert: F.companyNo, label: `Registernummer der ${F.name} im Companies House` },
    { wert: "3. Juli 2026", label: `Gründung der ${F.name} in London` },
  ],
  blick: [
    ["Funktion", `Gründer, Director und Company Secretary der ${F.name}`],
    ["Gesellschaft", `${F.name}, ${F.strasse}, ${F.ortZeile}, ${F.land}`],
    ["Register", `Companies House (England und Wales), Nr. ${F.companyNo}`],
    ["Im Amt seit", "3. Juli 2026, dem Tag der Gründung"],
    ["Identität", "vom Companies House bestätigt"],
    ["Herkunft", "Österreicher — die österreichische Staatsangehörigkeit steht im Register"],
  ],
  kurz: `${F.director} ist Gründer und Director der ${F.name} mit Sitz in London, eingetragen im Companies House unter Nr. ${F.companyNo}; zugleich ist er ihr Company Secretary. Er ist Österreicher und hat das Unternehmen in London aufgebaut. Mit FIAON Global gründet die ${F.name} US-Gesellschaften für Unternehmer aus dem deutschsprachigen Raum und betreut sie laufend. Seine Ämter und die Angaben zur Gesellschaft können Sie im britischen Register selbst nachprüfen.`,
  bloecke: [
    {
      typ: "text", id: "profil", h2: "Kurzprofil",
      absaetze: [
        `${F.director} hat die ${F.name} am 3. Juli 2026 in London gegründet. Seitdem führt er die Gesellschaft als Director; zugleich ist er ihr Company Secretary. Beide Funktionen stehen im öffentlichen Register des Companies House, das auch vermerkt, dass es seine Identität bestätigt hat.`,
        `${F.director} ist Österreicher und Unternehmer. Mit seinen Klienten im deutschsprachigen Raum spricht er dieselbe Sprache — im Wortsinn und im Geschäftsalltag. Mit der ${F.name} hat er FIAON Global aufgebaut, die Unternehmensberatung für die eigene Gesellschaft in den USA. Sein Arbeitsgebiet reicht von der Wahl des Bundesstaats über die US-Steuernummern EIN und ITIN bis zur Form 5472 und den übrigen jährlichen Pflichten einer US-LLC.`,
      ],
    },
    {
      typ: "karten", id: "haltung", h2: `Wofür ${F.director} steht`, spalten: 2,
      lead: "Vier Grundsätze, an denen sich die Arbeit von FIAON Global messen lässt.",
      karten: [
        { tag: "Klarheit", titel: "Jede Zahl mit Quelle", text: "Gebühren, Steuern und Fristen stehen auf fiaon.com mit amtlicher Quelle und dem Tag der Prüfung." },
        { tag: "Ausführung", titel: "Erledigen statt erklären", text: "Sein Team meldet die Gesellschaft beim Bundesstaat an, beantragt die Steuernummern und behält die Fristen im Blick." },
        { tag: "Offenheit", titel: "Alles nachprüfbar", text: "Register, Vertragspartner, Zahlung und Vertrag stehen offen auf einer Seite.", pfad: SERIOES_PFAD.de },
        { tag: "Nähe", titel: "Ein Ansprechpartner", text: "Jedes Mandat hat einen festen Ansprechpartner, vom Erstgespräch bis zur laufenden Betreuung." },
      ],
    },
    {
      // Zeitleiste: nur belegte Stationen. Ihre Titel sind zugleich die Stationen am gläsernen Porträt im Kopf (auftakt/plan.ts).
      typ: "etappen", id: "stationen", h2: "Stationen",
      lead: `Vom ersten Eintrag im Register zu den Werkzeugen für Unternehmer: der Weg der ${F.name} unter ${F.director}.`,
      etappen: [
        { titel: "Gründung in London", dauer: "3. Juli 2026", text: `Companies House trägt die ${F.name} unter Nr. ${F.companyNo} ein. ${F.director} ist vom ersten Tag an Director und Company Secretary.` },
        { titel: "FIAON Global startet", dauer: "September 2026", text: "Die Unternehmensberatung für die eigene US-Gesellschaft geht online, vom Erstgespräch bis zum Auftrag auf fiaon.com." },
        { titel: "Einordnung zum US-Geschäft", dauer: "2. November 2026", text: "Für einen Beitrag über Industrieunternehmen, die es in die USA zieht, ordnet er ein, wann sich eine eigene US-Gesellschaft rechnet." },
        { titel: "London und Miami", dauer: "Dezember 2026", text: "Zur deutschen und zur kalifornischen Rufnummer kommen eigene Nummern in London und Miami." },
        { titel: "Werkzeuge für Unternehmer", dauer: "Dezember 2026", text: `${WERKZEUGE_ZAHL.de.charAt(0).toUpperCase()}${WERKZEUGE_ZAHL.de.slice(1)} Rechner und Prüfer mit amtlichen Quellen, dazu neue Ratgeber und eine Datenseite zum Herunterladen.` },
      ],
    },
    {
      typ: "karten", id: "register", h2: "Im Register nachprüfen", spalten: 2,
      lead: "Seine beiden Ämter, die Gesellschaft mit Sitz und Gründungstag, seine Staatsangehörigkeit und die Bestätigung seiner Identität stehen im öffentlichen Register des Companies House.",
      karten: [
        { tag: "Gesellschaft", titel: `${F.name}, Nr. ${F.companyNo}`, text: "Private limited company mit Sitz in London, eingetragen im Companies House am 3. Juli 2026.", pfad: COMPANIES_HOUSE_URL },
        { tag: "Amtsträger", titel: `${F.director} als Director`, text: "Ernennung zum Director am 3. Juli 2026. Als Company Secretary führt ihn die Liste der Amtsträger der Gesellschaft.", pfad: GRUENDER_AMTSTRAEGER_URL },
      ],
    },
    {
      typ: "text", id: "arbeit", h2: `Woran ${F.director} arbeitet`,
      absaetze: [
        `FIAON Global ist die Marke, unter der die ${F.name} US-Gesellschaften gründet und betreut; das Angebot heißt „${weitererSatz("PRODUKTNAME")}“. Es richtet sich an Unternehmer aus dem deutschsprachigen Raum, die in den USA mit einer eigenen Gesellschaft tätig werden wollen. Zu einem Mandat gehören:`,
      ],
      punkte: [
        "die Anmeldung der LLC beim Bundesstaat: Delaware, Florida oder Wyoming",
        "die EIN für die Gesellschaft und, wo es dafür einen steuerlichen Grund gibt, die ITIN für Sie persönlich",
        "der Registered Agent und das US-Büro der Gesellschaft",
        "im ersten Jahr die Fristen und Meldungen, etwa Form 5472",
      ],
    },
    // Wer was übernimmt — die festen Sätze S3, S10 und S8 (dritter Satz), als Randnotiz neben dem Abschnitt davor.
    { typ: "hinweis", id: "zustaendig", h2: "Wer was übernimmt", punkte: [satz("S3"), satz("S10"), RECHT_UND_STEUERN.de] },
    {
      typ: "verzeichnis", id: "gruendung", h2: "Fachgebiete: Gründung und US-Steuernummern",
      lead: "Je Fachgebiet ein Ratgeber von FIAON Global, mit Quellen und Stand.",
      eintraege: eintraege(FACHGEBIETE.gruendung, "de"),
    },
    {
      typ: "verzeichnis", id: "pflichten", h2: "Fachgebiete: Pflichten, Fristen und laufende Kosten",
      lead: "Was eine US-LLC nach der Gründung jedes Jahr erledigt und was sie kostet.",
      eintraege: eintraege(FACHGEBIETE.pflichten, "de"),
    },
    {
      typ: "verzeichnis", id: "markteintritt", h2: "Fachgebiete: Markteintritt und Einreise",
      lead: "Für Unternehmen, die in den USA verkaufen, fertigen oder vor Ort tätig werden wollen — dazu die Grundzüge des E-2-Visums.",
      eintraege: eintraege(FACHGEBIETE.markteintritt, "de"),
    },
    {
      typ: "karten", id: "werkzeuge", h2: "Werkzeuge zum Selbstrechnen", spalten: 2,
      lead: "Rechner und Prüfer von FIAON Global zu diesen Fachgebieten. Sie laufen im Browser, mit amtlichen Zahlen, Quelle und Stand.",
      karten: [
        { tag: "Fristen", titel: "Fristen-Planer für die US-LLC", text: "Alle Termine von Bund und Bundesstaat als Kalender-Datei.", pfad: "/business/wissen/us-llc-fristen" },
        { tag: "Planung", titel: "Budget für den Markteintritt", text: "Personal, Büro, Reisen und Abgaben als Budget je Monat.", pfad: "/business/wissen/markteintritt-usa-kosten" },
        { tag: "Übersicht", titel: "Alle Werkzeuge", text: "Von der Franchise Tax in Delaware bis zur US-Steuernummer.", pfad: "/business/werkzeuge" },
        { tag: "Daten", titel: "Gebühren und Fristen 2027", text: "Delaware, Florida, Wyoming und Bund, zum Herunterladen und Zitieren.", pfad: "/business/wissen/us-gebuehren-fristen-2027" },
      ],
    },
    {
      typ: "karten", id: "presse", h2: "In der Presse", spalten: 2,
      lead: `Für einen Beitrag über Industrieunternehmen aus Österreich, die es in die USA zieht, ordnete ${F.director} ein, ab welchem US-Umsatz sich eine eigene US-Gesellschaft rechnet und was Exporteure bei Zöllen beachten sollten — hier sinngemäß wiedergegeben.`,
      karten: [
        // Die Presse-Zeile: genau dieser Wortlaut, mit Link, je Seite einmal — das Vertrauens-Band lässt sie auf dieser Seite weg.
        { tag: "Presse", titel: PRESSE_ZEILE.de, text: "Erschienen am 2. November 2026, hinter der Bezahlschranke der Zeitung.", pfad: PRESSE_ZEILE.adresse },
        { tag: "Für Redaktionen", titel: "Anfragen von Journalisten", text: `Einordnungen zur US-Gesellschaft, zum Markteintritt und zu Zöllen: per E-Mail an ${F.email}.`, pfad: `mailto:${F.email}?subject=Presseanfrage` },
      ],
    },
    {
      typ: "karten", id: "termin", h2: `Ein Gespräch mit ${F.director}`, spalten: 2,
      lead: `Auf seiner Terminseite wählen Sie Tag und Uhrzeit; ${F.director} ruft Sie zur vereinbarten Zeit an.`,
      karten: [
        { tag: "Termin", titel: `Termin mit ${F.director}`, text: "Dreißig Minuten am Telefon — für Partner, Redaktionen und Unternehmer mit einem Vorhaben in den USA.", pfad: "/justin" },
        { tag: "Fakten", titel: "Die Fakten zu FIAON Global", text: "Vertragspartner, Register, Zahlung und Vertrag — selbst nachprüfbar.", pfad: SERIOES_PFAD.de },
      ],
    },
  ],
  fragen: [
    { f: `Wer ist ${F.director}?`, a: `${F.director} ist Gründer und Director der ${F.name} in London, eingetragen im Companies House unter Nr. ${F.companyNo}, und zugleich ihr Company Secretary. Er ist österreichischer Unternehmer und bringt mit FIAON Global Unternehmer aus dem deutschsprachigen Raum mit einer eigenen Gesellschaft in die USA.` },
    { f: `Woher kommt ${F.director}?`, a: `${F.director} ist Österreicher; seine österreichische Staatsangehörigkeit vermerkt auch das Companies House. Die ${F.name} hat er in London gegründet; mit FIAON Global arbeitet er für Unternehmer aus dem deutschsprachigen Raum.` },
    { f: `Welche Funktion hat ${F.director} bei der ${F.name}?`, a: "Seit der Gründung am 3. Juli 2026 ist er Director und Company Secretary der Gesellschaft. Beide Funktionen stehen im öffentlichen Register des Companies House." },
    { f: `Wo kann ich die Ämter von ${F.director} nachprüfen?`, a: `Im Companies House, dem amtlichen Register für England und Wales: Dort stehen seine Ämter, die Gesellschaft und seine Staatsangehörigkeit. Die Seite der ${F.name} und die Seite des Amtsträgers sind ohne Anmeldung einsehbar; die Verweise stehen oben unter „Im Register nachprüfen“.` },
    { f: `Woran arbeitet ${F.director}?`, a: "An FIAON Global, der Gründung und laufenden Betreuung von US-Gesellschaften: von der Wahl des Bundesstaats über EIN und ITIN bis zur Form 5472 und den jährlichen Meldungen einer US-LLC, dazu am Markteintritt in die USA." },
    { f: `Was hat ${F.director} veröffentlicht?`, a: `Er verantwortet die Ratgeber von FIAON Global zur US-Gesellschaft, dazu ${WERKZEUGE_ZAHL.de} Werkzeuge — vom Fristen-Planer bis zum Prüfer für die US-Steuernummer — und die Datenseite „US-Gebühren und Fristen 2027“. Jede Zahl nennt Quelle und Stand.` },
    { f: `Wie erreiche ich ${F.director}?`, a: `Über seine Terminseite fiaon.com/justin: Sie wählen Tag und Uhrzeit, er ruft Sie zur vereinbarten Zeit an. Allgemeine Anfragen erreichen FIAON per E-Mail an ${F.email} oder unter ${hotlinesSatz("de")}.` },
  ],
  weiter: ["/", "/business/was-ist-fiaon-global", "/business/us-firmengruendung", "/business/tochtergesellschaft-usa"],
  quellen: QUELLEN_DE,
  prio: 0.7,
};

const en: GlobalSeite = {
  pfad: GRUENDER_PFAD.en, sprache: "en", schwester: GRUENDER_PFAD.de, art: "partner",
  seo: { titel: K.en.titel, beschreibung: K.en.beschreibung },
  stand: GRUENDER_STAND, erschienen: GRUENDER_ERSCHIENEN, kennung: "FG · Founder",
  auge: "FIAON Global · Founder",
  h1: K.en.h1, h1b: K.en.h1b, lead: K.en.lead,
  ziffern: [
    { wert: F.companyNo, label: `Company number of ${F.name} at Companies House` },
    { wert: "3 July 2026", label: `${F.name} incorporated in London` },
  ],
  blick: [
    ["Role", `Founder, director and company secretary of ${F.name}`],
    ["Company", `${F.name}, ${F.strasse}, ${F.ortZeile}, ${F.land}`],
    ["Register", `Companies House (England and Wales), No. ${F.companyNo}`],
    ["In office since", "3 July 2026, the date of incorporation"],
    ["Identity", "verified by Companies House"],
    ["Background", "Austrian — his Austrian nationality is on the register"],
  ],
  kurz: `${F.director} is the founder and director of ${F.name}, based in London and registered with Companies House under number ${F.companyNo}; he is also its company secretary. He is Austrian and built the business in London. With FIAON Global, ${F.name} forms US companies for business owners from German-speaking countries and administers them on an ongoing basis. You can check his roles and the company details yourself on the UK register.`,
  bloecke: [
    {
      typ: "text", id: "profil", h2: "Profile",
      absaetze: [
        `${F.director} founded ${F.name} in London on 3 July 2026. He has led the company as its director ever since and is also its company secretary. Both roles are on the public register at Companies House, which also records that it has verified his identity.`,
        `${F.director} is Austrian and an entrepreneur. He speaks the same language as his clients from German-speaking countries — literally and in day-to-day business. With ${F.name}, he built FIAON Global, the business consultancy for a company of your own in the United States. His field runs from choosing the state and the US tax numbers EIN and ITIN to Form 5472 and the other annual obligations of a US LLC.`,
      ],
    },
    {
      typ: "karten", id: "haltung", h2: `What ${F.director} stands for`, spalten: 2,
      lead: "Four principles by which the work of FIAON Global can be measured.",
      karten: [
        { tag: "Clarity", titel: "Every figure with its source", text: "Fees, taxes and deadlines are shown on fiaon.com with their official source and the date they were checked." },
        { tag: "Execution", titel: "Doing, not just explaining", text: "His team files the company with the state, applies for the tax numbers and keeps track of the deadlines." },
        { tag: "Openness", titel: "Everything open to checking", text: "Register, contracting party, payment and agreement are set out openly on one page.", pfad: SERIOES_PFAD.en },
        { tag: "Proximity", titel: "One dedicated contact", text: "Every engagement has one dedicated contact, from the introductory call to ongoing administration." },
      ],
    },
    {
      typ: "etappen", id: "stationen", h2: "Milestones",
      lead: `From the entry on the register to the tools for business owners: the path of ${F.name} under ${F.director}.`,
      etappen: [
        { titel: "Incorporated in London", dauer: "3 July 2026", text: `Companies House registers ${F.name} under number ${F.companyNo}. ${F.director} is its director and company secretary from the first day.` },
        { titel: "FIAON Global launches", dauer: "September 2026", text: "The business consultancy for a US company of your own goes online, from the introductory call to the engagement on fiaon.com." },
        { titel: "Comment on US business", dauer: "2 November 2026", text: "For an article on industrial companies drawn to the United States, he explains when a US company of your own pays off." },
        { titel: "London and Miami", dauer: "December 2026", text: "Numbers in London and Miami join the German and the Californian telephone numbers." },
        { titel: "Tools for business owners", dauer: "December 2026", text: `${WERKZEUGE_ZAHL.en.charAt(0).toUpperCase()}${WERKZEUGE_ZAHL.en.slice(1)} calculators and checkers with official sources, along with new guides and a data page to download.` },
      ],
    },
    {
      typ: "karten", id: "register", h2: "Check the register", spalten: 2,
      lead: "His two roles, the company with its registered office and date of incorporation, his nationality and the verification of his identity are on the public register at Companies House.",
      karten: [
        { tag: "Company", titel: `${F.name}, No. ${F.companyNo}`, text: "Private limited company with its registered office in London, incorporated on 3 July 2026.", pfad: COMPANIES_HOUSE_URL },
        { tag: "Officer", titel: `${F.director} as director`, text: "Appointed director on 3 July 2026. The company’s list of officers also shows him as company secretary.", pfad: GRUENDER_AMTSTRAEGER_URL },
      ],
    },
    {
      typ: "text", id: "arbeit", h2: `What ${F.director} works on`,
      absaetze: [
        `FIAON Global is the name under which ${F.name} forms and administers US companies; its service is called “${weitererSatz("PRODUKTNAME", "en")}”. It is aimed at business owners from German-speaking countries who want to operate in the United States through a company of their own. An engagement covers:`,
      ],
      punkte: [
        "filing the LLC with the state: Delaware, Florida or Wyoming",
        "the EIN for the company and, where there is a tax reason for it, the ITIN for you personally",
        "the registered agent and the US office of the company",
        "in the first year, deadlines and filings, such as Form 5472",
      ],
    },
    { typ: "hinweis", id: "zustaendig", h2: "Who does what", punkte: [satz("S3", "en"), satz("S10", "en"), RECHT_UND_STEUERN.en] },
    {
      typ: "verzeichnis", id: "gruendung", h2: "Areas of expertise: formation and US tax numbers",
      lead: "One guide from FIAON Global per area, with sources and the date checked.",
      eintraege: eintraege(FACHGEBIETE.gruendung, "en"),
    },
    {
      typ: "verzeichnis", id: "pflichten", h2: "Areas of expertise: compliance, deadlines and running costs",
      lead: "What a US LLC has to do every year after formation, and what it costs.",
      eintraege: eintraege(FACHGEBIETE.pflichten, "en"),
    },
    {
      typ: "verzeichnis", id: "markteintritt", h2: "Areas of expertise: market entry and business travel",
      lead: "For companies selling, manufacturing or operating on the ground in the United States — plus an overview of the E-2 visa.",
      eintraege: eintraege(FACHGEBIETE.markteintritt, "en"),
    },
    {
      typ: "karten", id: "werkzeuge", h2: "Tools to run your own figures", spalten: 2,
      lead: "Calculators and checkers from FIAON Global on these areas. They run in the browser, with official figures, their source and the date checked.",
      karten: [
        { tag: "Deadlines", titel: "Deadline planner for a US LLC", text: "All federal and state dates as a calendar file.", pfad: "/en/business/knowledge/us-llc-deadlines" },
        { tag: "Planning", titel: "Budget for US market entry", text: "Staff, office, travel and payroll taxes as a monthly budget.", pfad: "/en/business/knowledge/us-market-entry-costs" },
        { tag: "Overview", titel: "All tools", text: "From the franchise tax in Delaware to the US tax ID number.", pfad: "/en/business/tools" },
        { tag: "Data", titel: "Fees and deadlines 2027", text: "Delaware, Florida, Wyoming and federal, to download and cite.", pfad: "/en/business/knowledge/us-state-fees-deadlines-2027" },
      ],
    },
    {
      typ: "karten", id: "presse", h2: "In the press", spalten: 2,
      lead: `For an article on Austrian industrial companies drawn to the United States, ${F.director} explained from what level of US revenue a US company of your own pays off and what exporters should watch for with tariffs — summarised here, not quoted.`,
      karten: [
        { tag: "Press", titel: PRESSE_ZEILE.en, text: "Published on 2 November 2026 (in German), behind the newspaper’s paywall.", pfad: PRESSE_ZEILE.adresse },
        { tag: "For journalists", titel: "Press enquiries", text: `Background on US companies, market entry and tariffs: by e-mail at ${F.email}.`, pfad: `mailto:${F.email}?subject=Press%20enquiry` },
      ],
    },
    {
      typ: "karten", id: "termin", h2: `A conversation with ${F.director}`, spalten: 2,
      lead: `On his booking page you choose a day and a time; ${F.director} calls you at the agreed time.`,
      karten: [
        { tag: "Appointment", titel: `A call with ${F.director}`, text: "Thirty minutes by phone (booking page in German) — for partners, journalists and business owners with plans in the United States.", pfad: "/justin" },
        { tag: "Facts", titel: "The facts about FIAON Global", text: "Contracting party, register, payment and agreement — all open to checking.", pfad: SERIOES_PFAD.en },
      ],
    },
  ],
  fragen: [
    { f: `Who is ${F.director}?`, a: `${F.director} is the founder and director of ${F.name} in London, registered with Companies House under number ${F.companyNo}, and also its company secretary. He is an Austrian entrepreneur and, with FIAON Global, brings business owners from German-speaking countries to the United States with a company of their own.` },
    { f: `Where is ${F.director} from?`, a: `${F.director} is Austrian; Companies House also records his Austrian nationality. He founded ${F.name} in London, and with FIAON Global he works for business owners from German-speaking countries.` },
    { f: `What is ${F.director}’s role at ${F.name}?`, a: "Since incorporation on 3 July 2026, he has been the company’s director and company secretary. Both roles are on the public register at Companies House." },
    { f: `Where can I check ${F.director}’s roles?`, a: `At Companies House, the official register for England and Wales, which shows his roles, the company and his nationality. The pages of ${F.name} and of the officer are open without signing in; the links are above under “Check the register”.` },
    { f: `What does ${F.director} work on?`, a: "On FIAON Global, the formation and ongoing administration of US companies: from choosing the state and the EIN and ITIN to Form 5472 and the annual filings of a US LLC, as well as market entry into the United States." },
    { f: `What has ${F.director} published?`, a: `He is responsible for the FIAON Global guides on US companies, along with ${WERKZEUGE_ZAHL.en} tools — from the deadline planner to the checker for the US tax ID number — and the data page “US state fees and deadlines 2027”. Every figure states its source and date.` },
    { f: `How can I contact ${F.director}?`, a: `Through his booking page at fiaon.com/justin: you choose a day and a time, and he calls you at the agreed time. General enquiries reach FIAON by e-mail at ${F.email} or by telephone on ${hotlinesSatz("en")}.` },
  ],
  weiter: ["/en", "/en/business/what-is-fiaon-global", "/en/business/us-company-formation", "/en/business/us-subsidiary"],
  quellen: QUELLEN_EN,
  prio: 0.6,
};

export const GRUENDER_SEITE = { de, en } as const;

// ── Der Datenblock der Person (schema.org Person) — für die ProfilePage (server/lib/fiaon-seiten-seo.ts) ──────────
// Nur GRÜNE Angaben (Faktenblatt §7). sameAs NUR die Seite des Amtsträgers im Companies House (LinkedIn erst, wenn Justin
// den Profiltext angepasst hat). Kein memberOf, affiliation oder funder zu einer anderen Gesellschaft; kein Geburtsdatum,
// kein Wohnort. Die Themen (knowsAbout) nennen weder Konto noch Karte noch Finanzierung — der Block nennt Österreich.
// Nachbesserung 25.11.2026: knowsAbout genau nach der Liste des Faktenblatts (§1 Nr. 11: Gründung LLC/Corporation, EIN, ITIN,
// Registered Agent, Markteintritt aus dem deutschsprachigen Raum, US-Tochter für Exporteure) und Form 5472 (Teil jedes
// Mandats). Vorher auch „E-2-Visum“ und „US-Steuerpflichten einer LLC“ — das las sich wie eigenes Einwanderungs- und
// Steuerrecht, obwohl Recht und Steuern bei Partnern liegen (S8). Freigegeben von Justin am 25.11.2026 (E-530).
const [VORNAME, ...NACHNAME] = F.director.split(" ");
const THEMEN = {
  de: ["Gründung von US-Gesellschaften (LLC und Corporation)", "Employer Identification Number (EIN)",
    "Individual Taxpayer Identification Number (ITIN)", "Registered Agent", "Form 5472",
    "Markteintritt in die USA aus dem deutschsprachigen Raum", "US-Tochtergesellschaft für Exporteure"],
  en: ["US company formation (LLC and corporation)", "Employer Identification Number (EIN)",
    "Individual Taxpayer Identification Number (ITIN)", "Registered agent", "Form 5472",
    "US market entry from German-speaking countries", "US subsidiaries for exporters"],
} as const;

/** Der Beitrag in Die Presse vom 02.11.2026 — Metadaten laut Faktenblatt §3/§7 (kein Zitat aus dem Artikel). Der Beitrag
 *  handelt von Österreichs Industrie; die Person wird darin zitiert — darum zusätzlich `mentions` (erwähnt), zurück auf die
 *  Person. `url` bleibt die eine Adresse der Presse-Zeile (Leitfaden 6.3); sie leitet auf die lange Adresse der Zeitung weiter. */
const PRESSE_ARTIKEL = {
  "@type": "NewsArticle",
  headline: "„Made in America“ statt „Made in Austria“: Österreichs Industrie zieht es nach Trumps Amerika",
  datePublished: "2026-11-02",
  inLanguage: "de",
  url: PRESSE_ZEILE.adresse,
  author: { "@type": "Person", name: "David Freudenthaler" },
  // Einbau-Runde E-530: NewsMediaOrganization (Unterart von Organization) statt „Organization“ — genauer, und je Seite
  // bleibt genau EIN Organization-Block, der Firmenblock (scripts/seo-pruefen.ts gegen den laufenden Server).
  publisher: { "@type": "NewsMediaOrganization", name: "Die Presse" },
  mentions: { "@id": GRUENDER_PERSON_ID },
} as const;

/** Die Person für den Datenblock der Personenseite (mainEntity der ProfilePage) — dieselbe @id wie founder und accountablePerson. */
export function gruenderPersonLd(sprache: "de" | "en"): Record<string, unknown> {
  const en = sprache === "en";
  const sp = en ? "en" : "de";
  const bild = `${BASIS}${GRUENDER_PORTRAET.de.src}`;
  return {
    "@type": "Person",
    "@id": GRUENDER_PERSON_ID,
    name: F.director,
    givenName: VORNAME,
    familyName: NACHNAME.join(" "),
    url: `${BASIS}${GRUENDER_PFAD.de}`,
    jobTitle: en ? `Founder and Director of ${F.name}` : `Gründer und Director der ${F.name}`,
    description: en
      ? `Founder and director of ${F.name} (London, company number ${F.companyNo}), Austrian entrepreneur. Field of work: formation and ongoing administration of US companies with FIAON Global.`
      : `Gründer und Director der ${F.name} (London, Companies House Nr. ${F.companyNo}), österreichischer Unternehmer. Arbeitsgebiet: Gründung und laufende Betreuung von US-Gesellschaften mit FIAON Global.`,
    worksFor: { "@id": `${BASIS}/#organisation` },
    nationality: { "@type": "Country", name: "Austria" },
    knowsAbout: [...THEMEN[sp]],
    image: {
      "@type": "ImageObject", "@id": `${BASIS}${GRUENDER_PFAD.de}#portraet`, url: bild, contentUrl: bild,
      width: GRUENDER_PORTRAET.de.breite, height: GRUENDER_PORTRAET.de.hoehe,
      // Pflichthinweis am Bild (KI-Verordnung Art. 50 Abs. 4) — derselbe Hinweis steht sichtbar unter dem Porträt. Er steht auch
      // in der Bildunterschrift (caption), weil Google das Bild losgelöst von der Seite zeigen kann (Bildersuche, Personen-Kasten),
      // und in der Sprache der Seite. digitalSourceType: mit KI erzeugt (IPTC „trainedAlgorithmicMedia“ — das Porträt ist aus
      // Justins echten Fotos mit KI erzeugt, shared/fiaon-portraits.ts); dieselbe Angabe steckt seit 25.11.2026 in der Bilddatei (XMP).
      caption: `${GRUENDER_PORTRAET[sp].alt} — ${KI_PORTRAIT_HINWEIS[sp]}`,
      description: KI_PORTRAIT_HINWEIS[sp],
      digitalSourceType: "https://schema.org/TrainedAlgorithmicMediaDigitalSource",
    },
    identifier: { "@type": "PropertyValue", propertyID: "Companies House officer ID", value: GRUENDER_AMTSTRAEGER_URL.split("/officers/")[1].split("/")[0] },
    sameAs: [GRUENDER_AMTSTRAEGER_URL],
    subjectOf: PRESSE_ARTIKEL,
  };
}
