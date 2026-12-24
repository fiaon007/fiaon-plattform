// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND E-530 KORB A TEIL 2 (INHALT) — Register-Inhalte und Gründer-Links (25.11.2026)
//
// Prüft je Punkt der Gesamtprüfung (06_Marketing/E-530…/GESAMTPRUEFUNG_2026-11-25.md, Korb A):
//   A5a  „US-Steuernummer“: eine Zielseite, die drei Nachbarseiten ohne „Steuernummer“ im Titel, je ein Link-Satz mit festem Ankertext
//   A5b  „US-Firmengründung“: die Leistung vorn, Anleitung/Ablauf/Fragen/Vergleich ohne Kopfwort im Titel, fester Ankertext
//   A5c  Registered Agent („llc registration“) und Tochter („usa gmbh gründen“): Titel, Beschreibung, Absatz
//   A5d  Markteintritt USA: Recht hier, Kosten dort, beide verlinken sich; „Kosten“ raus aus Titel und H1
//   A5e  Delaware: Beschreibung und „Kurz beantwortet“ so genau wie die Seite FG · 58 (eine Zahlenquelle), /llms.txt liest mit
//   A7a  Startseite „Nach Thema“: 12–16 Links mit eigenem Ankertext, Seite und Vorab-Text gleich, kein Konto neben AT/CH
//   A7d  Schutzsatz gegen Verwechslung sichtbar im Faktenkasten, wortgleich mit dem Datenblock
//   A11  amtliche Quellen mit Stand auf den Register-Seiten ohne Quellen; Tochter: Betriebsstätte und Verrechnungspreise
//   A3   der Name des Gründers verlinkt auf /justin-schwarzott (Seite und Vorab-HTML), je Seite genau einmal im Inhalt
// Dazu die Wortregeln (globalWortPruefen / globalWortPruefenEn) auf jedem neuen Text.
// Zweite Runde (Befunde der Prüfer, 25.11.2026): Kopfwort auch nicht in H1/h1b, Marke (Schutz durch Benutzung, bundesweit erst
// mit Eintragung), Sales Tax nur in Staaten mit Sales Tax, Ankertexte ≠ Menü-Label, Stand der Startseite, Finion und AON World
// (Business-Welt) bei gleichem /start (Prüfsumme des Vorab-HTML), Tags EIN/ITIN statt „Steuernummer“, jede Quelle stützt einen Satz.
// Aufruf: sh …/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e530-a2-inhalt.ts
// Ende: „N Prüfungen, M Fehler.“ — Exit 1 bei Fehlern.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, globalSeite, blockAlsText, verzeichnisEintragSicht, type GlobalSeite, type GlobalBlock } from "../shared/fiaon-global-seiten/alle";
import { ANKER, VERWEIS_WORTE, STAND_A2 } from "../shared/fiaon-global-seiten/e530-a2";
import { START_THEMEN, START_THEMEN_SICHTBAR, startThemenLinks } from "../shared/fiaon-global-seiten/startseite-themen";
import { STAAT } from "../shared/fiaon-global-seiten/fakten";
import { STAAT_EN } from "../shared/fiaon-global-seiten/fakten-en";
import { llcSteuer } from "../shared/fiaon-global-seiten/werkzeuge/delaware-franchise-tax";
import { SERIOES_SEITE } from "../shared/fiaon-serioes-seite";
import { GRUENDER_PFAD, GRUENDER_KOPF } from "../shared/fiaon-gruender";
import { FIAON_FIRMA, fiaonVerwechslung, fiaonVerwechslungSatz } from "../shared/fiaon-firma";
import { SEO_SEITEN } from "../shared/fiaon-seo-seiten";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { titelPixel, TITEL_MAX_PX } from "../shared/fiaon-pixel";
import "../server/lib/fiaon-global-seo";
import { seitenHtml } from "../server/lib/fiaon-seiten-seo";
import { llmsTxt } from "../server/lib/fiaon-llms";
import { GLOBAL_MENUE } from "../shared/fiaon-global-menue";
import { globalEnPfad } from "../shared/fiaon-global-pfade";
import crypto from "crypto";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let n = 0;
const fehler: string[] = [];
const hinweise: string[] = [];
function ok(bedingung: unknown, text: string) { n++; if (!bedingung) fehler.push(text); }
function abschnitt(titel: string) { console.log(`\n── ${titel} ${"─".repeat(Math.max(4, 70 - titel.length))}`); }
const seite = (p: string): GlobalSeite => { const s = globalSeite(p); if (!s) throw new Error(`Register-Seite fehlt: ${p}`); return s; };
const SP = (s: GlobalSeite): "de" | "en" => (s.pfad.startsWith("/en/") ? "en" : "de");
const html = (p: string): string => seitenHtml(p, { bereich: "business" }) ?? "";
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Der Link mit festem Ankertext steht im Vorab-HTML. */
const linkImHtml = (h: string, pfad: string, text: string) => h.includes(`<a href="${esc(pfad)}">${esc(text)}</a>`);
/** Alle Texte einer Seite (Kopf, Kurz, Bausteine) — für die Wortregeln. */
function texteVon(s: GlobalSeite): string {
  const sp = SP(s);
  const bl = s.bloecke.flatMap((b) => { const t = blockAlsText(b, (x) => x, sp); return t ? [t.h2, t.text, ...(t.punkte ?? []), ...(t.links ?? []).map((l) => l.text), ...(t.tabelle?.zeilen.flat() ?? []), ...(t.tabelle?.fuss ?? [])] : []; });
  return [s.seo.titel, s.seo.beschreibung, s.h1, s.h1b ?? "", s.lead, s.kurz, ...s.blick.flat(), ...bl].join("\n");
}
function wortregeln(s: GlobalSeite) {
  const funde = SP(s) === "en" ? globalWortPruefenEn(texteVon(s)) : globalWortPruefen(texteVon(s));
  ok(funde.length === 0, `${s.pfad}: Wortregeln — ${funde.map((f: { treffer: string }) => f.treffer).join(", ")}`);
}
/** Ein Verweis-Baustein (verzeichnis) mit genau dem festen Ankertext auf das Ziel — in Register, Browser-Ansicht und Vorab-HTML. */
function verweisDa(s: GlobalSeite, ziel: keyof typeof ANKER) {
  const sp = SP(s);
  const a = ANKER[ziel][sp];
  const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "verzeichnis" }> => x.typ === "verzeichnis" && x.eintraege.some((e) => e.pfad === a.pfad && e.titel === a.titel));
  ok(!!b, `${s.pfad}: kein Verweis mit festem Ankertext „${a.titel}“ auf ${a.pfad}`);
  if (!b) return;
  ok(b.h2 === VERWEIS_WORTE[ziel][sp].h2 && b.lead === VERWEIS_WORTE[ziel][sp].lead, `${s.pfad}: Verweis-Baustein nicht aus VERWEIS_WORTE`);
  const sicht = verzeichnisEintragSicht(b.eintraege[0]);
  ok(!!sicht && sicht.titel === a.titel && sicht.text === null, `${s.pfad}: Browser-Ansicht des Verweises zeigt nicht den festen Ankertext`);
  ok(!!globalSeite(a.pfad), `${s.pfad}: Ziel ${a.pfad} ist keine Register-Seite`);
  ok(linkImHtml(html(s.pfad), a.pfad, a.titel), `${s.pfad}: Vorab-HTML ohne Link „${a.titel}“ → ${a.pfad}`);
}
const paar = (de: string): [GlobalSeite, GlobalSeite] => {
  const d = seite(de);
  const e = GLOBAL_SEITEN_EN.find((x) => x.schwester === de);
  if (!e) throw new Error(`englische Schwester fehlt: ${de}`);
  return [d, e];
};
const titelOk = (s: GlobalSeite) => {
  ok(titelPixel(s.seo.titel) <= TITEL_MAX_PX, `${s.pfad}: Titel ${titelPixel(s.seo.titel)} px (max ${TITEL_MAX_PX})`);
  ok(s.seo.titel.length <= (SP(s) === "en" ? 60 : 62), `${s.pfad}: Titel ${s.seo.titel.length} Zeichen`);
  ok(s.seo.beschreibung.length >= 120 && s.seo.beschreibung.length <= 155, `${s.pfad}: Beschreibung ${s.seo.beschreibung.length} Zeichen (120–155)`);
  ok(html(s.pfad).includes(`<title>${esc(s.seo.titel)}</title>`), `${s.pfad}: Titel steht nicht im Vorab-HTML`);
};

