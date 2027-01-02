// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: LIEST GOOGLE DIESELBE STARTSEITE WIE DER BESUCHER? (E-698 / E-700, 02.01.2027)
//
//   npx tsx scripts/pruef-startseite-vorab.ts
//
// Der Server schickt den Text der feinen Startseite fertig im HTML (server/lib/fiaon-startseite-vorab.ts). Geprüft wird in beiden Sprachen:
//   1  Titel (höchstens 60 Zeichen) und Beschreibung (höchstens 155) sagen zuerst, was FIAON ist, und überall gleich
//   2  genau eine h1, sie beginnt mit der „internationalen Unternehmensberatung“ und endet mit den zwei Zeilen des ersten Bilds
//   3  dieselben Abschnitte in derselben Reihenfolge wie client/src/pages/site/business.tsx
//   4  die Hauptseiten sind mit klaren Worten verlinkt, jedes Ziel gibt es, und es bleibt in seiner Sprache
//   5  die Presse-Zeile genau einmal, jeder Betrag mit der Zeile zum Erfolgshonorar, kein langer Strich, kein gesperrtes Wort
//   6  der Schalter: aus = die bisherige Seite, an = die feine; canonical ist immer „/“ oder „/en“, auch mit ?ansicht=
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { startseiteVorab, startseiteVorabHtml, type VorabSprache } from "../server/lib/fiaon-startseite-vorab";
import { seitenHtml } from "../server/lib/fiaon-seiten-seo";
import { GLOBAL_WOERTER } from "../client/src/i18n/global";
import { FEINE_STARTSEITE_FUER_ALLE } from "../shared/fiaon-startseite-ansicht";
import { feldAusPfad } from "../shared/fiaon-felder/pfade";
import { globalSeite } from "../shared/fiaon-global-seiten/alle";
import { SAETZE_BETRAEGE, presseZeile } from "../shared/fiaon-global-saetze";
import { VERKAUF_TEXTE } from "../shared/fiaon-global-verkauf";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { SEO_SEITEN, seoSeite } from "../shared/fiaon-seo-seiten";

