// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — TOOLS AT A GLANCE AND THE 2027 DATA PAGE (25.11.2026, E-530 Korb A2, Punkt A8)
//
// Die englischen Schwestern von ../e530-a2-werkzeuge.ts — britisches Englisch, gleich gebaut: dieselben Bausteine in derselben
// Reihenfolge, dieselben ids, gleich viele Absätze, Punkte, Zeilen, Fragen, Blick-Zeilen und Kennziffern, dieselben Quellen
// in derselben Reihenfolge. Name und Kurzsatz jedes Werkzeugs kommen aus dem Baustein der englischen Ratgeberseite
// (wissen-e530.ts), die Zeilen der Datenseite aus ../werkzeuge/gebuehren-fristen.ts. Titel und Beschreibung: Anhang 5.1.11
// (Beschreibung der Datenseite mit dem Ersatz für „free to cite“: „citable with the source“, Regel 37).
// Wortwand EN: kein „free“, „up to“, „recommend“, „advice“, „simple“, „order“, keine Ziffer vor days/months.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalSeite, VerzeichnisEintrag } from "../typen";
import { CHECKLISTE_5472_EN, CHECKLISTE_GRUENDUNG_EN } from "./e629/ausbau";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { satz } from "../../fiaon-global-saetze";
import { globalEnPfad } from "../../fiaon-global-pfade";
import { WISSEN_E530_EN } from "./wissen-e530";
import { E530_A2_WERKZEUGE, WERKZEUG_AMTLICHE_QUELLEN, WERKZEUG_HAUPTQUELLEN, WERKZEUG_SEITEN_DE, WERKZEUGE_STAND, WERKZEUGE_ZAHL, GF_CSV_QUELLE } from "../e530-a2-werkzeuge";
import { werkzeugZitat, zitatDatum, WERKZEUG_ANKER, WERKZEUG_BASIS, WERKZEUGE_UEBERSICHT, datumText, prozentText, usdText } from "../werkzeuge";
import { GF_CSV_URL, GF_JAHR, GF_KENNZAHLEN, GF_PFAD, GF_STAATEN, GF_TITEL, gfFuss, gfQuellen, gfStand, gfTabelle, gfZahlwort, type GfStaat } from "../werkzeuge/gebuehren-fristen";

const S = "2026-12-23";
type WerkzeugBlock = Extract<GlobalBlock, { typ: "werkzeug" }>;

// ── The tools from the English guide pages, in the order of the German overview ──────────
const EN_NACH_PFAD = new Map(WISSEN_E530_EN.map((s) => [s.pfad, s]));
/** Each English guide page with a tool, matched to its German sister (same order as the German overview). */
const WERKZEUG_SEITEN_EN: { seite: GlobalSeite; block: WerkzeugBlock }[] = WERKZEUG_SEITEN_DE.flatMap(({ seite }) => {
  const en = EN_NACH_PFAD.get(globalEnPfad(seite.pfad));
  const block = en?.bloecke.find((b): b is WerkzeugBlock => b.typ === "werkzeug");
  return en && block ? [{ seite: en, block }] : [];
});
const EINTRAEGE: VerzeichnisEintrag[] = WERKZEUG_SEITEN_EN.map(({ seite, block }) => ({ pfad: seite.pfad, titel: block.name, text: block.beschreibung }));
/** Weiterlesen: die englischen Schwestern der deutschen Ziele (der Prüfstand verlangt genau diese Liste). */
const weiterVon = (dePfad: string): string[] => (E530_A2_WERKZEUGE.find((s) => s.pfad === dePfad)?.weiter ?? []).map(globalEnPfad);
const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const BEISPIEL = WERKZEUG_SEITEN_EN.find(({ block }) => block.rechner === "delaware-franchise-tax") ?? WERKZEUG_SEITEN_EN[0];
const BEISPIEL_ZITAT = BEISPIEL ? werkzeugZitat(BEISPIEL.block, "en")?.zitat ?? "" : "";