// ═══ A5a ═══════════════════════════════════════════════════════════════════
abschnitt("A5a: US-Steuernummer — eine Zielseite");
{
  const [d, e] = paar("/business/wissen/us-steuernummer");
  // Die Kennung steht im Register (im Plan hieß die Seite „FG 57“; im Zweig ist sie FG · 60).
  const K = d.kennung ?? "us-steuernummer";
  ok(/^US-Steuernummer/.test(d.seo.titel) && /TIN/.test(d.seo.titel), `${K}: Titel „${d.seo.titel}“ nennt „US-Steuernummer“ (vorn) und „TIN“ nicht`);
  ok(/^US tax ID/.test(e.seo.titel) && /TIN/.test(e.seo.titel), `${K} EN: Titel „${e.seo.titel}“`);
  ok(d.seo.beschreibung === "Welche US-Steuernummer brauchen Sie: EIN für die Firma, ITIN für Sie persönlich oder SSN? Vier Fragen, der passende Antrag und die amtlichen Wege.", `${K}: Beschreibung nicht aus Anhang 5.1.4`);
  ok(e.seo.beschreibung === "Which US tax ID do you need: an EIN for the company, an ITIN for yourself or an SSN? Four questions, the matching application and the official routes.", `${K} EN: Beschreibung nicht aus Anhang 5.1.4`);
  for (const s of [d, e]) titelOk(s);
  for (const de of ["/business/ein-itin", "/business/wissen/ein-beantragen", "/business/wissen/itin-beantragen"]) {
    for (const s of paar(de)) {
      ok(!/steuernummer|tax id|\bTIN\b/i.test(s.seo.titel), `${s.pfad}: „Steuernummer/TIN“ im Titel „${s.seo.titel}“ (gehört ${K})`);
      // Tag und Augenzeile tragen „EIN“/„ITIN“, nicht „Steuernummer“ (die Tag-Zeile steht im Browser im Link des Verzeichnisses).
      ok(!/steuernummer|tax (id|number)/i.test(s.auge), `${s.pfad}: Augenzeile „${s.auge}“ nennt „Steuernummer“`);
      verweisDa(s, "steuernummer");
      // E-641 (24.12.2026) vorher → nachher: „=== STAND_A2“ hätte jede spätere Nachprüfung einer einzelnen Seite verboten.
      ok(s.stand >= STAND_A2, `${s.pfad}: Stand ${s.stand}, erwartet mindestens ${STAND_A2}`);
      wortregeln(s);
    }
  }
}

