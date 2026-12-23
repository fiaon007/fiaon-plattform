// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — CHECKLISTEN ZUM AUSDRUCKEN (23.12.2026, E-629)
//
// Zwei PDFs, je deutsch und englisch, öffentlich unter /downloads/…: „US-Gründung 2027“ und „Sammelliste Form 5472“.
// Der Text steht hier, die Beträge kommen aus fiaon-global-seiten/fakten.ts (eine Quelle mit den Seiten). Gebaut werden die
// Dateien mit scripts/checklisten-pdf.ts; scripts/pruef-checklisten.ts prüft Worte, Zahlen und ob die PDFs zum Text passen.
// Quellen Form 5472: IRS, Instructions for Form 5472 (12/2026), gelesen am 23.12.2026.
// ═══════════════════════════════════════════════════════════════════════════
import { FRISTEN, IRS, STAAT } from "./fiaon-global-seiten/fakten";
import { satz } from "./fiaon-global-saetze";

export type ListenSprache = "de" | "en";
export type ListenTeil =
  | { art: "haken"; titel: string; einleitung?: string; spalten?: 2; punkte: { t: string; d?: string }[] }
  | { art: "tabelle"; titel: string; einleitung?: string; kopf: string[]; zeilen: string[][]; breiten?: number[]; leer?: boolean }
  | { art: "felder"; titel: string; einleitung?: string; felder: string[] };
export interface Checkliste {
  id: "us-gruendung" | "form-5472"; sprache: ListenSprache; datei: string; titel: string; unterzeile: string; lead: string; stand: string;
  teile: ListenTeil[]; quellen: { titel: string; url: string }[]; mehr: { text: string; pfad: string };
}

export const CHECKLISTEN_STAND = { iso: "2026-12-23", de: "Dezember 2026", en: "December 2026" } as const;
const usdEn = (t: string) => t.replace(/(\d{1,3}(?:\.\d{3})*)(?:,(\d{2}))? \$/g, (_m, a: string, b?: string) => `$${a.replace(/\./g, ",")}${b ? `.${b}` : ""}`);

const QUELLEN = {
  delaware: ["Delaware Division of Corporations — Fee Schedule", "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf"],
  florida: ["Florida Statutes § 605.0213, § 605.0212", "https://www.flsenate.gov/Laws/Statutes/2026/605.0213"],
  wyoming: ["Wyoming Secretary of State — Business Fees", "https://sos.wyo.gov/Business/Docs/BusinessFees.pdf"],
  ss4: ["IRS — Instructions for Form SS-4", "https://www.irs.gov/instructions/iss4"],
  i5472: ["IRS — Instructions for Form 5472 (12/2026)", "https://www.irs.gov/instructions/i5472"],
  i7004: ["IRS — Instructions for Form 7004", "https://www.irs.gov/instructions/i7004"],
  w7: ["IRS — Instructions for Form W-7", "https://www.irs.gov/instructions/iw7"],
  i6038: ["26 CFR § 1.6038A-3 — Record maintenance", "https://www.ecfr.gov/current/title-26/chapter-I/subchapter-A/part-1/section-1.6038A-3"],
} as const;
const q = (...k: (keyof typeof QUELLEN)[]) => k.map((x) => ({ titel: QUELLEN[x][0], url: QUELLEN[x][1] }));

