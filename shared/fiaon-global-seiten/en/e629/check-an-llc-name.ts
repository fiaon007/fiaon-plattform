// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 73 — “CHECK AN LLC NAME” (E-629, 23.12.2026)
// Englische Schwester von e629/llc-name-pruefen.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben
// in britischem Englisch. Herkunft der Belege und die Ableitung zur Reservierung in Wyoming stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_STAATEN_EN } from "../../fakten-en";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;

/** Quellen dieses Beitrags mit englischen Titeln — dieselben Adressen wie im Deutschen (geprüft am 23.12.2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  deGesetz: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter I — name and reservation (§§ 18-102, 18-103)", url: "https://delcode.delaware.gov/title6/c018/sc01/index.html" },
  deSuche: { titel: "Delaware Division of Corporations — entity search", url: "https://icis.corp.delaware.gov/ecorp/entitysearch/namesearch.aspx" },
  fl0112: { titel: "Florida Statutes 2026, § 605.0112 — name of the LLC", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0112" },
  flSuche: { titel: "Florida Division of Corporations — entity search", url: "https://search.sunbiz.org/Inquiry/CorporationSearch/ByName" },
  wyLeitfaden: { titel: "Wyoming Secretary of State — How to Choose a Company Name", url: "https://sos.wyo.gov/Business/Docs/HowToChooseACompanyName.pdf" },
  wySuche: { titel: "Wyoming Secretary of State — entity search", url: "https://wyobiz.wyo.gov/Business/FilingSearch.aspx" },
  uspto: { titel: "USPTO — Comprehensive clearance search for similar trademarks", url: "https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/check-an-llc-name",
  sprache: "en",
  schwester: "/business/wissen/llc-name-pruefen",
  art: "wissen",
  seo: {
    titel: "Check an LLC name: register, trademark — FIAON Global",
    beschreibung: "Check an LLC name in Delaware, Florida and Wyoming: rules, register search, US trademark, domain, fees for reservation and name change, with a checklist.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 73",
  auge: "Knowledge · LLC name",
  h1: "Check an LLC name.",
  h1b: "Register, trademark, domain.",
  lead: "This page shows how to check the name of a US LLC before it is registered. The state compares the name with its own register; that does not replace a search for US trademarks. You will read which rules apply in Delaware, Florida and Wyoming, what reservation and a change of name cost, and in which order to check.",
  ziffern: [
    { wert: "4 checks", label: "register, trademark, domain and country of residence" },
    { wert: "$25 to $75", label: "is the fee for reserving the name, depending on the state" },
    { wert: "$220", label: "is the fee for a change of name in Delaware; $60 in Wyoming, $25 in Florida" },
  ],
  blick: [
    ["Required ending", "“LLC”, “L.L.C.” or “Limited Liability Company” in the name"],
    ["Register", "The name must be distinguishable from the entries held by the state"],
    ["Restricted words", "“Bank”, “Insurance” or “University” only with approval, or not at all"],
    ["Trademark", "Search at the US trademark office USPTO, plus earlier rights without registration"],
    ["Reservation", "One hundred and twenty days: $75 in Delaware, $25 in Florida, $60 in Wyoming"],
    ["Change of name", "Amendment of the formation document: $220, $25 or $60"],
    ["With FIAON Global", "We check your preferred name in the register before we file"],
  ],
  kurz: "You check an LLC name in four places: the state register, the US trademark office USPTO, the domain registries and your country of residence. The register admits only names that differ from existing entries and carry an ending such as “LLC”. Registration does not replace a trademark. If you are not forming the company yet, you may reserve the name in Delaware, Florida and Wyoming for one hundred and twenty days.",
  bloecke: [
    {
      typ: "text", id: "regeln", h2: "What the state checks",
      absaetze: [
        "Each state keeps its own register. It compares a new name with the companies and reservations recorded there. A name that is free in Florida may be taken in Delaware. You therefore check in the state in which you are forming the company.",
        "Two rules apply in Delaware, Florida and Wyoming. The name carries an ending that states the legal form. And it is distinguishable from existing entries. Small variations are not enough: “Nordlicht Holding LLC” and “Nordlicht Holdings, L.L.C.” count as the same name in Florida and Wyoming. The ending, the comma and the plural carry no weight there.",
        "Some words are restricted. Delaware excludes “bank” and its variations, except for supervised banks or where the context clearly refers to something other than banking (§ 18-102). The statute permits “Institute” and “Trust” there. In Florida, only authorised financial institutions may present themselves under words such as “bank” or “trust company” (§ 655.922). “College” and “university” require the approval of the competent commission (§ 1005.03). Florida reviews insurance words such as “insurance” separately; according to the register, written approval from the regulator is required.",
        "Wyoming keeps the longest list. “Academy”, “College”, “Institute”, “School” and “University” need the approval of the Department of Education, “Bank” and “Trust” that of the Division of Banking. This covers words of similar meaning in any language, and therefore German ones too. Wyoming accepts such formations on paper only; processing may take longer.",
      ],
    },
    {
      typ: "tabelle", id: "staaten", h2: "LLC names in three states",
      lead: "The table sets out rules and fees according to statute and fee schedule, as at December 2026. The addresses of the register searches are in the last row, the links in the sources.",
      kopf: ["", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Ending of the name", "“Limited Liability Company”, “L.L.C.” or “LLC” (§ 18-102)", "“Limited Liability Company”, “L.L.C.” or “LLC” (§ 605.0112)", "The same endings, also “Limited Company”, “LC”, “L.C.” and short forms with “Ltd.” and “Co.” (§ 17-29-108)"],
        ["Distinguishable", "Distinguishable from every registered or reserved entity; the office checks on reservation or filing", "Not sufficient: a different ending, articles, “and” or “&”, singular or plural, punctuation and symbols", "Not sufficient: a different ending, “the”, “a” or “and”, spacing, capitals, singular or plural, punctuation"],
        ["Restricted words", "“bank” and its variations", "“bank”, “trust company”, “insurance”, “college”, “university”, references to public authorities", "“bank”, “trust”, “academy”, “college”, “institute”, “school”, “university”"],
        ["Reservation", "One hundred and twenty days, then possible again; $75", "One hundred and twenty days, not renewable; $25", "One hundred and twenty days; $60 as any other LLC filing"],
        ["Change of name", "Certificate of Amendment, $220", "Amendment of the Articles of Organization, $25", "Amendment of the Articles of Organization, $60"],
        ["Second name (DBA)", "Trade name, $25 and a business licence", "Fictitious name, $50; mandatory when trading under a different name", "Trade name, $100; voluntary"],
        ["Register search", "icis.corp.delaware.gov", "search.sunbiz.org", "wyobiz.wyo.gov"],
      ],
      fuss: [
        "The search in Delaware is free of charge and shows current and former entities. A result there says nothing about the current status.",
        "In Wyoming, reserving an LLC name falls under “Any Other Filing”; the line “Trade Name Reservation” ($30) applies to second names.",
      ],
    },
    {
      typ: "etappen", id: "pruefliste", h2: "Checking an LLC name: eight steps",
      lead: "The order runs from the shortest check to the most thorough. If a name drops out early, you save the remaining steps.",
      etappen: [
        { titel: "Settle on two names", text: "Note one preferred name and one alternative. Leave out the ending “LLC” when you search, because it does not make a name distinguishable. Wyoming does not permit conflicting endings such as “Corp LLC”." },
        { titel: "Search the register", text: "Search only for the distinguishing words, in singular and plural. In Wyoming, select the search type “Contains”. Inactive entries count too: the name of an administratively dissolved LLC becomes free only after two years in Wyoming, and after one year in Florida." },
        { titel: "Clear restricted words", text: "If the name contains a word such as “Bank”, “Insurance” or “University”, clear the approval before filing. A different name avoids this procedure." },
        { titel: "Search US trademarks", text: "Search the USPTO database for identical and similar signs. Consider sound, appearance and meaning. What counts is related goods and services, even where they sit in a different class." },
        { titel: "Search earlier rights", text: "In the United States, trademark rights also arise through use alone. Search for the name in several search engines, in the state trademark registers and in the state business registers." },
        { titel: "Check the domain", text: "Check whether the matching address is free and who uses similar addresses for what kind of business. A free domain is no indication of a free trademark." },
        { titel: "Check your home country", text: "If you also wish to use the name in your country of residence, search there for trademarks and company names. In Germany, the search starts in DPMAregister and the commercial register." },
        { titel: "File or reserve", text: "Once all checks are complete, formation or reservation follows. Use the name on printed matter, agreements and your website only after the state has confirmed the registration." },
      ],
    },
    {
      typ: "text", id: "marke", h2: "Trademark, domain and home country",
      absaetze: [
        "A company name and a trademark are two different rights. The entry in the register makes the name publicly known. In Florida, it expressly creates no presumption that the name belongs to you (§ 605.0112). Wyoming also excludes names that are identical or deceptively similar to a trademark registered there (§ 17-29-108). None of the three states carries out a nationwide trademark search for you.",
        "The USPTO refuses a trademark where there is a likelihood of confusion with an earlier one. The signs need not be identical. Similar sound, appearance or meaning is sufficient if the goods or services are related as well. You apply the same test to your LLC name as soon as it appears on products, invoices or the website.",
        "There are also rights without registration, known as common law rights. They arise through use in commerce and apply in the area where the trademark is used. In certain cases, their owner may take action even against a registered trademark. For this search, the USPTO names the internet, the state registers and the domain name registries.",
        "Applying for a US trademark of your own is a second, separate procedure. The base fee of the USPTO is $350 per class. Applicants domiciled outside the United States need a US-licensed attorney for it.",
        "Your country of residence has rules of its own. In Germany, the name under which a business trades is protected as a company designation (section 5 of the German Trade Mark Act, MarkenG). Its owner may demand that confusingly similar names are not used (section 15 MarkenG). This also concerns a US LLC that offers its services in Germany. DPMAregister can be searched free of charge, but it does not display similar signs of its own accord.",
      ],
    },
    {
      typ: "fuerwider", id: "reservieren", h2: "Reserving an LLC name in advance",
      lead: "A reservation keeps the name free before the LLC exists. It is not mandatory: once the LLC is registered, the name is in the register anyway.",
      plus: {
        titel: "For a reservation",
        punkte: [
          "The name stays blocked for you for one hundred and twenty days while documents or approvals are outstanding.",
          "In all three states, the reservation may be transferred to another person.",
          "In Delaware, you may reserve the same name again once the period has ended.",
        ],
      },
      minus: {
        titel: "Against a reservation",
        punkte: [
          "It costs a separate fee: $75 in Delaware, $25 in Florida, $60 in Wyoming.",
          "In Florida, it cannot be renewed (§ 605.01125).",
          "It applies in that state only and says nothing about trademarks, domains or your country of residence.",
        ],
      },
    },
    {
      typ: "text", id: "dba", h2: "DBA: the second name",
      absaetze: [
        "An LLC may trade under a name other than the one in its formation document. This name is generally called a DBA (“Doing Business As”), in Florida a fictitious name, in Delaware and Wyoming a trade name. It is not a separate company: the LLC remains the contracting party.",
        "Florida requires registration where a company does business there under a name other than its legal name (§ 865.09). The name is first advertised once in a newspaper in the county. The fee is $50; the registration runs for five calendar years at most and ends on 31 December. Without it, the company cannot bring proceedings in the courts of Florida.",
        "In Delaware, the Division of Revenue has kept a statewide register since 2 February 2026, accessible through the Delaware One Stop portal. A trade name costs $25 once and requires a business licence. Companies that do no business in Delaware may use a separate licence for $25 a year. In Wyoming, registration is voluntary; it costs $100 and renewal $50.",
        "A DBA does not keep the name free for you. In Florida and Delaware, someone else may register the same second name as well. Earlier trademark and company name rights remain unaffected.",
      ],
    },
    {
      typ: "text", id: "ablehnung", h2: "Refusal and change of name",
      absaetze: [
        "If a name is not distinguishable or contains a restricted word, the state does not register the LLC. In Delaware, the office may suspend the filing. If a corrected version arrives with the fees within five business days of the notice, the original time of filing applies (§ 18-206). Wyoming reviews on the following business day and replies by email; further documents and fees may then be required.",
        "The second case concerns the time after registration: a trademark owner objects to the name. Whether the claim is valid is assessed by a US lawyer. Short of litigation, the options are then a settlement or a new name.",
        "For a new name, you amend the formation document. The fee is $220 in Delaware, $25 in Florida and $60 in Wyoming. The new name goes through the same checks as the first. The LLC remains the same company, and its agreements continue.",
        "The US tax authority IRS is then informed of the new name: depending on the classification, by a box in the tax return or by a signed letter. For an LLC, the IRS does not require a new EIN after a mere change of name. Finally, you update the operating agreement, accounts, agreements, website and any registered DBA.",
      ],
    },
    { typ: "paket", id: "mandat", h2: "The name check in your engagement", lead: `You give us one preferred name and one alternative. We check the name in the state register before we file the formation. The trademark search and the choice of name remain with you. ${P.karteLead}`, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "A free name in the register says nothing about trademarks. The two checks belong together.",
        "The state checks the name only on reservation or filing. Searching beforehand is the responsibility of the applicant.",
        "Fees change. The fee schedule on the day of filing applies.",
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Related guides",
      lead: "Once the name is settled, the state, registered agent, formation and EIN follow.",
      eintraege: [
        { pfad: "/en/business/knowledge/form-a-us-llc", tag: "Formation" },
        { pfad: "/en/business/knowledge/choosing-a-state", tag: "State" },
        { pfad: "/en/business/knowledge/registered-agent-address", tag: "Address" },
        { pfad: "/en/business/knowledge/applying-for-an-ein", tag: "EIN" },
      ],
    },
  ],
  fragen: [
    { f: "How do I check whether an LLC name is available?", a: "Search for the name in the register of the state in which you are forming the company, without the ending “LLC” and in singular and plural. Then search the US trademark office USPTO for identical and similar trademarks. Finally, check the internet, the domain and the registers in your country of residence. The state gives a binding answer only on reservation or filing." },
    { f: "What does it cost to reserve an LLC name?", a: "Reservation costs $75 in Delaware, $25 in Florida and $60 in Wyoming (as at December 2026). In all three states it lasts one hundred and twenty days. Delaware then permits a new reservation, while Florida rules out renewal. If you form the LLC straight away, you do not need a reservation." },
    { f: "Does “LLC” have to be in the company name?", a: "Yes. Delaware and Florida require “Limited Liability Company”, “L.L.C.” or “LLC”. Wyoming also permits forms such as “Limited Company”, “LC” and “L.C.”. The ending is part of the registered name and also appears on agreements and invoices. It does not make a name distinguishable." },
    { f: "May an LLC use “Bank”, “Insurance” or “University” in its name?", a: "Mostly only with the approval of an authority. Delaware in principle excludes “bank” for companies that are not supervised. Florida restricts banking words as well as “college” and “university” and reviews insurance words separately. Wyoming requires the approval of the Division of Banking or the Department of Education, even for words in other languages." },
    { f: "Does registering the LLC protect my name as a trademark?", a: "No. Registration only prevents the same state from registering a second company under that name. Florida states in its statute that it creates no presumption of a right to the name. Trademark rights arise through use or through registration with the USPTO or a state. A trademark registered with the USPTO applies throughout the United States." },
    { f: "Can an LLC use the same name in two states?", a: "That depends on both registers, because each state checks only its own entries. If the LLC wishes to operate in a second state, it registers there as a foreign company. If the name is taken there, it uses an alternate name in that state. You therefore also check the states in which you intend to work later." },
    { f: "How do I change the name of an existing LLC?", a: "You check the new name and file an amendment of the formation document with the state. This costs $220 in Delaware, $25 in Florida and $60 in Wyoming. You then notify the IRS of the new name; the EIN stays the same after a mere change of name. The operating agreement, accounts and agreements follow." },
    { f: "Do I need a DBA for my LLC?", a: "Only if the LLC trades under a name other than its registered one. Florida then requires registration of a fictitious name for $50. In Delaware, the trade name is registered with the Division of Revenue for $25. In Wyoming, registration is voluntary. If you work under the full name of the LLC, you do not need a DBA." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/delaware", "/en/business/florida", "/en/business/wyoming", "/en/business/knowledge/llc-vs-corporation", "/en/business/knowledge/us-company-registers"],
  quellen: [
    QUELLEN.deGesetz,
    QUELLEN_STAATEN_EN.delaware[0],
    QUELLEN.deSuche,
    QUELLEN.fl0112,
    QUELLEN_STAATEN_EN.florida[0],
    QUELLEN.flSuche,
    QUELLEN.wyLeitfaden,
    QUELLEN_STAATEN_EN.wyoming[0],
    QUELLEN.wySuche,
    QUELLEN.uspto,
  ],
};
