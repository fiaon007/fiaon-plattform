// ═══════════════════════════════════════════════════════════════════════════
// BERATUNGSFELDER — DAS VERZEICHNIS AUF ENGLISCH (E-635, 23.12.2026)
// Britisches Englisch. Die Kennungen (slug, gruppe) bleiben die deutschen; die englischen Adressen stehen in
// shared/fiaon-global-pfade.ts. Begriffe wie auf den bestehenden englischen Seiten: „Arrange a call“,
// „Request your proposal“, „engagement“ (Mandat), „fee“ (Honorar), „financing“.
// ═══════════════════════════════════════════════════════════════════════════
import { FELDER, WEITERE, GRUPPEN, GRUPPEN_WEITERE, type FeldEintrag, type FeldGruppe } from "./register";

type Worte = Pick<FeldEintrag, "name" | "kurz" | "zeile" | "verb">;
export const GRUPPEN_EN: Record<string, Pick<FeldGruppe, "name" | "satz">> = {
  gesellschaften: { name: "International companies", satz: "Form, take over, protect your brand." },
  markteintritt: { name: "Market entry", satz: "From Europe to the US. From the US to Europe." },
  finanzierung: { name: "Financing", satz: "In the US and at home." },
  pruefung: { name: "Checks and risk", satz: "Obligations in view, partners checked." },
  strategie: { name: "Strategy and leadership", satz: "Where your company stands and what comes next." },
  nachfolge: { name: "Acquisition, sale, succession", satz: "Hand over a company or take one on." },
  digital: { name: "AI and digital", satz: "What an AI takes on and how US customers reach you." },
  unternehmen: { name: "The firm", satz: "Who we are and how we work." },
  branchen: { name: "Sectors", satz: "Where businesses like yours begin." },
};
export const FELDER_EN: Record<string, Worte> = {
  "us-firmengruendung": { name: "Form a US company", kurz: "US company", zeile: "Your own LLC in Delaware, Florida or Wyoming, filed and documented.", verb: "form your US company" },
  "firmenkarten-kapital": { name: "US financing", kurz: "US financing", zeile: "Financing and business credit cards for your US company, fully prepared.", verb: "support your US financing" },
  "us-gesellschaft-uebernehmen": { name: "Take over an existing US company", kurz: "Existing US LLC", zeile: "Your existing LLC reviewed, put in order and looked after from then on.", verb: "put your existing LLC in order" },
  "gesellschaften-international": { name: "Companies in further countries", kurz: "Further countries", zeile: "The United Kingdom, Estonia, Switzerland and the Emirates, each with a clear purpose.", verb: "form companies in four further countries" },
  "us-marke": { name: "Protect your brand in the US", kurz: "US trade mark", zeile: "Your name filed with the US trade mark office, through a licensed US attorney.", verb: "protect your brand in the US" },
  "fahrplan-usa": { name: "Roadmap for US market entry", kurz: "US market entry", zeile: "Twelve months on one page: route, costs, deadlines, who does what.", verb: "plan your US market entry" },
  "markteintritt-deutschland-schweiz": { name: "Market entry: Germany and Switzerland", kurz: "Entry: DE and CH", zeile: "For companies from the US and the UK that want to sell there.", verb: "open the way into Germany and Switzerland" },
  "mitarbeiter-usa": { name: "Hiring staff in the US", kurz: "Staff in the US", zeile: "Your first hire in the US, in order from contract to payroll.", verb: "organise your first US hire" },
  "businessplan-e2-visum": { name: "Business plan for the E-2 visa", kurz: "E-2 business plan", zeile: "The business plan your US immigration attorney needs for the application.", verb: "write your business plan for the E-2 visa" },
  "firmenfinanzierung": { name: "Bank file and business financing", kurz: "Bank file", zeile: "A file your bank can work with: figures, forecast, project.", verb: "prepare your bank file" },
  "investorenunterlagen": { name: "Documents for investors", kurz: "Investors", zeile: "Presentation, financial model and data room, all of a piece.", verb: "build your documents for investors" },
  "foerdermittel": { name: "Grants in Germany", kurz: "Grants", zeile: "Which programmes fit, and the application to go with them, before you invest.", verb: "find suitable grants" },
  "zahlungsverkehr": { name: "Payments and currency", kurz: "Payments", zeile: "Take dollars, spend euros, and know what the exchange costs.", verb: "organise your payments in dollars and euros" },
  "us-pflichten": { name: "Annual administration of your US obligations", kurz: "US obligations", zeile: "State fee, registered agent and US filing, every year by the deadline.", verb: "keep your US deadlines" },
  "geschaeftspartner-pruefen": { name: "Checking business partners", kurz: "Partner checks", zeile: "A report with a traffic light before you pay, deliver or sign.", verb: "check your business partners" },
  "standortbestimmung": { name: "Business review", kurz: "Business review", zeile: "Eight areas of your company, one overview, three next steps.", verb: "establish where your company stands" },
  "strategie-mandat": { name: "Strategy engagement", kurz: "Strategy engagement", zeile: "Three months, three projects, a fixed rhythm.", verb: "keep your key projects moving" },
  "finanzleitung-auf-zeit": { name: "Interim finance lead or advisory board", kurz: "Interim finance lead", zeile: "Liquidity, figures and bank meetings, led for six months.", verb: "take on your finance lead for a time" },
  "kosten-check": { name: "Cost review", kurz: "Cost review", zeile: "Contracts, fees and premiums: what you keep paying and what you can save.", verb: "review your running costs" },
  "nachfolge": { name: "Succession and company sale", kurz: "Succession", zeile: "From the first talk about value to handing over the keys.", verb: "see your succession through" },
  "firmenkauf": { name: "Company acquisition", kurz: "Acquisition", zeile: "Search, review, valuation and financing for your acquisition.", verb: "guide you through your acquisition" },
  "ki-im-unternehmen": { name: "AI in your company", kurz: "AI in your company", zeile: "Calls, receipts, quotes: what an AI takes on and what stays with you.", verb: "set up AI in your company" },
  "website-us-nummer": { name: "Website, domain and US number", kurz: "Website and US number", zeile: "Your presence for US customers: site, address, telephone.", verb: "build your presence for US customers" },
  "so-arbeiten-wir": { name: "How we work", kurz: "How we work", zeile: "From the initial call to handover: five steps, one fixed fee.", verb: "" },
  "ueber-uns": { name: "About us", kurz: "About us", zeile: "Three names, one company in London and everything open to checking.", verb: "" },
  "erstgespraech": { name: "The initial call", kurz: "Initial call", zeile: "Thirty minutes with an agenda. You choose the subject.", verb: "" },
  "fuer-steuerberater": { name: "For tax advisers and lawyers", kurz: "For tax advisers", zeile: "Your client wants to go to the US. The tax engagement stays with you.", verb: "" },
  "handwerk": { name: "Skilled trades", kurz: "Skilled trades", zeile: "Full books, materials paid in advance, succession open.", verb: "" },
  "handel": { name: "Retail and e-commerce", kurz: "Retail", zeile: "Goods, customs, currency: what is left from selling into the US.", verb: "" },
  "industrie": { name: "Industry and engineering", kurz: "Industry", zeile: "When a company of your own near your US customer pays its way.", verb: "" },
  "software": { name: "Software and agencies", kurz: "Software", zeile: "US customers, US contracts and the question of how long the money lasts.", verb: "" },
};
import type { FeldSprache } from "./pfade";
export type { FeldSprache };
const uebersetzt = (f: FeldEintrag): FeldEintrag => ({ ...f, ...FELDER_EN[f.slug] });
const gruppeEn = (g: FeldGruppe): FeldGruppe => ({ ...g, ...GRUPPEN_EN[g.id] });
/** Das ganze Verzeichnis in einer Sprache — Bauteile lesen nur noch dies. */
export function verzeichnis(sprache: FeldSprache) {
  const en = sprache === "en";
  const felder = en ? FELDER.map(uebersetzt) : FELDER, weitere = en ? WEITERE.map(uebersetzt) : WEITERE;
  const gruppen = en ? GRUPPEN.map(gruppeEn) : GRUPPEN, gruppenWeitere = en ? GRUPPEN_WEITERE.map(gruppeEn) : GRUPPEN_WEITERE;
  const alle = [...felder, ...weitere], alleGruppen = [...gruppen, ...gruppenWeitere];
  return {
    felder, weitere, gruppen, gruppenWeitere, alle,
    feld: (slug: string): FeldEintrag => { const f = alle.find((x) => x.slug === slug); if (!f) throw new Error(`Beratungsfeld „${slug}“ fehlt im Verzeichnis`); return f; },
    gruppe: (id: string): FeldGruppe => alleGruppen.find((g) => g.id === id)!,
    felderVon: (id: string): FeldEintrag[] => alle.filter((f) => f.gruppe === id),
  };
}
const VZ = { de: verzeichnis("de"), en: verzeichnis("en") };
export const verzeichnisIn = (sprache: FeldSprache) => VZ[sprache];