const GRUENDUNG_DE: Checkliste = {
  id: "us-gruendung", sprache: "de", datei: "checkliste-us-gruendung-2027.pdf",
  titel: "Checkliste US-Gründung 2027", unterzeile: "Von der ersten Frage bis zum Ende des ersten Jahres",
  lead: "Alles, was für eine LLC aus dem Ausland ansteht, in der Reihenfolge, in der es gebraucht wird. Zum Abhaken und Aufheben.",
  stand: CHECKLISTEN_STAND.de,
  teile: [
    { art: "haken", titel: "1 · Vor der Gründung", punkte: [
      { t: "Zweck in einem Satz notiert", d: "Wer kauft, wo wird geliefert, wer schließt die Verträge?" },
      { t: "Ort der Geschäftsleitung mit dem Steuerberater im Wohnsitzland besprochen", d: "Er bestimmt, wo die Gesellschaft in der Regel steuerpflichtig ist." },
      { t: "Bundesstaat gewählt", d: "Büro, Lager oder Mitarbeiter in einem Staat? Dann zählt dieser Staat zuerst." },
      { t: "Drei Namen notiert und im Register des Staats geprüft", d: "Dazu eine Suche im Markenregister der USPTO und nach der Domain." },
      { t: "Inhaber und Anteile festgelegt", d: "Eine Person oder mehrere — davon hängen Steuerformulare und Operating Agreement ab." },
      { t: "Reisepass gültig, Wohnsitznachweis aktuell" },
    ] },
    { art: "haken", titel: "2 · Gründung", punkte: [
      { t: "Registered Agent mit Anschrift im Bundesstaat benannt", d: "In Delaware, Florida und Wyoming Pflicht; er nimmt amtliche Post entgegen." },
      { t: "Gründungsurkunde eingereicht", d: `Delaware ${STAAT.delaware.gruendung} · Florida ${STAAT.florida.gruendung} · Wyoming ${STAAT.wyoming.gruendung} an den Staat.` },
      { t: "Bestätigte Urkunde erhalten und als PDF abgelegt" },
      { t: "Operating Agreement unterzeichnet", d: "Institute fragen danach, auch wenn es nur einen Inhaber gibt." },
      { t: "US-Geschäftsadresse und US-Telefonnummer eingerichtet", d: "Überall gleich geschrieben: Urkunde, EIN-Bescheid, Website, Rechnungen." },
    ] },
    { art: "haken", titel: "3 · Steuernummern", punkte: [
      { t: "EIN mit Form SS-4 beantragt", d: "Steuernummer der Gesellschaft; ohne Sozialversicherungsnummer per Fax oder Post." },
      { t: "EIN-Bescheid (CP 575) sicher abgelegt", d: "Er wird bei jedem Kontoantrag gebraucht." },
      { t: "Geprüft, ob eine ITIN nötig ist", d: "Persönliche Steuernummer, Antrag mit Form W-7 — nur mit steuerlichem Grund." },
    ] },
    { art: "haken", titel: "4 · Geschäft aufnehmen", punkte: [
      { t: "Unterlagen für das Geschäftskonto vollständig", d: "Urkunde, Operating Agreement, EIN-Bescheid, Reisepass, Wohnsitznachweis, Beschreibung der Tätigkeit." },
      { t: "Sales Tax geprüft", d: "Pflicht dort, wo Lager stehen oder die Umsatzschwelle eines Staats erreicht ist." },
      { t: "Buchhaltung ab dem ersten Tag", d: "Jede Einlage, Entnahme und Zahlung mit Beleg: Form 5472 verlangt sie." },
      { t: "Beteiligung im Wohnsitzland gemeldet", d: "In Deutschland nach § 138 AO, zusammen mit der Steuererklärung." },
    ] },
    { art: "tabelle", titel: "5 · Termine 2027", einleitung: "Kalenderjahr als Steuerjahr. Ihr eigener Termin in Wyoming ist der erste Tag Ihres Gründungsmonats.",
      kopf: ["Termin", "Was", "Betrag oder Folge", "Erledigt"], breiten: [21, 37, 32, 10], zeilen: [
        [FRISTEN.f1065, "Form 1065 — LLC mit mehreren Inhabern", "verlängerbar mit Form 7004", ""],
        ["15. April", "Form 5472 mit Form 1120 — LLC mit einem ausländischen Inhaber", `Strafe ${IRS.strafe5472}`, ""],
        ["1. Mai (Samstag)", `Florida: ${STAAT.florida.jahrName}`, `${STAAT.florida.jahr}; danach zusätzlich 400 $`, ""],
        ["1. Juni", `Delaware: ${STAAT.delaware.jahrName}`, `${STAAT.delaware.jahr}; bei Verzug 200 $ und 1,5 % je Monat`, ""],
        ["Gründungsmonat", `Wyoming: Annual Report`, STAAT.wyoming.jahr, ""],
        ["15. Oktober", "Form 5472 nach Verlängerung", "mit Form 7004, eingereicht bis 15. April", ""],
      ] },
  ],
  quellen: q("delaware", "florida", "wyoming", "ss4", "w7", "i5472", "i7004"),
  mehr: { text: "Jeder Schritt ausführlich, mit Quellen", pfad: "/business/wissen/llc-gruenden" },
};

