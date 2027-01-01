// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — ALLE 51 US-STAATEN AUF EINER SEITE (23.12.2026, E-629) — /business/bundesstaaten ↔ /en/business/us-states
// Karte mit Filter und sortierbarer Tabelle (Baustein „staaten“), Ranglisten, Gruppen nach Steuern, Weg zur Wahl.
// Jede Liste und jeder Rang wird aus liste-daten.ts gerechnet: Ändert sich eine Gebühr, ändern sich alle Stellen mit.
// ═══════════════════════════════════════════════════════════════════════════
import { CHECKLISTE_GRUENDUNG } from "../e629/ausbau";
import { CHECKLISTE_GRUENDUNG_EN } from "../en/e629/ausbau";
import { satz } from "../../fiaon-global-saetze";
import type { GlobalSeite } from "../typen";
import {
  STAATEN_GEPRUEFT, STAATEN_KURZ, STAATEN_NACH_CODE, STAATEN_NACH_KOSTEN, STAATEN_UEBERSICHT, fuenfJahre, jahresSchnitt, laufendText, staatKurzname, usd,
} from "./liste";
import type { StaatKurz, StaatSprache } from "./typen";

const namen = (l: readonly StaatKurz[], sp: StaatSprache) => l.map((s) => staatKurzname(s, sp)).sort((a, b) => a.localeCompare(b, sp === "en" ? "en" : "de"));
const reihe = (l: string[], sp: StaatSprache) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} ${sp === "en" ? "and" : "und"} ${l[l.length - 1]}`);

export function staatenUebersicht(sp: StaatSprache): GlobalSeite {
  const en = sp === "en";
  const p = (de: string, enPfad: string) => (en ? enPfad : de);
  const K = (c: string) => STAATEN_NACH_CODE.get(c)!;
  const gratis = STAATEN_KURZ.filter((s) => s.laufend === 0);
  const ohneEst = STAATEN_KURZ.filter((s) => !s.est), ohneUst = STAATEN_KURZ.filter((s) => !s.ust), ohneKst = STAATEN_KURZ.filter((s) => !s.kst);
  const zeitung = STAATEN_KURZ.filter((s) => s.veroeffentlichung), verdeckt = STAATEN_KURZ.filter((s) => s.inhaber === "nein");
  const billig = STAATEN_NACH_KOSTEN.slice(0, 12);
  const teuer = [...STAATEN_NACH_KOSTEN].reverse().slice(0, 8);
  const guenstigsteGruendung = Math.min(...STAATEN_KURZ.map((s) => s.gruendung)), teuersteGruendung = Math.max(...STAATEN_KURZ.map((s) => s.gruendung));
  const minGr = STAATEN_KURZ.filter((s) => s.gruendung === guenstigsteGruendung), maxGr = STAATEN_KURZ.filter((s) => s.gruendung === teuersteGruendung);
  const teuerster = teuer[0];
  const zeile = (s: StaatKurz) => [staatKurzname(s, sp), usd(s.gruendung, sp), laufendText(s, sp), usd(fuenfJahre(s), sp)];
  const kopf = en ? ["State", "Formation", "To the state each year", "Formation plus five years"] : ["Bundesstaat", "Gründung", "Laufend an den Staat", "Gründung und fünf Jahre"];
  const fuss = [en ? `State fees for an LLC, as at ${STAATEN_GEPRUEFT.en}, without registered agent and tax returns. Sources on each state page.` : `Gebühren der Staaten für eine LLC, Stand ${STAATEN_GEPRUEFT.de}, ohne Registered Agent und Steuererklärungen. Quellen auf jeder Staatsseite.`];
  return {
    pfad: STAATEN_UEBERSICHT[sp],
    ...(en ? { sprache: "en" as const, schwester: STAATEN_UEBERSICHT.de } : {}),
    art: "staat",
    seo: en
      ? { titel: "US states compared for your LLC: all 50 and D.C. — FIAON", beschreibung: "LLC costs, annual fees, taxes, pros and cons for all fifty US states and Washington, D.C. — with map, filter, sources and date, December 2026." }
      : { titel: "Bundesstaaten der USA im LLC-Vergleich — FIAON Global", beschreibung: "Alle 50 US-Bundesstaaten und Washington, D.C. für Ihre LLC im Vergleich: Gründung, Jahresgebühr, Steuern, Vorteile und Nachteile — mit Karte und Quellen." },
    stand: STAATEN_GEPRUEFT.iso, erschienen: "2026-12-23",
    kennung: "FG · 70",
    auge: en ? "Knowledge · All states" : "Wissen · Alle Bundesstaaten",
    h1: en ? "All US states for your LLC." : "Alle US-Bundesstaaten für Ihre LLC.",
    h1b: en ? "Costs, pros and cons compared." : "Kosten, Vorteile und Nachteile im Vergleich.",
    lead: en
      ? `Fifty states and Washington, D.C.: what formation costs, what falls due each year, which taxes the state levies and what speaks for and against it. The source of every fee is on the page of the state, as at ${STAATEN_GEPRUEFT.en}. Choose a state on the map or sort the table.`
      : `Fünfzig Bundesstaaten und Washington, D.C.: was die Gründung kostet, was jedes Jahr fällig wird, welche Steuern der Staat erhebt und was für und gegen ihn spricht. Die Quelle jeder Gebühr steht auf der Seite des Staats, Stand ${STAATEN_GEPRUEFT.de}. Wählen Sie einen Staat auf der Karte oder sortieren Sie die Tabelle.`,
    ziffern: [
      { wert: `${usd(guenstigsteGruendung, sp)} – ${usd(teuersteGruendung, sp)}`, label: en ? "formation fee, lowest and highest" : "Gründungsgebühr, niedrigste und höchste" },
      { wert: String(gratis.length), label: en ? "states without a recurring fee" : "Staaten ohne wiederkehrende Gebühr" },
      { wert: String(ohneEst.length), label: en ? "states without a personal income tax" : "Staaten ohne eigene Einkommensteuer" },
    ],
    blick: [
      [en ? "Lowest formation fee" : "Niedrigste Gründungsgebühr", `${usd(guenstigsteGruendung, sp)}: ${reihe(namen(minGr, sp), sp)}`],
      [en ? "Highest formation fee" : "Höchste Gründungsgebühr", `${usd(teuersteGruendung, sp)}: ${reihe(namen(maxGr, sp), sp)}`],
      [en ? "Highest running costs" : "Höchster Unterhalt", `${staatKurzname(teuerster, sp)}: ${laufendText(teuerster, sp)}`],
      [en ? "No statewide sales tax" : "Ohne Sales Tax des Staats", reihe(namen(ohneUst, sp), sp)],
      [en ? "Our standard" : "Unser Standard", en ? "Delaware, Florida or Wyoming" : "Delaware, Florida oder Wyoming"],
      [en ? "As at" : "Stand", STAATEN_GEPRUEFT[sp]],
    ],
    kurz: en
      ? `An LLC does not have to be formed where you live, and owners from abroad are accepted in the US. Formation costs between ${usd(guenstigsteGruendung, sp)} and ${usd(teuersteGruendung, sp)}, and ${gratis.length} states charge no recurring fee. What matters is where the business takes place: with an office, warehouse or staff, registration in that state is generally required. Without a tie to one state, Delaware, Florida and Wyoming are the usual choices.`
      : `Eine LLC müssen Sie nicht dort gründen, wo Sie wohnen; auch Inhaber aus dem Ausland sind in den USA zugelassen. Die Gründung kostet zwischen ${usd(guenstigsteGruendung, sp)} und ${usd(teuersteGruendung, sp)}, und ${gratis.length} Staaten verlangen keine wiederkehrende Gebühr. Wichtig ist, wo das Geschäft stattfindet: Mit Büro, Lager oder Mitarbeitern ist die Registrierung in diesem Staat in der Regel Pflicht. Ohne Bindung an einen Staat sind Delaware, Florida und Wyoming die üblichen Wege.`,
    bloecke: [
      {
        typ: "staaten", id: "karte", h2: en ? "Find your state" : "Finden Sie Ihren Bundesstaat",
        lead: en ? "Each tile is a state. Filter by what matters to you, then open the state page with its pros and cons." : "Jede Kachel ist ein Bundesstaat. Filtern Sie nach dem, was Ihnen wichtig ist, und öffnen Sie die Staatsseite mit Vor- und Nachteilen.",
      },
      {
        typ: "tabelle", id: "guenstig", kompakt: true, h2: en ? "The twelve states with the lowest running costs" : "Die zwölf Staaten mit dem niedrigsten Unterhalt",
        lead: en ? "Sorted by the average annual fee, then by the formation fee." : "Geordnet nach der Gebühr im Jahresschnitt, danach nach der Gründungsgebühr.",
        kopf, zeilen: billig.map(zeile), fuss,
      },
      {
        typ: "tabelle", id: "teuer", kompakt: true, h2: en ? "The eight states with the highest running costs" : "Die acht Staaten mit dem höchsten Unterhalt",
        lead: en ? "Here the state charges the most year after year — including a minimum tax where one applies to every LLC." : "Hier verlangt der Staat jedes Jahr am meisten — samt Mindeststeuer, wo sie für jede LLC gilt.",
        kopf, zeilen: teuer.map(zeile), fuss,
      },
      {
        typ: "karten", id: "gruppen", h2: en ? "States by tax and register" : "Staaten nach Steuer und Register", spalten: 2,
        karten: [
          { tag: String(ohneEst.length), titel: en ? "No personal income tax" : "Keine Einkommensteuer des Staats", text: `${reihe(namen(ohneEst, sp), sp)}. ${en ? "This matters for people who live or work there; your tax liability in your country of residence remains." : "Das zählt für Menschen, die dort leben oder arbeiten; Ihre Steuerpflicht im Wohnsitzland bleibt bestehen."}` },
          { tag: String(ohneKst.length), titel: en ? "No corporate income tax" : "Keine Körperschaftsteuer des Staats", text: `${reihe(namen(ohneKst, sp), sp)}. ${en ? "Some of them levy a tax on revenue instead — the state pages say which." : "Einige davon erheben stattdessen eine Steuer auf den Umsatz — welche, steht auf der Staatsseite."}` },
          { tag: String(ohneUst.length), titel: en ? "No statewide sales tax" : "Keine Sales Tax des Staats", text: `${reihe(namen(ohneUst, sp), sp)}. ${en ? "Online retailers owe sales tax where their customers are — not where the company was formed." : "Onlinehändler schulden Sales Tax dort, wo ihre Kunden sitzen — nicht dort, wo die Gesellschaft gegründet wurde."}` },
          { tag: String(verdeckt.length), titel: en ? "Owners not in the public register" : "Inhaber nicht im öffentlichen Register", text: `${reihe(namen(verdeckt, sp), sp)}. ${en ? "Authorities, banks and courts can still obtain the details." : "Behörden, Banken und Gerichte können die Angaben trotzdem einholen."}` },
        ],
      },
      ...(zeitung.length ? [{
        typ: "text" as const, id: "zeitung", h2: en ? "Where a newspaper notice is required" : "Wo die Gründung in die Zeitung muss",
        absaetze: [en
          ? `In ${reihe(namen(zeitung, sp), sp)}, a newly formed LLC generally has to publish a notice in newspapers. That adds cost and time; the details are on the state pages.`
          : `In ${reihe(namen(zeitung, sp), sp)} muss eine neue LLC ihre Gründung in der Regel in Zeitungen bekannt machen. Das kostet zusätzlich Geld und Zeit; die Einzelheiten stehen auf den Staatsseiten.`],
      }] : []),
      {
        typ: "etappen", id: "wahl", h2: en ? "Four questions that lead to the right state" : "Vier Fragen, die zum passenden Staat führen",
        etappen: en
          ? [
              { titel: "Where does the business take place?", text: "An office, warehouse, staff or projects in one state generally mean registration there. Then that state is usually the natural choice." },
              { titel: "Who has to know the state?", text: "Investors and banks are familiar with Delaware. If you plan to take on partners, that is a point in its favour." },
              { titel: "What may upkeep cost?", text: `The average annual fee ranges from ${usd(0, sp)} to ${usd(jahresSchnitt(teuerster), sp)}. Over five years the difference adds up.` },
              { titel: "Which deadlines suit you?", text: "Every state has its own deadline and its own late fee. A calendar with every date helps you avoid dissolution by the state." },
            ]
          : [
              { titel: "Wo findet das Geschäft statt?", text: "Büro, Lager, Mitarbeiter oder Projekte in einem Staat bedeuten in der Regel Registrierung dort. Dann ist dieser Staat meist die naheliegende Wahl." },
              { titel: "Wer soll den Staat kennen?", text: "Investoren und Banken ist Delaware vertraut. Wer Partner aufnehmen will, hat damit ein Argument mehr." },
              { titel: "Was darf der Unterhalt kosten?", text: `Die Gebühr im Jahresschnitt reicht von ${usd(0, sp)} bis ${usd(jahresSchnitt(teuerster), sp)}. Über fünf Jahre wird daraus ein spürbarer Unterschied.` },
              { titel: "Welche Fristen passen zu Ihnen?", text: "Jeder Staat hat seine eigene Frist und seine eigene Verspätungsgebühr. Ein Kalender mit allen Terminen beugt der Auflösung durch den Staat vor." },
            ],
      },
      en ? CHECKLISTE_GRUENDUNG_EN : CHECKLISTE_GRUENDUNG,
      {
        typ: "einbetten", id: "verwenden", h2: en ? "Use the map and the data" : "Karte und Daten verwenden",
        lead: en ? "For newsrooms, universities and blogs: the picture with its source line, and the table behind it." : "Für Redaktionen, Hochschulen und Blogs: das Bild mit Quellenzeile und die Tabelle dahinter.",
      },
      {
        typ: "hinweis", id: "wissen", h2: en ? "What you need to know" : "Was Sie wissen müssen",
        punkte: en
          ? ["The state of formation does not change your tax liability at home; what counts there is the place of management.", "Federal filings such as Form 5472 apply in every state.", "Forming a company in a low-fee state and working in another generally means paying both.", satz("S3", "en")]
          : ["Der Gründungsstaat ändert nichts an Ihrer Steuerpflicht zu Hause; dort zählt der Ort der Geschäftsleitung.", "Meldungen an den Bund wie Form 5472 gelten in jedem Staat.", "Wer in einem Staat mit niedriger Gebühr gründet und in einem anderen tätig ist, zahlt in der Regel beide.", satz("S3", "de")],
      },
      {
        typ: "paket", id: "mandat", h2: en ? "One engagement" : "Ein Mandat",
        lead: en ? "We form your LLC in Delaware, Florida or Wyoming; if your business takes place in another state, we agree the route with you in a call." : "Wir gründen Ihre LLC in Delaware, Florida oder Wyoming; findet Ihr Geschäft in einem anderen Staat statt, stimmen wir den Weg im Gespräch mit Ihnen ab.",
        paket: "global_struktur",
      },
      {
        typ: "verzeichnis", id: "weiter", h2: en ? "The three states we work with most" : "Die drei Staaten, mit denen wir am häufigsten arbeiten",
        eintraege: ["DE", "FL", "WY"].map((c) => ({ pfad: `${en ? "/en" : ""}/business/${K(c).slug}`, tag: `${usd(K(c).gruendung, sp)} · ${laufendText(K(c), sp)}` })),
      },
    ],
    fragen: en
      ? [
          { f: "Which US state is cheapest for an LLC?", a: `Measured by state fees over five years, ${staatKurzname(billig[0], sp)} comes first: ${usd(billig[0].gruendung, sp)} to form and ${laufendText(billig[0], sp)}. If you work in another state, its registration and fees are added.` },
          { f: "Which US states have no income tax?", a: `${reihe(namen(ohneEst, sp), sp)} levy no personal income tax on wages. In Washington, a rate of 9.9% on income above $1 million applies from 2028. For an owner who lives abroad this rarely changes anything, because tax liability in the country of residence remains.` },
          { f: "Which US states have no sales tax?", a: `${reihe(namen(ohneUst, sp), sp)} levy no statewide sales tax. In Alaska, local authorities may charge their own, as may some resort areas in Montana.` },
          { f: "Do I have to form the LLC where my customers are?", a: "No. An online business with no office, warehouse or staff in a state can usually sell there without forming a company there. Sales tax is a separate matter: it follows the customer." },
          { f: "Can I form an LLC in any state without living there?", a: "Yes. Residence in the state is not a requirement. Almost every state does ask for a registered agent with a physical address there." },
        ]
      : [
          { f: "Welcher US-Bundesstaat ist der günstigste für eine LLC?", a: `Nach den Gebühren über fünf Jahre steht ${staatKurzname(billig[0], sp)} vorn: ${usd(billig[0].gruendung, sp)} zur Gründung und ${laufendText(billig[0], sp)}. Wer in einem anderen Staat tätig ist, zahlt dort Registrierung und Gebühren zusätzlich.` },
          { f: "In welchen US-Bundesstaaten gibt es keine Einkommensteuer?", a: `${reihe(namen(ohneEst, sp), sp)} erheben keine eigene Einkommensteuer auf Löhne. In Washington gilt ab 2028 ein Satz von 9,9 % auf Einkommen über 1 Mio. $. Für Inhaber mit Wohnsitz außerhalb der USA ändert das selten etwas, denn die Steuerpflicht im Wohnsitzland bleibt bestehen.` },
          { f: "In welchen US-Bundesstaaten gibt es keine Sales Tax?", a: `${reihe(namen(ohneUst, sp), sp)} erheben als Staat keine Sales Tax. In Alaska können Gemeinden eine eigene verlangen, in Montana einzelne Urlaubsorte.` },
          { f: "Muss ich die LLC dort gründen, wo meine Kunden sitzen?", a: "Nein. Ein Onlinegeschäft ohne Büro, Lager oder Mitarbeiter in einem Staat kann dort in der Regel verkaufen, ohne eine Gesellschaft vor Ort zu gründen. Die Sales Tax ist ein eigenes Thema: Sie richtet sich nach dem Kunden." },
          { f: "Kann ich ohne Wohnsitz in jedem Bundesstaat eine LLC gründen?", a: "Ja. Ein Wohnsitz im Bundesstaat ist keine Voraussetzung. Fast jeder Staat verlangt aber einen Registered Agent mit Anschrift vor Ort." },
        ],
    paket: "global_struktur",
    weiter: [p("/business/us-firmengruendung", "/en/business/us-company-formation"), p("/business/wissen/bundesstaat-waehlen", "/en/business/knowledge/choosing-a-state"), p("/business/wissen/llc-gruenden", "/en/business/knowledge/form-a-us-llc"), p("/business/kosten", "/en/business/costs"), p("/business/wissen/us-bundesstaaten-2027", "/en/business/knowledge/us-state-changes-2027"), p("/business/leistungen", "/en/business/services"), p("/business/wissen/handelsregister-usa", "/en/business/knowledge/us-company-registers")],
    quellen: [
      { titel: en ? "US Small Business Administration — choose your business structure and register" : "US Small Business Administration — Unternehmen anmelden", url: "https://www.sba.gov/business-guide/launch-your-business/register-your-business" },
      { titel: en ? "Tax Foundation — state corporate income tax rates" : "Tax Foundation — Körperschaftsteuersätze der Staaten", url: "https://taxfoundation.org/data/all/state/state-corporate-income-tax-rates-brackets/" },
      { titel: en ? "Tax Foundation — state individual income tax rates" : "Tax Foundation — Einkommensteuersätze der Staaten", url: "https://taxfoundation.org/data/all/state/state-income-tax-rates/" },
      { titel: en ? "Tax Foundation — state and local sales tax rates" : "Tax Foundation — Sales-Tax-Sätze der Staaten", url: "https://taxfoundation.org/data/all/state/sales-tax-rates/" },
    ],
    prio: 0.8,
  };
}