// ═══ A5b ═══════════════════════════════════════════════════════════════════
abschnitt("A5b: US-Firmengründung — Leistung, Anleitung, deutsche Sicht");
{
  const [d, e] = paar("/business/us-firmengruendung");
  // 23.12.2026: Titel und Beschreibung sind die der Hauptlinie (Dezember: „US-Firma gründen“ wird häufiger gesucht); Anhang 5.1.4 ist damit überholt.
  // E-629 (23.12.2026): Die Hauptseite zielt auf „Firma in den USA gründen“ (Suchdaten der Google-Konsole) — vorher „US-Firma gründen“.
  ok(/^Firma in den USA gründen\b/.test(d.seo.titel), `Leistung: Suchwort nicht vorn im Titel „${d.seo.titel}“`);
  ok(!/entscheide/i.test(d.seo.beschreibung), "Leistung: Beschreibung mit „wer entscheidet“ (Regel 01.12.)");
  ok(/^Set up a company in the USA\b/.test(e.seo.titel), `Leistung EN: Suchwort nicht vorn („${e.seo.titel}“)`);
  for (const s of [d, e]) { titelOk(s); wortregeln(s); }
  const KOPF_DE = /firmengründung|firma gründen|llc gründen|gründen lassen/i;
  const KOPF_EN = /company formation|form a us company|forming a us company/i;
  for (const de of ["/business/ablauf", "/business/fragen", "/business/vergleich"]) {
    for (const s of paar(de)) {
      ok(!(SP(s) === "en" ? KOPF_EN : KOPF_DE).test(s.seo.titel), `${s.pfad}: Kopfwort im Titel „${s.seo.titel}“`);
      // Auch nicht in H1 und h1b: Daraus werden der Ankertext der „Weiterlesen“-Kacheln, die headline im Datenblock und das Vorschaubild.
      ok(!(SP(s) === "en" ? KOPF_EN : KOPF_DE).test(`${s.h1} ${s.h1b ?? ""}`) && !/gründung\b/i.test(s.h1), `${s.pfad}: Kopfwort in H1/h1b „${s.h1} ${s.h1b ?? ""}“`);
      ok(!/in order|in one place/.test(s.seo.titel), `${s.pfad}: Füllwort im Titel „${s.seo.titel}“`);
      verweisDa(s, "leistung");
      ok((s.quellen ?? []).length >= 2, `${s.pfad}: weniger als zwei Quellen`);
      titelOk(s); wortregeln(s);
    }
  }
  const [lg, lgEn] = paar("/business/wissen/llc-gruenden");
  ok(lg.seo.titel === "LLC gründen aus Deutschland: die Anleitung — FIAON Global", "llc-gruenden: Titel geändert (er bleibt, Anhang 5.1.4)");
  ok(lg.seo.beschreibung === "Anleitung zum Selbermachen: zehn Schritte von der steuerlichen Einordnung bis zur Form 5472 — Gebühren, Unterlagen, Pflichten, mit Quellen und Stand.", "llc-gruenden: Beschreibung nicht aus Anhang 5.1.4");
  ok(/do-it-yourself/i.test(lgEn.seo.beschreibung), "llc-gruenden EN: Beschreibung sagt nicht „do-it-yourself“");
  for (const s of [lg, lgEn]) { verweisDa(s, "leistung"); titelOk(s); wortregeln(s); }
  const [ad, adEn] = paar("/business/aus-deutschland");
  ok(/^US-Firma aus Deutschland: Steuern/.test(ad.seo.titel) && !KOPF_DE.test(ad.seo.titel), `aus-deutschland: Titel „${ad.seo.titel}“ trägt nicht die deutsche Steuer- und Rechtssicht`);
  ok(/tax/.test(adEn.seo.titel) && !KOPF_EN.test(adEn.seo.titel), `from-germany: Titel „${adEn.seo.titel}“`);
  for (const s of [ad, adEn]) { titelOk(s); wortregeln(s); }
}