const GRUENDUNG_EN: Checkliste = {
  id: "us-gruendung", sprache: "en", datei: "us-company-formation-checklist-2027.pdf",
  titel: "US company formation checklist 2027", unterzeile: "From the first question to the end of year one",
  lead: "Everything an LLC formed from abroad calls for, in the order in which it is needed. Tick it off and keep it.",
  stand: CHECKLISTEN_STAND.en,
  teile: [
    { art: "haken", titel: "1 · Before formation", punkte: [
      { t: "Purpose noted in one sentence", d: "Who buys, where is it delivered, who signs the contracts?" },
      { t: "Place of management discussed with the tax adviser at home", d: "It determines where the company is generally liable to tax." },
      { t: "State chosen", d: "An office, warehouse or staff in one state? Then that state comes first." },
      { t: "Three names noted and checked in the state register", d: "Plus a search of the USPTO trade mark register and for the domain." },
      { t: "Owners and shares settled", d: "One person or several — tax forms and the operating agreement depend on it." },
      { t: "Valid passport and recent proof of address" },
    ] },
    { art: "haken", titel: "2 · Formation", punkte: [
      { t: "Registered agent with an address in the state appointed", d: "Mandatory in Delaware, Florida and Wyoming; the agent receives official post." },
      { t: "Formation document filed", d: usdEn(`Delaware ${STAAT.delaware.gruendung} · Florida ${STAAT.florida.gruendung} · Wyoming ${STAAT.wyoming.gruendung} to the state.`) },
      { t: "Certified document received and stored as a PDF" },
      { t: "Operating agreement signed", d: "Institutions ask for it, even where there is only one owner." },
      { t: "US business address and US telephone number set up", d: "Written the same everywhere: certificate, EIN notice, website, invoices." },
    ] },
    { art: "haken", titel: "3 · Tax numbers", punkte: [
      { t: "EIN applied for with Form SS-4", d: "The company’s tax number; without a social security number, by fax or post." },
      { t: "EIN notice (CP 575) stored safely", d: "It is needed for every account application." },
      { t: "Checked whether an ITIN is needed", d: "A personal tax number, applied for with Form W-7 — only with a tax reason." },
    ] },
    { art: "haken", titel: "4 · Starting business", punkte: [
      { t: "Documents for the business account complete", d: "Certificate, operating agreement, EIN notice, passport, proof of address, description of the business." },
      { t: "Sales tax checked", d: "Due where stock is held or a state’s sales threshold is reached." },
      { t: "Bookkeeping from day one", d: "Every contribution, withdrawal and payment with a receipt: Form 5472 requires them." },
      { t: "Shareholding reported at home", d: "In Germany under section 138 of the Fiscal Code, together with the tax return." },
    ] },
    { art: "tabelle", titel: "5 · Dates in 2027", einleitung: "Calendar year as tax year. Your own date in Wyoming is the first day of the month in which you formed the company.",
      kopf: ["Date", "What", "Amount or consequence", "Done"], breiten: [21, 37, 32, 10], zeilen: [
        ["15 March", "Form 1065 — LLC with several owners", "can be extended with Form 7004", ""],
        ["15 April", "Form 5472 with Form 1120 — LLC with one foreign owner", "penalty of $25,000 per form and year", ""],
        ["1 May (Saturday)", `Florida: ${STAAT.florida.jahrName}`, `${usdEn(STAAT.florida.jahr)}; afterwards a further $400`, ""],
        ["1 June", "Delaware: LLC annual tax", `${usdEn(STAAT.delaware.jahr)}; if late $200 and 1.5% per month`, ""],
        ["Month of formation", "Wyoming: Annual Report", "at least $60", ""],
        ["15 October", "Form 5472 after an extension", "with Form 7004 filed by 15 April", ""],
      ] },
  ],
  quellen: q("delaware", "florida", "wyoming", "ss4", "w7", "i5472", "i7004"),
  mehr: { text: "Every step in detail, with sources", pfad: "/en/business/knowledge/form-a-us-llc" },
};

