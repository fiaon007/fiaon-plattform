// ═══════════════════════════════════════════════════════════════════════════
// DIE FIRMENREGISTER DER USA (E-700, 01.01.2027): je Staat die Behörde und die Adresse ihrer Firmensuche.
//
// Geprüft am 01.01.2027: jede Adresse abgerufen; wo die Behörde Programme abweist (403), über den Link auf ihrer eigenen Seite oder ihren
// Eintrag in der Suchmaschine bestätigt. Iowa zeigt auf die Hilfe-Seite der Behörde, die zur Suche führt. Umgezogen seit 2024 und hier mit der neuen Adresse: Arizona, Arkansas, D.C., Hawaii, Michigan, Nebraska, Nevada, Oklahoma, Utah.
// „texas“ zeigt auf die kostenlose Suche des Comptroller; die Suche des Secretary of State kostet 1 $ je Abfrage.
// Ob Inhaber im Register stehen, kommt aus us-staaten (STAATEN_KURZ.inhaber, je Staat mit amtlicher Quelle) und wird hier nicht wiederholt.
// Prüfstand: scripts/pruef-us-register.ts
// ═══════════════════════════════════════════════════════════════════════════
import { STAATEN_KURZ, staatPfad, type StaatSprache } from "./us-staaten/liste";