// Nicht einzeln exportiert: pruef-global-en liest jede exportierte Seite — sie stehen genau einmal in E530_A2_WERKZEUGE_EN.
const WERKZEUGE_SEITE_EN: GlobalSeite = {
  pfad: WERKZEUGE_UEBERSICHT.en,
  sprache: "en",
  schwester: WERKZEUGE_UEBERSICHT.de,
  art: "wissen",
  seo: {
    titel: "Tools for your US company — FIAON Global",
    beschreibung: `${gross(WERKZEUGE_ZAHL.en)} calculators and checkers for your US company: deadlines, BOI report, tax ID, sales tax, annual costs and E-2 – with official sources and dates.`,
  },
  stand: WERKZEUGE_STAND,
  erschienen: S,
  kennung: "FG · 67",
  auge: "Tools · Calculators and checkers",
  h1: "Tools for your US company.",
  h1b: "With sources and dates.",
  lead: "Every tool calculates with official figures and states its source and the date it was checked. You see your result directly on the page, without signing in.",
  ziffern: [
    { wert: String(EINTRAEGE.length), label: "calculators and checkers, each on its own guide page" },
    { wert: String(WERKZEUG_AMTLICHE_QUELLEN), label: "official sources, every figure with the date it was checked" },
    { wert: zitatDatum(WERKZEUGE_STAND, "en"), label: "Figures as of" },
  ],
  blick: [
    ["What it is", "Calculators and checkers for deadlines and taxes"],
    ["Basis", "Official figures, each with a date"],
    ["Your details", "Not sent anywhere"],
    ["Citing", "Below every tool: name, address, date and publisher"],
    ["Sources", "IRS, FinCEN, the states and the US State Department"],
  ],
  kurz: `FIAON Global provides ${WERKZEUGE_ZAHL.en} tools for business owners with a US company: a deadline planner, a calculator for the franchise tax in Delaware, checkers for the BOI report and the US tax ID number, a form finder for W-8BEN-E or W-9, a nexus checker for sales tax, a checker for ESTA and visas, and calculators for the capital requirement of a US market entry, the annual costs of an LLC and the E-2 investment amount. Each one calculates with official figures, states its source and date and can be cited at a fixed address. The calculation runs in your browser; your details do not leave it.`,
  bloecke: [
    { typ: "verzeichnis", id: "werkzeuge", h2: "All tools at a glance", lead: "Each tool sits on its own guide page, with an explanation, a fixed example and sources.", eintraege: EINTRAEGE },
    {
      typ: "text", id: "so-rechnen", h2: "How the tools calculate",
      absaetze: [
        "Every third-party figure, meaning every fee, tax, threshold and deadline, is stored once in the tool, with its source and the date it was checked. The source is official wherever an official figure exists. The calculation and the text of the page read the same figure; if a state changes a fee, both change together.",
        "On loading, every tool shows a fixed example. The same result appears as a table in the text of the page, including for search engines and AI assistants that do not run JavaScript.",
        "The calculation runs in your browser; your details are not sent anywhere. Where a tool lists dates, you can download them as a calendar file, as all-day entries with a reminder one week before.",
      ],
    },
    {
      typ: "text", id: "zitieren", h2: "Citing and linking to the tools",
      absaetze: [
        `Below every tool there is a box headed “Cite this tool”: publisher FIAON Global, the name of the tool, the date and a fixed address with the anchor #${WERKZEUG_ANKER.en}. Editors and authors can refer to the tool itself, not just to the page.`,
        `An example: ${BEISPIEL_ZITAT}.`,
        "The box also names the basis, meaning the official sources the tool relies on; the full list is on the tool’s page.",
      ],
    },
    {
      typ: "karten", id: "daten", h2: "Data to download",
      lead: "For editors and your own analysis: the fees and deadlines for 2027 as a table, with a source for every line.",
      karten: [{ tag: "Data", titel: "US state fees and deadlines 2027", text: "Delaware, Florida and Wyoming, plus the IRS deadlines: every line with its official source and date, also as a CSV file.", pfad: GF_PFAD.en }],
    },
    CHECKLISTE_GRUENDUNG_EN,
    CHECKLISTE_5472_EN,
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The tools calculate with official figures, based on your details. In an individual case, the notice issued by the competent authority is what counts.",
        "Every figure carries the date it was checked. States and authorities may change fees and deadlines; their current information prevails.",
        satz("S10", "en"),
        satz("S8", "en"),
      ],
    },
  ],
  fragen: [
    { f: "Where do the figures in the tools come from?", a: "From official sources: the IRS, FinCEN, the statutes and fee schedules of the states and other authorities. Every figure is stored in the tool with its source and the date it was checked; the list of sources is on the tool’s page. Where there is no official amount, for example for a registered agent, the tool shows fees published by providers, with a date." },
    { f: "Are my details sent or stored?", a: "No. The calculation runs in your browser, and your details do not leave it. If you wish, you can download dates as a calendar file to your device." },
    { f: "May I cite a tool or a result?", a: "Yes, with the source. Below every tool there is a box headed “Cite this tool” with the publisher, name, date and a fixed address; the “Copy citation” button copies the line to your clipboard. For state fees and deadlines there is a separate data page with a CSV file." },
    { f: "Does a tool replace a review by a tax adviser?", a: "No. Based on your details, the tools show what the official rules provide. You go into the conversation prepared; please discuss the tax questions of your case with your tax adviser." },
  ],
  paket: "global_struktur",
  weiter: weiterVon(WERKZEUGE_UEBERSICHT.de),
  quellen: WERKZEUG_HAUPTQUELLEN,
};