const F5472_DE: Checkliste = {
  id: "form-5472", sprache: "de", datei: "sammelliste-form-5472.pdf",
  titel: "Sammelliste für Form 5472", unterzeile: "Für die LLC mit einem ausländischen Inhaber",
  lead: "Wer diese Angaben über das Jahr sammelt, übergibt dem US-Steuerberater eine vollständige Akte. Eine Liste je Gesellschaft und Jahr.",
  stand: CHECKLISTEN_STAND.de,
  teile: [
    { art: "felder", titel: "1 · Die Gesellschaft (Teil I des Formulars)", felder: ["Name der LLC", "Anschrift in den USA", "EIN", "Bundesstaat und Tag der Gründung", "Tätigkeit in einem Satz", "Länder, in denen die LLC tätig ist", "Steuerjahr (von – bis)", "Summe der Vermögenswerte am Jahresende (US-$)"] },
    { art: "felder", titel: "2 · Der ausländische Inhaber (Teil II)", felder: ["Name und Anschrift", "Staatsangehörigkeit oder Land der Eintragung", "Land, in dem Steuern erklärt werden", "Steuernummer im Wohnsitzland", "US-Steuernummer (ITIN), falls vorhanden", "Anteil in Prozent"] },
    { art: "haken", spalten: 2, titel: "3 · Diese Belege gehören dazu", punkte: [
      { t: "Kontoauszüge aller zwölf Monate" }, { t: "Gründungsurkunde und EIN-Bescheid (CP 575)" }, { t: "Verträge und Rechnungen zwischen Ihnen und der LLC" }, { t: "Darlehensvertrag mit Zins und Rückzahlung" }, { t: "Umrechnungskurs, falls in Euro oder Franken gezahlt wurde" }, { t: "Kopie der Meldung vom Vorjahr" },
    ] },
    { art: "tabelle", leer: true, titel: "4 · Geschäfte mit dem Inhaber und nahestehenden Personen (Teile IV und V)", einleitung: "Jede Bewegung einzeln, auch die erste Einlage bei der Gründung. Summen in US-Dollar.",
      kopf: ["Datum", "Art der Bewegung", "Betrag (US-$)", "Beleg"], breiten: [17, 47, 20, 16], zeilen: [
        ["", "Gründungskosten, die Sie privat bezahlt haben", "", ""], ["", "Einlage auf das Geschäftskonto", "", ""], ["", "Entnahme oder Ausschüttung", "", ""], ["", "Darlehen an die LLC oder von der LLC", "", ""], ["", "Zahlung für Leistungen, Waren oder Rechte", "", ""], ["", "Zinsen", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""],
      ] },
    { art: "haken", titel: "5 · Einreichen", punkte: [
      { t: "Form 5472 und die ersten Angaben der Form 1120 vollständig", d: "Oben auf Form 1120 steht „Foreign-owned U.S. DE“." },
      { t: "Per Fax an die Nummer oder per Post an die Anschrift aus der Anleitung der IRS", d: "Fax +1 855-887-7737 · Internal Revenue Service, 1973 Rulon White Blvd, M/S 6112, Attn: PIN Unit, Ogden, UT 84201" },
      { t: "Bis 15. April — oder bis dahin Form 7004 eingereicht", d: "Dann läuft die Frist bis 15. Oktober." },
      { t: "Sendebericht oder Einschreiben-Beleg abgelegt", d: `Die Strafe bei einem Versäumnis beträgt ${IRS.strafe5472}.` },
    ] },
  ],
  quellen: q("i5472", "i7004", "i6038"),
  mehr: { text: "Wer melden muss und was meldepflichtig ist", pfad: "/business/wissen/form-5472" },
};