const SOS = "Secretary of State";
/** Kürzel → [Behörde, Adresse der Firmensuche]. */
export const US_REGISTER: Readonly<Record<string, readonly [string, string]>> = {
  AL: [SOS, "https://www.sos.alabama.gov/government-records/business-entity-records"],
  AK: ["Division of Corporations", "https://www.commerce.alaska.gov/cbp/main/search/entities"],
  AZ: ["Corporation Commission", "https://arizonabusinesscenter.azcc.gov/EntitySearch/Index"],
  AR: [SOS, "https://www.sos.arkansas.gov/corps/search_all.php"],
  CA: [SOS, "https://bizfileonline.sos.ca.gov/search/business"],
  CO: [SOS, "https://www.coloradosos.gov/biz/BusinessEntityCriteriaExt.do"],
  CT: ["Secretary of the State", "https://service.ct.gov/business/s/onlinebusinesssearch"],
  DE: ["Division of Corporations", "https://icis.corp.delaware.gov/ecorp/entitysearch/namesearch.aspx"],
  DC: ["Department of Licensing and Consumer Protection", "https://corponline.dlcp.dc.gov/"],
  FL: ["Division of Corporations", "https://search.sunbiz.org/Inquiry/CorporationSearch/ByName"],
  GA: [SOS, "https://ecorp.sos.ga.gov/businesssearch"],
  HI: ["Business Registration Division", "https://hbe.dcca.hawaii.gov/search-and-buy"],
  ID: [SOS, "https://sosbiz.idaho.gov/search/business"],
  IL: [SOS, "https://apps.ilsos.gov/businessentitysearch/"],
  IN: [SOS, "https://bsd.sos.in.gov/publicbusinesssearch"],
  IA: [SOS, "https://sos.iowa.gov/businesses/business-entities-search-help"],
  KS: [SOS, "https://www.sos.ks.gov/eforms/BusinessEntity/Search.aspx"],
  KY: [SOS, "https://sosbes.sos.ky.gov/BusSearchNProfile/search.aspx"],
  LA: [SOS, "https://coraweb.sos.la.gov/commercialsearch/commercialsearch.aspx"],
  ME: [SOS, "https://apps3.web.maine.gov/nei-sos-icrs/ICRS?MainPage=x"],
  MD: ["Department of Assessments and Taxation", "https://egov.maryland.gov/businessexpress/entitysearch"],
  MA: ["Secretary of the Commonwealth", "https://corp.sec.state.ma.us/corpweb/corpsearch/CorpSearch.aspx"],
  MI: ["Department of Licensing and Regulatory Affairs", "https://www.michigan.gov/corpentitysearch"],
  MN: [SOS, "https://mblsportal.sos.mn.gov/Business/Search"],
  MS: [SOS, "https://corp.sos.ms.gov/corp/portal/c/page/corpbusinessidsearch/portal.aspx"],
  MO: [SOS, "https://bsd.sos.mo.gov/BusinessEntity/BESearch.aspx?SearchType=0"],
  MT: [SOS, "https://biz.sosmt.gov/search/business"],
  NE: [SOS, "https://business.nebraska.gov/search/business"],
  NV: [SOS, "https://orion.nv.gov/portal/public/"],
  NH: [SOS, "https://quickstart.sos.nh.gov/online/BusinessInquire"],
  NJ: ["Division of Revenue and Enterprise Services", "https://www.njportal.com/DOR/BusinessNameSearch/Search/BusinessName"],
  NM: [SOS, "https://enterprise.sos.nm.gov/search/business"],
  NY: ["Department of State", "https://apps.dos.ny.gov/publicInquiry/"],
  NC: [SOS, "https://www.sosnc.gov/online_services/search/by_title/_Business_Registration"],
  ND: [SOS, "https://firststop.sos.nd.gov/search/business"],
  OH: [SOS, "https://businesssearch.ohiosos.gov/"],
  OK: [SOS, "https://oklahoma.gov/sos/businesses/business-services/business-search.html"],
  OR: [SOS, "https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.login"],
  PA: ["Department of State", "https://file.dos.pa.gov/search/business"],
  RI: ["Department of State", "https://business.sos.ri.gov/corpweb/corpsearch/corpsearch.aspx"],
  SC: [SOS, "https://businessfilings.sc.gov/BusinessFiling/Entity/Search"],
  SD: [SOS, "https://sosenterprise.sd.gov/BusinessServices/Business/FilingSearch.aspx"],
  TN: [SOS, "https://tncab.tnsos.gov/business-entity-search"],
  TX: ["Comptroller of Public Accounts", "https://comptroller.texas.gov/taxes/franchise/account-status/search"],
  UT: ["Division of Corporations", "https://businessregistration.utah.gov/"],
  VT: [SOS, "https://bizfilings.vermont.gov/online/BusinessInquire"],
  VA: ["State Corporation Commission", "https://cis.scc.virginia.gov/"],
  WA: [SOS, "https://ccfs.sos.wa.gov/"],
  WV: [SOS, "https://apps.wv.gov/sos/businessentitysearch/"],
  WI: ["Department of Financial Institutions", "https://apps.dfi.wi.gov/apps/CorpSearch/Search.aspx"],
  WY: [SOS, "https://wyobiz.wyo.gov/Business/FilingSearch.aspx"],
};

const INHABER = {
  de: { ja: "ja", teilweise: "teilweise", nein: "nein" },
  en: { ja: "yes", teilweise: "in part", nein: "no" },
} as const;
/** In wie vielen Staaten die Namen der Inhaber stehen müssen (ja), nur Führung oder einzelne Personen (teilweise) oder niemand (nein). */
export const REGISTER_ZAHL = {
  ja: STAATEN_KURZ.filter((s) => s.inhaber === "ja").length,
  teilweise: STAATEN_KURZ.filter((s) => s.inhaber === "teilweise").length,
  nein: STAATEN_KURZ.filter((s) => s.inhaber === "nein").length,
} as const;

/** Die Tabelle „Staat · Behörde · Inhaber genannt · Firmensuche“, nach dem Namen in der Sprache der Seite sortiert. */
export function registerZeilen(sp: StaatSprache): string[][] {
  return [...STAATEN_KURZ].sort((a, b) => a[sp].localeCompare(b[sp], sp)).map((s) => {
    const [stelle, url] = US_REGISTER[s.code];
    return [`[${s[sp]}](${staatPfad(s, sp)})`, stelle, INHABER[sp][s.inhaber], `[${sp === "de" ? "Firmensuche öffnen" : "Open the search"}](${url})`];
  });
}