// ── The data page ──────────────────────────────────────────────────────────
const K = GF_KENNZAHLEN;
const u = (n: number) => usdText(n, "en");
const d = (iso: string) => datumText(iso, "en");
const STAND = gfStand() || S;
const TITEL_DATEN = GF_TITEL.en;
const TABELLE: Record<GfStaat, { h2: string; lead: string }> = {
  delaware: { h2: "Delaware: fees and deadlines 2027", lead: "The LLC annual tax, the corporation’s annual report and franchise tax, estimated payments and late payment." },
  florida: { h2: "Florida: fees and deadlines 2027", lead: "Formation, the annual report for LLCs and corporations, the late fee, dissolution and the F-1120 return." },
  wyoming: { h2: "Wyoming: fees and deadlines 2027", lead: "Formation, the annual report with licence tax, and dissolution." },
  bund: { h2: "Federal: IRS and FinCEN deadlines 2027", lead: "For US companies with a foreign owner, whatever the state." },
};

const GEBUEHREN_SEITE_EN: GlobalSeite = {
  pfad: GF_PFAD.en,
  sprache: "en",
  schwester: GF_PFAD.de,
  art: "wissen",
  seo: {
    titel: `${TITEL_DATEN} — FIAON Global`,
    beschreibung: "Fees, annual taxes and deadlines for US companies in Delaware, Florida and Wyoming – each line with its official source and date, citable with the source.",
  },
  stand: STAND,
  erschienen: S,
  kennung: "FG · 68",
  auge: "Data · Fees and deadlines",
  h1: "US state fees and deadlines 2027.",
  h1b: "By state, with sources.",
  lead: "What a US company in Delaware, Florida or Wyoming pays the state in 2027 and when, plus the IRS deadlines. Every line names its official source; the table is also available as a CSV file.",
  ziffern: [
    { wert: u(K.deLlcNeu), label: `Annual tax for an LLC in Delaware, due on ${d(K.deLlcDatum)}` },
    { wert: u(K.flLlc), label: `Annual report for an LLC in Florida, ${d(K.flBeginn)} to ${d(K.flEnde)}` },
    { wert: u(K.wyMindest), label: "Licence tax in Wyoming, minimum per year" },
  ],
  blick: [
    ["States", "Delaware, Florida, Wyoming"],
    ["Also", "IRS and FinCEN deadlines for 2027"],
    ["Source", "The official body for every line"],
    ["As of", d(STAND)],
    ["File", "CSV with the address of every source"],
  ],
  kurz: `Delaware charges every LLC an annual tax of ${u(K.deLlcNeu)} for tax year ${GF_JAHR - 1}, due on ${d(K.deLlcDatum)}; a corporation files the annual report for ${u(K.deBericht)} and the franchise tax by ${d(K.deCorpDatum)}. Florida expects the annual report between ${d(K.flBeginn)} and ${d(K.flEnde)}: ${u(K.flLlc)} for an LLC and ${u(K.flCorp)} for a corporation. In Wyoming, the annual report is due on the first day of the month of formation, with a licence tax of at least ${u(K.wyMindest)}. The IRS expects Form 5472 with Form 1120 by ${d(K.irs5472Datum)}.`,
  bloecke: [
    ...GF_STAATEN.map((staat): GlobalBlock => ({ typ: "tabelle", id: staat, h2: TABELLE[staat].h2, lead: TABELLE[staat].lead, ...gfTabelle(staat, "en"), fuss: gfFuss(staat, "en") })),
    CHECKLISTE_GRUENDUNG_EN,
    {
      typ: "text", id: "zitieren", h2: "Citing and downloading this data",
      absaetze: [
        `To cite the table: FIAON Global, “${TITEL_DATEN}”, as of ${zitatDatum(STAND, "en")}, ${WERKZEUG_BASIS}${GF_PFAD.en}.`,
        `The CSV file contains every line with the item, amount and due date in German and English, the state, legal form and kind as English codes, the amount in US dollars, the due date in the format YYYY-MM-DD, the address of the official source and the date it was checked (UTF-8, comma-separated): ${GF_CSV_URL}. The link is also listed under Sources.`,
        "About the columns: if only amount_min_usd is filled in, the amount has no upper limit. Deadlines (kind = deadline) have no amount of their own; any penalty is given in the text. due_date is the date set by statute or form; where an IRS deadline falls on a weekend, the text says that the next working day applies.",
      ],
    },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The table shows the amounts and deadlines of the states and the IRS, each row with its official source. Fees and taxes are set by the states and US tax law; the IRS sets the forms and deadlines.",
        "Which lines apply to you depends on the legal form, the date of formation and the owners. The deadline planner calculates your own dates, and the annual cost calculator your costs for three years.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        `${d(K.flEnde)}, the last day for the annual report in Florida, is a Saturday. File the report by Friday, 30 April 2027.`,
        satz("S8", "en"),
      ],
    },
  ],
  fragen: [
    { f: "How much is the annual tax for a Delaware LLC in 2027?", a: `For tax year ${GF_JAHR - 1}, every LLC in Delaware pays ${u(K.deLlcNeu)}, due on ${d(K.deLlcDatum)}. For tax year ${K.deLlcNeuAb - 1}, it was ${u(K.deLlcAlt)}. Delaware does not require an annual report from an LLC.` },
    { f: "When is the Florida annual report due in 2027?", a: `Between ${d(K.flBeginn)} and ${d(K.flEnde)}, first in the year after formation. An LLC pays ${u(K.flLlc)} and a corporation ${u(K.flCorp)}; after ${d(K.flEnde)}, a late fee of ${u(K.flZuschlag)} is added.` },
    { f: `When is the Wyoming annual report due in ${GF_JAHR}?`, a: `Every year on the first day of the month in which the company was formed, first in the year after formation. The licence tax is ${u(K.wyMindest)} or ${prozentText(K.wyProzent, "en")} of the assets located in Wyoming, whichever is higher; if the report is more than ${gfZahlwort(K.wyAufloesungTage, "en")} days late, the state may dissolve the company.` },
    { f: `May I use the table “${TITEL_DATEN}”?`, a: `Yes, with the source: FIAON Global, “${TITEL_DATEN}”, as of ${zitatDatum(STAND, "en")}, with a link to ${WERKZEUG_BASIS}${GF_PFAD.en}. The CSV file contains the same lines with the address of every official source.` },
  ],
  paket: "global_struktur",
  weiter: weiterVon(GF_PFAD.de),
  quellen: [GF_CSV_QUELLE.en, ...gfQuellen()],
};

/** Die zwei englischen Seiten der Runde E-530 Korb A2 (A8). */
export const E530_A2_WERKZEUGE_EN: GlobalSeite[] = [WERKZEUGE_SEITE_EN, GEBUEHREN_SEITE_EN];