let geprueft = 0, fehler = 0;
const ok = (gut: boolean, was: string) => { geprueft++; if (!gut) { fehler++; console.log(`FEHLER  ${was}`); } };
const roh = (t: string): string => t.replace(/\u00a0/g, " ");
const text = (html: string): string => roh(html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")).replace(/\s+/g, " ").trim();
const seite = readFileSync("client/src/pages/site/business.tsx", "utf8");

/** Die Abschnitte der Seite: wo sie in business.tsx stehen und woran ihre Überschrift im Server-Text zu erkennen ist. */
const ABSCHNITTE: [string, Record<VorabSprache, string>][] = [
  ["<LeistungsBanner />", { de: "Was wir für Sie übernehmen", en: "What we take on for you" }],
  ["<VerkaufProdukt ", { de: "Ihre US-LLC und was dazugehört", en: "Your US LLC and what comes with it" }],
  ["<AufEinenBlick ", { de: "Auf einen Blick", en: "At a glance" }],
  ["<GlobalPresse ", { de: presseZeile("de").text, en: presseZeile("en").text }],
  ["<GlobalMiami ", { de: "Persönlich in Miami", en: "In person in Miami" }],
  ["<GlobalSchritte ", { de: "So läuft Ihr Mandat ab", en: "How your engagement works" }],
  ["<VerkaufKonfigurator ", { de: "Ihre Prüfung beginnt hier", en: "Your assessment starts here" }],
  ["<VerkaufGarantie ", { de: "Geld-zurück-Garantie", en: "Money-back commitment" }],
  ['id="vk-wissen-titel"', { de: "Pflichten als Inhaber", en: "Duties as the owner" }],
  ["<GlobalJahresbetreuung ", { de: "Jahresbetreuung: ", en: "Annual administration: " }],
  ["<SozialFenster ", { de: "Kurz erklärt, Folie für Folie", en: "Briefly explained, slide by slide" }],
  ["<SternFaeden ", { de: "Ein Ansprechpartner statt acht Anlaufstellen", en: "One contact instead of eight" }],
  ["<VerkaufRolle ", { de: "Wer wofür zuständig ist", en: "Who is responsible for what" }],
  ['id="bogen"', { de: "Sie bleiben, wo Sie sind", en: "You stay where you are" }],
  ['id="gespraech"', { de: "Ihr Erstgespräch", en: "Your initial call" }],
  ['id="fragen"', { de: "Fragen zur Gründung Ihrer US-Gesellschaft", en: "Questions about forming your US company" }],
];
const orte = ABSCHNITTE.map(([marke]) => seite.indexOf(marke));
ok(orte.every((o, i) => o > 0 && (i === 0 || o > orte[i - 1])), `business.tsx: Reihenfolge der Abschnitte geändert (${ABSCHNITTE.filter((_, i) => orte[i] < 0 || (i > 0 && orte[i] < orte[i - 1])).map(([m]) => m).join(", ")}); server/lib/fiaon-startseite-vorab.ts mitziehen`);

/** E-700: diese Seiten führt die Startseite mit genau diesen Worten. */
const LINKS: Record<VorabSprache, [string, string][]> = {
  de: [["/business/us-firmengruendung", "Firma in den USA gründen"], ["/business/wissen/llc-gruenden", "LLC gründen: die Anleitung"], ["/business/kosten", "Was eine US-LLC kostet"], ["/business/bundesstaaten", "Alle US-Bundesstaaten"], ["/business/werkzeuge", "Werkzeuge und Rechner"], ["/justin-schwarzott", "Justin Schwarzott"]],
  en: [["/en/business/us-company-formation", "Set up a company in the USA"], ["/en/business/knowledge/form-a-us-llc", "How to form a US LLC"], ["/en/business/costs", "What a US LLC costs"], ["/en/business/us-states", "All US states and D.C."], ["/en/business/tools", "Tools and calculators"], ["/en/justin-schwarzott", "Justin Schwarzott"]],
};

for (const s of ["de", "en"] as const) {
  const v = startseiteVorab(s), html = startseiteVorabHtml(s), klar = text(html), T = VERKAUF_TEXTE[s];
  const marke = s === "de" ? "Internationale Unternehmensberatung" : "International business consultancy";
  // 1 Titel und Beschreibung
  ok(T.seo.titel.startsWith(marke) && T.seo.titel.length <= 60, `${s}: Titel beginnt nicht mit „${marke}“ oder ist zu lang (${T.seo.titel.length}): ${T.seo.titel}`);
  ok(T.seo.beschreibung.startsWith(marke) && T.seo.beschreibung.length >= 110 && T.seo.beschreibung.length <= 155, `${s}: Beschreibung beginnt nicht mit „${marke}“ oder ist zu lang (${T.seo.beschreibung.length})`);
  ok(/USA|US/.test(T.seo.titel) && /Europ/.test(T.seo.beschreibung) && /London/.test(T.seo.beschreibung), `${s}: USA im Titel, Europa und London in der Beschreibung fehlen`);
  ok(!/Nr\. ?1(?!\d)|\bführend|\bTop\b|No\. ?1(?!\d)|\bleading|erfolgreich|successful/i.test(`${T.seo.titel} ${T.seo.beschreibung} ${klar}`), `${s}: eine Behauptung wie „Nr. 1“ oder „führend“`);
  const tabelle = s === "de" ? SEO_SEITEN["/"] : SEO_SEITEN["/"].en;
  ok(tabelle?.titel === T.seo.titel && tabelle?.beschreibung === T.seo.beschreibung && GLOBAL_WOERTER[s].metaTitel === T.seo.titel, `${s}: Titel oder Beschreibung stehen nicht überall gleich`);
  // 2 eine h1
  ok((html.match(/<h1>/g) ?? []).length === 1 && v.h1.startsWith(marke) && roh(v.h1).endsWith(`${T.buehne.h1b} ${T.buehne.h1c}`), `${s}: h1 „${v.h1}“`);
  // 3 dieselben Abschnitte
  const h2 = v.teile.map((a) => roh(a.h2));
  ok(h2.length === ABSCHNITTE.length, `${s}: ${h2.length} Abschnitte statt ${ABSCHNITTE.length}`);
  ABSCHNITTE.forEach(([, soll], i) => ok(!!h2[i]?.startsWith(soll[s]), `${s}: Abschnitt ${i + 1} heißt „${h2[i]}“, erwartet „${soll[s]}“`));
  for (const a of v.teile) ok([...(a.absaetze ?? []), ...(a.unter ?? []), ...(a.punkte ?? []), ...(a.links ?? [])].length > 0, `${s}: „${a.h2}“ steht ohne Text da`);
  // 4 Links
  const links = Array.from(html.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g), (m) => [m[1], roh(m[2]).replace(/&amp;/g, "&")] as const);
  for (const [pfad, wort] of LINKS[s]) ok(links.some(([p, t]) => p === pfad && t.startsWith(wort)), `${s}: Der Link „${wort}“ → ${pfad} fehlt`);
  for (const [pfad, wort] of links) {
    if (/^https:/.test(pfad)) continue;
    ok(!!seoSeite(pfad) || !!globalSeite(pfad) || !!feldAusPfad(pfad), `${s}: Diese Seite gibt es nicht: ${pfad} („${wort}“)`);
    ok(/^\/en(\/|$)/.test(pfad) === (s === "en"), `${s}: Link in die andere Sprache: ${pfad}`);
  }
  // 5 Pflichtangaben und Wörter
  const presse = presseZeile(s);
  ok(klar.split(roh(presse.text)).length === 2 && links.filter(([p]) => p === presse.adresse).length === 1, `${s}: Die Presse-Zeile steht nicht genau einmal mit ihrem Link da`);
  for (const a of v.teile) {
    const t = roh(JSON.stringify(a));
    if (t.includes(roh(SAETZE_BETRAEGE[s].honorarAuftrag))) ok(t.includes(roh(SAETZE_BETRAEGE[s].erfolgMin)), `${s}: „${a.h2}“ nennt das Honorar ohne die Zeile zum Erfolgshonorar`);
  }
  ok(!/—|\u2060/.test(html), `${s}: langer Strich oder unsichtbares Zeichen im Text`);
  ok(!/undefined|\[object|NaN/.test(html), `${s}: ein Feld ist leer geblieben`);
  ok(!/Bürg|surety/i.test(klar), `${s}: ein Wort zur Bürgschaft`);
  // Erlaubt: der Name der „Geld-zurück-Garantie“ (Leitfaden 2.4) und der Anruf zur Zeit, die der Besucher im Kalender selbst wählt.
  const frei = klar.replace(/Geld-zurück-Garantie/g, "").replace(/Wir rufen Sie zur gewählten Zeit an\./g, "");
  for (const f of s === "de" ? globalWortPruefen(frei) : globalWortPruefenEn(frei)) ok(false, `${s}: gesperrtes Wort „${f.treffer}“ (${f.hinweis})`);
  // 6 der Schalter
  const pfad = s === "de" ? "/" : "/en", ganz = seitenHtml(pfad) ?? "", mitWunsch = seitenHtml(`${pfad}?ansicht=fein`) ?? "";
  for (const [name, h] of [["ohne", ganz], ["mit ?ansicht=fein", mitWunsch]] as const) {
    ok(h.includes(`<link rel="canonical" href="https://fiaon.com${pfad}"`), `${s}, ${name}: canonical ist nicht ${pfad}`);
    ok((h.match(/<h1[ >]/g) ?? []).length === 1, `${s}, ${name}: nicht genau eine h1`);
    ok(h.includes(html) === FEINE_STARTSEITE_FUER_ALLE, `${s}, ${name}: Der Text passt nicht zum Schalter (FEINE_STARTSEITE_FUER_ALLE = ${FEINE_STARTSEITE_FUER_ALLE})`);
  }
  console.log(`${s}: ${klar.split(" ").length} Wörter, ${links.length} Links, h1 „${v.h1}“`);
}

console.log(`Startseite, Text vom Server: ${geprueft} Punkte geprüft, ${fehler} Fehler. Feine Fassung für alle: ${FEINE_STARTSEITE_FUER_ALLE ? "an" : "aus"}.`);
if (fehler) process.exitCode = 1;