// ═══ A5c ═══════════════════════════════════════════════════════════════════
abschnitt("A5c: Registered Agent und Tochter — zwei schnelle Gewinne");
{
  const [ra, raEn] = paar("/business/wissen/registered-agent-adresse");
  ok(ra.seo.titel === "Registered Agent der LLC: Pflicht und Adresse — FIAON Global", `Registered Agent: Titel „${ra.seo.titel}“`);
  ok(/Registrierung im Bundesstaat/.test(ra.seo.beschreibung), "Registered Agent: Beschreibung ohne „Registrierung im Bundesstaat“");
  ok(raEn.seo.titel === "LLC registration: registered agent — FIAON Global", `Registered Agent EN: Titel „${raEn.seo.titel}“`);
  // Das Titelwort „LLC registration“ steht auch im Text (sonst schreibt Google den Titel eher um).
  ok(texteVon(raEn).includes("LLC registration"), "Registered Agent EN: „LLC registration“ steht nur im Titel");
  const absatz = (s: GlobalSeite, muster: RegExp) => s.bloecke.some((b) => b.typ === "text" && b.absaetze.some((a) => muster.test(a)));
  ok(absatz(ra, /Registrierung der LLC im Bundesstaat .*Certificate of Formation/), "Registered Agent: Absatz zur Registrierung fehlt");
  ok(absatz(raEn, /^At LLC registration with the state.*certificate of formation \(§ 18-201/), "Registered Agent EN: Absatz zur Registrierung fehlt");
  ok(absatz(ra, /Certificate of Formation \(§ 18-201 Delaware Code\)/) && !absatz(ra, /deshalb als eigenen Schritt/), "Registered Agent: Absatz ohne Fundstelle § 18-201 oder mit der eigenen Schlussfolgerung „deshalb“");
  // Quelle: das Gesetz (§ 18-201) — nicht corp.delaware.gov/howtoform, die bei der LLC noch die alte Jahressteuer (300 $) nennt.
  const DELCODE = "https://delcode.delaware.gov/title6/c018/sc02/index.html";
  for (const s of [ra, raEn, ...paar("/business/ablauf")]) {
    ok((s.quellen ?? []).some((q) => q.url === DELCODE), `${s.pfad}: Quelle Delaware Code § 18-201 fehlt`);
    ok(!(s.quellen ?? []).some((q) => /corp\.delaware\.gov\/howtoform/.test(q.url)), `${s.pfad}: Quelle „How to Form“ (alte Jahressteuer) steht noch drin`);
  }
  const [to, toEn] = paar("/business/wissen/tochter-oder-zweigniederlassung");
  ok(to.seo.titel === "GmbH in den USA: Tochter oder Niederlassung — FIAON Global", `Tochter: Titel „${to.seo.titel}“ (Plan-Wort „Niederlassung“, ohne Fragezeichen wegen der Breite)`);
  ok(!/Zweigstelle/.test(texteVon(to)), "Tochter: „Zweigstelle“ steht im Text (der Rechtsbegriff ist Zweigniederlassung, § 13d HGB)");
  ok(to.seo.beschreibung === "Mit der GmbH in die USA: Zweigniederlassung oder Tochter als LLC bzw. Corporation — Haftung, Steuern, Quellensteuer, Meldungen im Vergleich, mit Quellen.", "Tochter: Beschreibung nicht aus Anhang 5.1.4");
  ok(absatz(to, /^Eine GmbH nach US-Recht gibt es nicht\. Die übliche Form ist die LLC oder die Corporation\./), "Tochter: der Satz „Eine GmbH nach US-Recht gibt es nicht …“ fehlt");
  ok(absatz(toEn, /^There is no GmbH under US law\./), "Tochter EN: der Satz fehlt");
  for (const s of [ra, raEn, to, toEn]) { titelOk(s); wortregeln(s); }
}

// ═══ A5d ═══════════════════════════════════════════════════════════════════
abschnitt("A5d: Markteintritt USA — Recht hier, Kosten dort");
{
  for (const s of paar("/business/wissen/markteintritt-usa")) {
    const en = SP(s) === "en";
    ok(en ? s.seo.titel === "US market entry: legal requirements — FIAON Global" : s.seo.titel === "Markteintritt USA: rechtliche Anforderungen — FIAON Global", `${s.pfad}: Titel „${s.seo.titel}“`);
    ok(!/kosten|cost/i.test(`${s.seo.titel} ${s.h1} ${s.h1b ?? ""}`), `${s.pfad}: „Kosten“ in Titel oder H1`);
    const t = s.bloecke.find((b): b is Extract<GlobalBlock, { typ: "tabelle" }> => b.typ === "tabelle" && b.id === "recht");
    ok(!!t && t.h2 === (en ? "The legal requirements at a glance" : "Die rechtlichen Anforderungen im Überblick"), `${s.pfad}: neue H2 mit Tabelle fehlt`);
    ok(!!t && t.zeilen.length >= 10 && t.zeilen.every((z) => z.length === 3 && z.every((c) => c.trim())), `${s.pfad}: Tabelle unvollständig`);
    ok(!!t && html(s.pfad).includes(`<h2>${esc(t.h2)}</h2>`) && html(s.pfad).includes("<table>"), `${s.pfad}: Tabelle nicht im Vorab-HTML`);
    verweisDa(s, "markteintrittKosten");
    // Rechtlich genau (Prüfung 25.11.): Markenrechte entstehen auch durch Benutzung (örtlich), bundesweit erst mit der Eintragung (USPTO).
    const alles = texteVon(s);
    ok(!/Schutz erst mit der Eintragung|schützt erst die Eintragung|schützt die Eintragung|Protection only with registration|only protected once it is registered|is protected by registration/.test(alles), `${s.pfad}: Marke — „Schutz nur mit Eintragung“ steht noch da`);
    const marke = t?.zeilen.find((z) => z[0] === (en ? "Trademark" : "Marke"));
    ok(!!marke && (en ? /^Nationwide protection with registration at the USPTO; without it, only local rights through use\./ : /^Bundesweiter Schutz mit der Eintragung beim USPTO; ohne Eintragung nur örtliche Rechte durch Benutzung\./).test(marke[1]), `${s.pfad}: Zeile Marke nicht genau`);
    ok((s.quellen ?? []).some((q) => q.url === "https://www.uspto.gov/trademarks/basics/why-register-your-trademark"), `${s.pfad}: Quelle USPTO „Why register your trademark“ fehlt`);
    // Delaware, Montana, New Hampshire und Oregon erheben keine allgemeine Sales Tax — also nicht „jeder Bundesstaat“.
    ok(!/Jeder (Bundesstaat|Staat) setzt eigene Schwellen|Each state sets its own thresholds/.test(alles), `${s.pfad}: Sales Tax — „jeder Staat setzt Schwellen“ ohne „mit Sales Tax“`);
    // Diese Seite ist die für „Recht“: „Kosten“ nicht in der Einleitung und nicht in der H2 zusammen mit „Markteintritt“.
    ok(!/kosten|costs/i.test(s.lead), `${s.pfad}: „Kosten“ in der Einleitung`);
    const k = s.bloecke.find((b): b is Extract<GlobalBlock, { typ: "tabelle" }> => b.typ === "tabelle" && b.id === "kosten");
    ok(!!k && !/markteintritt|market entry|kosten|costs/i.test(k.h2), `${s.pfad}: H2 der Gebührentabelle „${k?.h2}“ konkurriert mit der Kostenseite`);
    titelOk(s); wortregeln(s);
  }
  for (const s of paar("/business/wissen/markteintritt-usa-kosten")) { verweisDa(s, "markteintrittRecht"); wortregeln(s); }
}

// ═══ A5e ═══════════════════════════════════════════════════════════════════
abschnitt("A5e: Delaware — so genau wie der Kasten (Zahlen aus FG · 58)");
{
  // Die Rechnung des Werkzeugs auf FG · 58 (House Bill 400): bis Steuerjahr 2025 300 $, ab 2026 400 $.
  const ab = 2026;
  ok(llcSteuer(ab - 1) === 300 && llcSteuer(ab) === 400, `FG 58: Jahressteuer ${llcSteuer(ab - 1)} $ / ${llcSteuer(ab)} $, erwartet 300 $ bis 2025 und 400 $ ab 2026`);
  ok(STAAT.delaware.jahr === "400 $" && /2026.*1\. Juni 2027.*300 \$/.test(STAAT.delaware.jahrAlt), "fakten.ts: Delaware-Werte weichen von FG 58 ab");
  const [d, e] = paar("/business/delaware");
  ok(d.seo.beschreibung === `Delaware LLC: ${STAAT.delaware.gruendung} Gründung, ${STAAT.delaware.jahr} Jahressteuer ab Steuerjahr ${ab} (erstmals fällig 1. Juni ${ab + 1}), Registered Agent Pflicht — mit Quellen und Stand.`, `Delaware: Beschreibung „${d.seo.beschreibung}“`);
  ok(e.seo.beschreibung === `Delaware LLC: ${STAAT_EN.delaware.gruendung} formation fee, ${STAAT_EN.delaware.jahr} annual tax from tax year ${ab} (first due 1 June ${ab + 1}), registered agent required — with sources and dates.`, `Delaware EN: Beschreibung „${e.seo.beschreibung}“`);
  ok(d.kurz.includes(`Die Jahressteuer beträgt ab dem Steuerjahr ${ab} ${STAAT.delaware.jahr}, fällig jeweils am 1. Juni des Folgejahres, erstmals am 1. Juni ${ab + 1}; bis zum Steuerjahr ${ab - 1} waren es 300 $.`), "Delaware: „Kurz beantwortet“, Satz 2 fehlt (Anhang 5.1.4)");
  ok(e.kurz.includes(`until tax year ${ab - 1} it was $300`), "Delaware EN: „In brief“ ohne den alten Betrag");
  ok(!/zum 1\. Juni,|due 1 June,/.test(`${d.seo.beschreibung} ${e.seo.beschreibung}`), "Delaware: alte Kurzform „zum 1. Juni“ steht noch in der Beschreibung");
  const llms = llmsTxt();
  ok(llms.includes(d.seo.beschreibung), "/llms.txt: die neue Delaware-Beschreibung fehlt (liest das Register)");
  ok(!llms.includes("Jahressteuer zum 1. Juni, Express des Staats"), "/llms.txt: alte Delaware-Zeile steht noch drin");
  for (const s of [d, e]) { titelOk(s); wortregeln(s); }
}

// ═══ A7a ═══════════════════════════════════════════════════════════════════
abschnitt("A7a: Startseite — „Nach Thema“");
{
  const business = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/business.tsx"), "utf8");
  ok(/\{START_THEMEN_SICHTBAR && !privat && <GlobalThemen sprache=\{s\} \/>\}/.test(business), "business.tsx: <GlobalThemen> fehlt, hängt nicht am Schalter oder steht auch auf /business/privatpersonen");
  ok(business.indexOf("<GlobalThemen") > business.indexOf('id="bogen"') && business.indexOf("<GlobalThemen") < business.indexOf('id="gespraech"'), "business.tsx: „Nach Thema“ steht nicht zwischen Bogen und Erstgespräch (Reihenfolge wie im Vorab-Text)");
  const komp = fs.readFileSync(path.join(WURZEL, "client/src/components/site/global/GlobalThemen.tsx"), "utf8");
  ok(/START_THEMEN/.test(komp) && /className="fg-h2"/.test(komp), "GlobalThemen.tsx: liest nicht START_THEMEN oder H2 ohne die Gestaltung der Nachbarn");
  // /start bleibt Zeichen für Zeichen (diese Runde fasst client/src/pages/start.tsx nicht an).
  ok(!komp.includes("start.tsx"), "GlobalThemen.tsx verweist auf /start");
  for (const sp of ["de", "en"] as const) {
    const t = START_THEMEN[sp];
    const links = startThemenLinks(sp);
    ok(links.length >= 12 && links.length <= 16, `Nach Thema (${sp}): ${links.length} Links, erwartet 12–16`);
    ok(new Set(links.map((l) => l.pfad)).size === links.length && new Set(links.map((l) => l.text)).size === links.length, `Nach Thema (${sp}): Ziel oder Ankertext doppelt`);
    for (const l of links) {
      const z = globalSeite(l.pfad);
      ok(!!z && (sp === "en") === l.pfad.startsWith("/en/"), `Nach Thema (${sp}): ${l.pfad} ist keine Register-Seite dieser Sprache`);
      // Eigener, beschreibender Ankertext: nicht das Menü-Label (das sagt nichts über das Thema), mindestens drei Wörter.
      // (Gleich der H1 ohne Punkt ist erlaubt — z. B. „US-Gesellschaft aus Deutschland“ aus Anhang 5.1.5 benennt das Thema genau.)
      const m = GLOBAL_MENUE.find((x) => (sp === "de" ? x.pfad : globalEnPfad(x.pfad)) === l.pfad);
      const norm = (t: string) => t.toLowerCase().replace(/[.?!]+$/, "").trim();
      ok(!m || norm(l.text) !== norm(sp === "de" ? m.titel : m.en.titel), `Nach Thema (${sp}): „${l.text}“ ist das Menü-Label von ${l.pfad}`);
      ok(l.text.trim().split(/\s+/).length >= 3, `Nach Thema (${sp}): „${l.text}“ ist zu kurz für einen beschreibenden Ankertext`);
    }
    const alles = [t.auge, t.h2, ...t.gruppen.map((g) => g.titel), ...links.map((l) => l.text)].join("\n");
    ok(!/konto|karte|finanzier|account|card|financ/i.test(alles), `Nach Thema (${sp}): Konto, Karte oder Finanzierung im Abschnitt mit Österreich und der Schweiz`);
    const funde = sp === "en" ? globalWortPruefenEn(alles) : globalWortPruefen(alles);
    ok(funde.length === 0, `Nach Thema (${sp}): Wortregeln — ${funde.map((f: { treffer: string }) => f.treffer).join(", ")}`);
    const e = sp === "de" ? SEO_SEITEN["/"] : SEO_SEITEN["/"]?.en;
    const a = (e?.abschnitte ?? []).find((x) => x.h2 === t.h2);
    // 23.12.2026: Solange der Schalter aus ist (die Startseite wird neu gewählt), steht der Abschnitt nirgends — auch nicht im Vorab-Text.
    if (!START_THEMEN_SICHTBAR) {
      ok(!a && !(seitenHtml(sp === "de" ? "/" : "/en") ?? "").includes(`<h2>${esc(t.h2)}</h2>`), `Vorab-Text ${sp === "de" ? "/" : "/en"}: „${t.h2}“ steht da, obwohl die Seite ihn nicht zeigt`);
      continue;
    }
    ok(!!a && JSON.stringify(a.links) === JSON.stringify(links), `Vorab-Text ${sp === "de" ? "/" : "/en"}: Abschnitt „${t.h2}“ fehlt oder weicht von der Seite ab`);
    // Was der Besucher über den Links sieht (Augenzeile, zwei Gruppentitel), steht auch im Vorab-Text.
    ok(!!a && t.gruppen.every((g) => a.text.includes(g.titel)) && a.text.includes(t.auge), `Vorab-Text ${sp === "de" ? "/" : "/en"}: Augenzeile oder Gruppentitel von „${t.h2}“ fehlen`);
    const h = seitenHtml(sp === "de" ? "/" : "/en") ?? "";
    ok(h.includes(`<h2>${esc(t.h2)}</h2>`), `Vorab-HTML ${sp === "de" ? "/" : "/en"}: H2 „${t.h2}“ fehlt`);
    for (const l of links) ok(linkImHtml(h, l.pfad, l.text), `Vorab-HTML ${sp === "de" ? "/" : "/en"}: Link „${l.text}“ → ${l.pfad} fehlt`);
  }
  // Neuer Inhalt → neuer Stand: lastmod der Sitemap und IndexNow lesen den Stand von „/“.
  ok(!START_THEMEN_SICHTBAR || (SEO_SEITEN["/"]?.stand ?? "") >= STAND_A2, `SEO-Tabelle „/“: Stand ${SEO_SEITEN["/"]?.stand}, erwartet mindestens ${STAND_A2}`);
  // Abgenommenes nie streichen (E-521): die Abschnitte der Startseite stehen weiter da.
  for (const teil of ["<AufEinenBlick", "<GlobalPresse", "<VerkaufProdukt", "<GlobalMiami", "<GlobalSchritte", "<VerkaufKonfigurator", "<VerkaufGarantie", "<GlobalJahresbetreuung", "<SozialFenster", "<SternZentrale", "<VerkaufRolle", 'id="bogen"', 'id="gespraech"', 'id="fragen"', "fg-schluss"]) ok(business.includes(teil), `business.tsx: Abschnitt ${teil} fehlt`);
}

// ═══ A7d ═══════════════════════════════════════════════════════════════════
abschnitt("A7d: Schutzsatz gegen Verwechslung im Faktenkasten");
{
  for (const s of paar("/business/was-ist-fiaon-global")) {
    const sp = SP(s);
    const t = s.bloecke.find((b): b is Extract<GlobalBlock, { typ: "tabelle" }> => b.typ === "tabelle" && b.id === "fakten");
    const zeile = t?.zeilen.find((z) => z[1] === fiaonVerwechslung(sp));
    ok(!!zeile, `${s.pfad}: Faktenkasten ohne den Schutzsatz (wortgleich mit dem Datenblock)`);
    const h = html(s.pfad);
    ok(h.includes(esc(fiaonVerwechslung(sp))), `${s.pfad}: Schutzsatz nicht im Vorab-HTML`);
    ok(h.includes(JSON.stringify(fiaonVerwechslung(sp)).slice(1, -1)) || h.includes(fiaonVerwechslung(sp)), `${s.pfad}: Datenblock (disambiguatingDescription) trägt einen anderen Satz`);
    wortregeln(s);
  }
  const llms = llmsTxt();
  ok(llms.includes(fiaonVerwechslungSatz("de")) && llms.includes(fiaonVerwechslungSatz("en")), "/llms.txt: der Schutzsatz fehlt");
  for (const sp of ["de", "en"] as const) {
    ok(/Finion/.test(fiaonVerwechslung(sp)) && /AON World/.test(fiaonVerwechslung(sp)) && /Finion/.test(fiaonVerwechslungSatz(sp)) && /AON World/.test(fiaonVerwechslungSatz(sp)), `A7d (${sp}): „Finion“ und „AON World“ fehlen im Schutzsatz`);
  }
  ok(!/affiliat/i.test(fiaonVerwechslungSatz("en")) && /neither related to nor connected with/.test(fiaonVerwechslungSatz("en")), "/llms.txt EN: „affiliated“ (Wortregel) statt „connected with“ (Anhang 5.1.7)");
  ok(globalWortPruefenEn(fiaonVerwechslungSatz("en")).length === 0 && globalWortPruefenEn(fiaonVerwechslung("en")).length === 0, "Schutzsatz EN verletzt die englischen Wortregeln");
  // /start bleibt Zeichen für Zeichen: Sein Datenblock trägt die Fassung vom 28.10. (e454). Prüfsumme des Vorab-HTML
  // vom Stand der Hauptlinie 0be8b086 (23.12.2026, E-631: eigenes Vorschaubild), auf den diese Runde gesetzt ist — eine gewollte Änderung an /start zieht sie mit.
  const start = seitenHtml("/start") ?? "";
  ok(crypto.createHash("sha256").update(start).digest("hex") === "a7b0dddbb58aae3fb91aa16a03ccd6fd95a25459d647fe22905574411eddaa97", "/start: Vorab-HTML hat sich geändert (Prüfsumme) — /start nie anfassen");
  ok(start.includes(fiaonVerwechslung("de", undefined, "e454")) && !/Finion|AON World/.test(start), "/start: Datenblock trägt nicht mehr die Fassung vom 28.10.");
}

// ═══ A11 ═══════════════════════════════════════════════════════════════════
abschnitt("A11: amtliche Quellen mit Stand");
{
  const AMTLICH = /^https:\/\/(www\.)?(irs\.gov|ecfr\.gov|fincen\.gov|gesetze-im-internet\.de|corp\.delaware\.gov|delcode\.delaware\.gov|floridarevenue\.com|supremecourt\.gov|cbp\.gov|dhs\.gov|fam\.state\.gov)\//;
  const PFADE = ["/business/firmenkarten-kapital", "/business/us-geschaeftskonto", "/business/miami", "/business/ablauf", "/business/vergleich", "/business/agenturen-software", "/business/bau-immobilien", "/business/onlinehandel", "/business/tochtergesellschaft-usa", "/business/fragen", "/business/wissen"];
  for (const de of PFADE) {
    for (const s of paar(de)) {
      const q = s.quellen ?? [];
      ok(q.length >= 2, `${s.pfad}: ${q.length} Quellen, erwartet mindestens zwei`);
      ok(q.every((x) => AMTLICH.test(x.url)), `${s.pfad}: Quelle ohne amtliche Adresse — ${q.filter((x) => !AMTLICH.test(x.url)).map((x) => x.url).join(", ")}`);
      ok(s.stand >= STAND_A2, `${s.pfad}: Stand ${s.stand} — die Quellen tragen den Stand ${STAND_A2}`);
      const h = html(s.pfad);
      ok(q.every((x) => h.includes(`href="${esc(x.url)}"`)) && h.includes(SP(s) === "en" ? `As of ${s.stand}` : `Stand ${s.stand}`), `${s.pfad}: Quellen oder Stand nicht im Vorab-HTML`);
      // Jede Quelle stützt einen Satz der Seite (Prüfung 25.11.: eine Quellenliste ohne passende Aussage wirkt dünn).
      const text = `${texteVon(s)}\n${s.fragen.map((f) => `${f.f} ${f.a}`).join("\n")}`;
      const STUETZE: [RegExp, RegExp][] = [[/__138\.html$/, /138/], [/__10\.html$/, /Wohnsitzland|Geschäftsleitung|country of residence|management/], [/\/esta$/, /ESTA/], [/visa-waiver-program$/, /Visa Waiver Program/], [/09FAM040202/, /B-1/], [/firpta/, /FIRPTA|Immobilien|property/i], [/iw9$/, /W-9/], [/iw8bene$/, /W-8/]];
      for (const x of q) for (const [u, satzMuster] of STUETZE) if (u.test(x.url)) ok(satzMuster.test(text), `${s.pfad}: Quelle ${x.url} — kein Satz der Seite nennt ${satzMuster}`);
      wortregeln(s);
    }
  }
  for (const s of paar("/business/wissen/tochter-oder-zweigniederlassung")) {
    const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "text" }> => x.typ === "text" && x.id === "betriebsstaette");
    ok(!!b && b.absaetze.length === 3, `${s.pfad}: Abschnitt Betriebsstätte fehlt`);
    const text = b?.absaetze.join(" ") ?? "";
    ok(/Art\. 5/.test(text) && /Art\. 7/.test(text) && /(§ 12 AO|section 12)/.test(text), `${s.pfad}: Betriebsstätte ohne Fundstellen (Art. 5, Art. 7, § 12 AO)`);
    ok(!/steuerfrei|steuern sparen|spart|keine steuer|tax-free|save tax|no tax/i.test(text), `${s.pfad}: Steuerversprechen im Abschnitt Betriebsstätte`);
    ok(/(zwölf|twelve) Monate|twelve months/.test(text) && !/\d+\s*(Monate|months)/.test(text), `${s.pfad}: Dauer nicht als Zahlwort`);
    const v = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "text" }> => x.typ === "text" && x.id === "verrechnung");
    ok(!!v && /(Section|section) 482/.test(v.absaetze.join(" ")) && /Art\. 9/.test(v.absaetze.join(" ")), `${s.pfad}: Verrechnungspreise ohne Section 482 und Art. 9`);
    const urls = (s.quellen ?? []).map((q) => q.url);
    for (const u of ["https://www.gesetze-im-internet.de/ao_1977/__12.html", "https://www.irs.gov/pub/irs-trty/germany.pdf", "https://www.irs.gov/businesses/international-businesses/transfer-pricing", "https://www.gesetze-im-internet.de/astg/__1.html"]) ok(urls.includes(u), `${s.pfad}: Quelle ${u} fehlt`);
  }
}

