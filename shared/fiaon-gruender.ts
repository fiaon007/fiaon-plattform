// ═══════════════════════════════════════════════════════════════════════════
// DIE PERSONENSEITE DES GRÜNDERS — Adresse, Stand, Kopf und Kennung (E-530, 25.11.2026)
//
// Befund 25.11.2026 (Recherche E-530, ki.md und marke_extern.md): Für die Suche „Justin Schwarzott“ gab es auf fiaon.com
// keine eigene Seite — /justin-schwarzott war ein Soft-404 (leere App-Hülle mit 200), im Datenblock fehlten Person und
// `founder`, /llms.txt nannte den Gründer nicht. Google und KI-Suchen fanden darum fast nur fremde Werbetexte.
// Die Seite /justin-schwarzott (englisch /en/justin-schwarzott) ist die eine Heimat der Person (Fachwort „Entity Home“):
// Kopf, Datenblock (ProfilePage + Person mit fester @id), Sitemap, hreflang-Paar und /llms.txt verweisen auf sie.
//
// Diese Datei ist bewusst klein — wie shared/fiaon-serioes.ts: Sie steht in der SEO-Tabelle und in der Grenze der
// Business-Welt (shared/fiaon-business-grenze.ts), die der Browser auf jeder Seite lädt. Den ganzen Seitentext trägt
// shared/fiaon-gruender-seite.ts — die sichtbare Seite und der Server (Vorab-HTML, FAQ, Datenblock) lesen ihn von dort.
//
// Nur öffentlich belegte Angaben (Faktenblatt E-530, Ampel GRÜN): Gründer und Director der FIAON LTD, zugleich Company
// Secretary, Companies House Nr. 17318250, eingetragen am 3. Juli 2026, Identität vom Register bestätigt, österreichischer
// Unternehmer. Kein Wohnort, kein Geburtsdatum, keine Zahlen zu Umsatz, Klienten oder Mandaten.
// ═══════════════════════════════════════════════════════════════════════════
import { FIAON_FIRMA } from "./fiaon-firma";

/** Die Adressen der Seite — deutsch und englisch (das Paar für hreflang, Sprachumschalter und Sitemap). */
export const GRUENDER_PFAD = { de: "/justin-schwarzott", en: "/en/justin-schwarzott" } as const;
/** Stand der Angaben auf der Seite (Sitemap lastmod, Vermerk unter dem Text) — Tag der Prüfung im Register. */
export const GRUENDER_STAND = "2026-12-23";
/** Tag der Erstveröffentlichung (ProfilePage dateCreated). */
export const GRUENDER_ERSCHIENEN = "2026-11-25";

/** Die Adresse der Website (wie SEO_BASIS — hier ohne Import, damit diese Datei klein bleibt und keinen Kreis bildet). */
const BASIS = "https://fiaon.com";
/** Die eine Kennung der Person im Datenblock — dieselbe auf jeder Seite (founder, accountablePerson, ProfilePage). */
export const GRUENDER_PERSON_ID = `${BASIS}${GRUENDER_PFAD.de}#person`;
/** Gründungstag der FIAON LTD laut Companies House (Organization.foundingDate). */
export const FIAON_GRUENDUNG = "2026-07-03";
/** Die Seite des Amtsträgers im Companies House (Bestellung zum Director der FIAON LTD) — der einzige `sameAs` der Person. */
export const GRUENDER_AMTSTRAEGER_URL = "https://find-and-update.company-information.service.gov.uk/officers/1YeHHepb06bqPcVML8GZ6L10BYE/appointments";
/** Die Liste der Amtsträger der FIAON LTD (Director und Company Secretary). */
export const FIAON_AMTSTRAEGER_URL = `https://find-and-update.company-information.service.gov.uk/company/${FIAON_FIRMA.companyNo}/officers`;

/** Ist das eine der beiden Adressen der Personenseite? */
export const istGruenderPfad = (pfad: string): boolean => {
  const p = (pfad.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();
  return p === GRUENDER_PFAD.de || p === GRUENDER_PFAD.en;
};

/** Der Verweis auf die Person im Datenblock (founder der Firma, accountablePerson der Ratgeber) — überall dieselbe @id. */
export function gruenderVerweis(): { "@type": "Person"; "@id": string; name: string; url: string } {
  return { "@type": "Person", "@id": GRUENDER_PERSON_ID, name: FIAON_FIRMA.director, url: `${BASIS}${GRUENDER_PFAD.de}` };
}

/** Titel, Beschreibung, Überschrift und Einleitung — eine Quelle für die Seite und die SEO-Tabelle. */
export const GRUENDER_KOPF = {
  de: {
    titel: `${FIAON_FIRMA.director} — Gründer und Director der ${FIAON_FIRMA.name}`,
    beschreibung: `${FIAON_FIRMA.director} ist Gründer und Director der ${FIAON_FIRMA.name}, London (Companies House Nr. ${FIAON_FIRMA.companyNo}). Arbeitsgebiet: US-Gesellschaften mit FIAON Global.`,
    krume: FIAON_FIRMA.director,
    h1: FIAON_FIRMA.director,
    h1b: `Gründer und Director der ${FIAON_FIRMA.name}`,
    lead: `${FIAON_FIRMA.director} bringt Unternehmer aus dem deutschsprachigen Raum mit einer eigenen Gesellschaft in die USA. Er ist Gründer und Director der ${FIAON_FIRMA.name} in London, die seit dem 3. Juli 2026 im Companies House eingetragen ist (Nr. ${FIAON_FIRMA.companyNo}), und hat FIAON Global aufgebaut: Gründung, US-Steuernummern und jährliche Pflichten in einem Mandat.`,
  },
  en: {
    titel: `${FIAON_FIRMA.director} — Founder and Director of ${FIAON_FIRMA.name}`,
    beschreibung: `${FIAON_FIRMA.director} is the founder and director of ${FIAON_FIRMA.name}, London (company number ${FIAON_FIRMA.companyNo}), working on US companies with FIAON Global.`,
    krume: FIAON_FIRMA.director,
    h1: FIAON_FIRMA.director,
    h1b: `Founder and Director of ${FIAON_FIRMA.name}`,
    lead: `${FIAON_FIRMA.director} brings business owners from German-speaking countries to the United States with a company of their own. He is the founder and director of ${FIAON_FIRMA.name} in London, registered with Companies House since 3 July 2026 (No. ${FIAON_FIRMA.companyNo}), and built FIAON Global: formation, US tax numbers and annual obligations in one engagement.`,
  },
} as const;