const F5472_EN: Checkliste = {
  id: "form-5472", sprache: "en", datei: "form-5472-information-list.pdf",
  titel: "Information list for Form 5472", unterzeile: "For the LLC with one foreign owner",
  lead: "Collect these details over the year and your US accountant receives a complete file. One list per company and year.",
  stand: CHECKLISTEN_STAND.en,
  teile: [
    { art: "felder", titel: "1 · The company (Part I of the form)", felder: ["Name of the LLC", "Address in the US", "EIN", "State and date of formation", "Business in one sentence", "Countries in which the LLC does business", "Tax year (from – to)", "Total assets at year end (US$)"] },
    { art: "felder", titel: "2 · The foreign owner (Part II)", felder: ["Name and address", "Citizenship or country of registration", "Country in which tax returns are filed", "Tax number in the country of residence", "US tax number (ITIN), if any", "Share in per cent"] },
    { art: "haken", spalten: 2, titel: "3 · Documents to include", punkte: [
      { t: "Account statements for all twelve months" }, { t: "Certificate of formation and EIN notice (CP 575)" }, { t: "Contracts and invoices between you and the LLC" }, { t: "Loan agreement with interest and repayment" }, { t: "Exchange rate, where payment was made in euros or francs" }, { t: "Copy of last year’s filing" },
    ] },
    { art: "tabelle", leer: true, titel: "4 · Transactions with the owner and related parties (Parts IV and V)", einleitung: "Every movement on its own line, including the first contribution on formation. Totals in US dollars.",
      kopf: ["Date", "Type of movement", "Amount (US$)", "Receipt"], breiten: [17, 47, 20, 16], zeilen: [
        ["", "Formation costs you paid privately", "", ""], ["", "Contribution to the business account", "", ""], ["", "Withdrawal or distribution", "", ""], ["", "Loan to the LLC or from the LLC", "", ""], ["", "Payment for services, goods or rights", "", ""], ["", "Interest", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""],
      ] },
    { art: "haken", titel: "5 · Filing", punkte: [
      { t: "Form 5472 and the opening details of Form 1120 complete", d: "“Foreign-owned U.S. DE” is written across the top of Form 1120." },
      { t: "By fax to the number, or by post to the address, in the IRS instructions", d: "Fax +1 855-887-7737 · Internal Revenue Service, 1973 Rulon White Blvd, M/S 6112, Attn: PIN Unit, Ogden, UT 84201" },
      { t: "By 15 April — or Form 7004 filed by then", d: "The deadline then moves to 15 October." },
      { t: "Fax report or proof of posting on file", d: "The penalty for a missed filing is $25,000 per form and year." },
    ] },
  ],
  quellen: q("i5472", "i7004", "i6038"),
  mehr: { text: "Who must file and what is reportable", pfad: "/en/business/knowledge/form-5472" },
};

export const CHECKLISTEN: readonly Checkliste[] = [GRUENDUNG_DE, GRUENDUNG_EN, F5472_DE, F5472_EN];
export const checklistePfad = (c: Pick<Checkliste, "datei">): string => `/downloads/${c.datei}`;
export const checkliste = (id: Checkliste["id"], sprache: ListenSprache): Checkliste => CHECKLISTEN.find((c) => c.id === id && c.sprache === sprache)!;
/** Der Rollen-Satz im Fuß jeder Seite. */
export const checklistenFuss = (sp: ListenSprache): string => satz("S8", sp);