// ═══ A3 ════════════════════════════════════════════════════════════════════
abschnitt("A3 Teil 3: der Name verlinkt auf die Personenseite");
{
  const seiten: GlobalSeite[] = [SERIOES_SEITE.de, SERIOES_SEITE.en, ...paar("/business/was-ist-fiaon-global"), ...paar("/business/presse"), ...paar("/business/erfahrungen")];
  for (const s of seiten) {
    const sp = SP(s);
    const karten = s.bloecke.flatMap((b) => (b.typ === "karten" ? b.karten : []));
    const treffer = karten.filter((k) => k.pfad === GRUENDER_PFAD[sp]);
    ok(treffer.length === 1, `${s.pfad}: ${treffer.length} Gründer-Karten, erwartet genau eine`);
    ok(treffer.every((k) => k.titel === FIAON_FIRMA.director && k.text === GRUENDER_KOPF[sp].h1b), `${s.pfad}: Gründer-Karte nicht aus GRUENDER_KOPF (Name als Titel, h1b als Text)`);
    const h = html(s.pfad);
    const anker = (h.match(new RegExp(`<a href="${GRUENDER_PFAD[sp]}">${FIAON_FIRMA.director}</a>`, "g")) ?? []).length;
    ok(anker === 1, `${s.pfad}: Vorab-HTML mit ${anker} Links „${FIAON_FIRMA.director}“ → ${GRUENDER_PFAD[sp]} im Inhalt (erwartet genau einen)`);
    // /ist-fiaon-serioes nennt bewusst die Bankverbindung (E-445: woran Sie uns erkennen) — dort nur die neue Karte gegen die Wortregeln.
    if (s === SERIOES_SEITE.de || s === SERIOES_SEITE.en) {
      const t = treffer.map((k) => `${k.tag ?? ""} ${k.titel} ${k.text}`).join("\n");
      const funde = sp === "en" ? globalWortPruefenEn(t) : globalWortPruefen(t);
      ok(funde.length === 0, `${s.pfad}: Gründer-Karte verletzt die Wortregeln — ${funde.map((f: { treffer: string }) => f.treffer).join(", ")}`);
    } else wortregeln(s);
  }
  // was-ist: nur die Gründer-Karte, in einem eigenen Block direkt nach „selbst prüfen“ (dort steht die Geschäftsführung) —
  // keine Wiederholung der Karten von /ist-fiaon-serioes. erfahrungen: Augenzeile „Verantwortlich“ (zwischen den Absicherungen).
  for (const s of paar("/business/was-ist-fiaon-global")) {
    const i = s.bloecke.findIndex((b) => b.id === "geschaeftsfuehrung");
    const b = s.bloecke[i];
    ok(i > 0 && s.bloecke[i - 1].id === "pruefen" && b.typ === "karten" && b.karten.length === 1, `${s.pfad}: Gründer-Block nicht direkt nach „selbst prüfen“ oder mit mehr als einer Karte`);
    ok(!s.bloecke.some((x) => x.id === "mehr"), `${s.pfad}: der Block „Mehr Fakten“ steht noch da`);
  }
  for (const s of paar("/business/erfahrungen")) {
    const k = s.bloecke.flatMap((b) => (b.typ === "karten" ? b.karten : [])).find((x) => x.pfad === GRUENDER_PFAD[SP(s)]);
    ok(k?.tag === (SP(s) === "en" ? "Accountable" : "Verantwortlich"), `${s.pfad}: Gründer-Karte mit Augenzeile „${k?.tag}“`);
  }
  // Wo der Name schon steht, steht er weiter (kein neuer Satz, nur der Link dazu).
  ok(JSON.stringify(SERIOES_SEITE.de).includes(`der Gründer ${FIAON_FIRMA.director}`), "/ist-fiaon-serioes: der bisherige Satz mit dem Namen fehlt");
}

// ═══ Ergebnis ═══════════════════════════════════════════════════════════════
console.log("\n── Ergebnis ──────────────────────────────────────────────────────────");
for (const f of fehler) console.log(`  FEHLER  ${f}`);
for (const h of hinweise) console.log(`  HINWEIS ${h}`);
console.log(`  ${n} Prüfungen, ${fehler.length} Fehler.`);
process.exit(fehler.length ? 1 : 0);
