/**
 * PRÜFSTAND: REDAKTION VERNETZEN UND VERANTWORTUNG ZEIGEN (E-530 Korb A2, 25.11.2026 — Gesamtprüfung A6 a/b/c/e/f und A9)
 *
 *   sh …/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e530-a2-redaktion.ts
 *
 * Ohne Datenbank und ohne Netz: Eine erfundene Liste von Beiträgen (keine echten Titel) steht über
 * businessArtikelSetzenFuerPruefung im Speicher; geprüft werden dieselben Wege, die Server und Browser gehen:
 *   A6 a  „Aktuell zum Thema“ — Auswahl (shared/fiaon-business-artikel.ts), Vorab-HTML jeder Register-Seite, Datenblock
 *   A6 b  „Verwandte Beiträge“ — Auswahl und Vorab-HTML eines Beitrags (businessArtikelVorab)
 *   A6 c  „Weiterlesen“ nach Thema — jede Zielseite steht im Register, auf Englisch mit passender Schwester
 *   A6 e  Sprachpaar aus schwester_slug — link rel=alternate, Datenblock (workTranslation/translationOfWork), Artikeldaten
 *   A6 f  Firmenbonität als eigene Gruppe — nur Darstellung, kein noindex
 *   A9    Kasten „Verantwortlich“ (Anhang 5.1.3) und „Zuletzt geprüft am“ — Vorab-HTML und Browser
 * Dazu: Wortregeln für alle neuen Wörter, Länderregel (AT/CH nie neben Konto/Karte/Finanzierung), /start unverändert.
 * Nachprüfung 25.11.2026 (zwei Prüfer): genaue Treffer je Seite, Staaten-Seiten, Kürzel bei verwandten Beiträgen, Länderregel in
 * beide Richtungen, „mit Quelle“ nur mit Quellen, „Aktualisiert am“ für Beiträge der Redaktion, Datenblock auch ohne Treffer,
 * Datenblock und „Zuletzt geprüft am“ in der echten Ausgabe von seitenHtml, Titel mit „$'“/„$`“ zerstören das Dokument nicht.
 * Am Ende: „N Prüfungen, M Fehler.“ (Exit 1 bei Fehlern) — dazu „K offen“ für Übergaben an andere Bauer (kein Fehler, aber
 * sichtbar, bis sie eingebaut sind).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, globalSeite } from "../shared/fiaon-global-seiten/alle";
import {
  aktuellZumThema, verwandteBeitraege, weiterlesenFuer, redaktionGruppen, redaktionsThema, seitenThemen, istFirmenbonitaet, verantwortlichText,
  verantwortlichTeile, REDAKTION_WORTE, THEMEN_SEITEN, WEITER_STANDARD, AT_SELBSTBEZEICHNUNG, businessArtikelPfad, redaktionDatum, schlagworteLesen,
  SEITEN_SCHLUESSEL, istGeldBeitrag, istLaenderBeitrag, redaktionQuellen, REDAKTION_LISTE_GRENZE, type RedaktionsThema,
} from "../shared/fiaon-business-artikel";
import { globalEnPfad } from "../shared/fiaon-global-pfade";
import { globalWortPruefen, globalWortPruefenEn, OESTERREICH_REGEL } from "../shared/fiaon-global-wortregeln";
import { GRUENDER_PFAD } from "../shared/fiaon-gruender";
import { GLOBAL_SEITE_WOERTER } from "../client/src/i18n/global-seite";
import { businessArtikelSetzenFuerPruefung, businessArtikelGruppen, businessArtikelGeladen, type BusinessArtikel } from "../server/lib/fiaon-business-artikel-liste";
import { redaktionDatenBlock, redaktionFuerSeite } from "../server/lib/fiaon-global-seo";
import { seitenHtml, indexHtml } from "../server/lib/fiaon-seiten-seo";
import { businessArtikelVorab } from "../server/lib/fiaon-ratgeber-seo";

const WURZEL = path.resolve(import.meta.dirname, "..");
let pruefungen = 0;
const fehler: string[] = [];
const offen: string[] = [];
function ok(bed: unknown, text: string) { pruefungen++; if (!bed) { fehler.push(text); console.log(`  ✗ ${text}`); } }
/** Eine Übergabe an einen anderen Bauer: kein Fehler, aber am Ende als „offen“ gezählt, bis sie eingebaut ist. */
function wartet(bed: unknown, text: string) { pruefungen++; if (!bed) { offen.push(text); console.log(`  … OFFEN: ${text}`); } }
function abschnitt(name: string) { console.log(`\n═══ ${name}`); }
const escHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ldVon = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { try { const j = JSON.parse(m[1]); return Array.isArray(j) ? j : [j]; } catch { return []; } });
const jsonBlock = (html: string, id: string) => { const m = html.match(new RegExp(`<script type="application/json" id="${id}">([\\s\\S]*?)</script>`)); return m ? JSON.parse(m[1]) : null; };
/** Der Abschnitt mit dieser H2 im Vorab-HTML (bis zum nächsten </section>, </nav> oder </aside>). */
const teilMit = (html: string, h2: string) => { const i = html.indexOf(`<h2>${escHtml(h2)}</h2>`); if (i < 0) return ""; const ende = html.slice(i).search(/<\/(section|nav|aside)>/); return html.slice(i, i + (ende < 0 ? 4000 : ende)); };

// ── Die erfundene Liste (Titel und Schlagworte wie die Redaktion sie baut, aber ausgedacht) ────────────────────────────────
const b = (slug: string, titel: string, erschienen: string, schlagworte: string[], extra: Partial<BusinessArtikel> = {}): BusinessArtikel => ({
  slug, titel, teaser: `${titel} — kurz erklärt.`, sprache: "de", erschienen, geaendert: erschienen, schlagworte, land: "DACH", schwester: null, ...extra,
});
const LISTE: BusinessArtikel[] = [
  b("p-1099", "Form 1099: Was Gründer mit US-LLC für 2027 beachten", "2026-11-23", ["1099-NEC", "US-LLC", "W-9", "US-Pflichten", "EIN"]),
  b("p-5472", "Form 5472 verlängern: So stellen Gründer die Frist richtig", "2026-11-21", ["Form 5472", "Form 7004", "IRS-Fristen"]),
  b("s-itin", "ITIN für LLC-Partner: Was das Operating Agreement zeigt", "2026-11-19", ["ITIN", "Form W-7", "Operating Agreement", "EIN"]),
  b("f-sba", "SBA-Kredite über iCAP: Warum Eigentümer Alternativen planen", "2026-11-18", ["SBA", "iCAP", "US-Finanzierung"]),
  b("k-cdd", "CDD-Regel beim US-Konto: Eigentümerdaten vorbereiten", "2026-11-17", ["CDD-Regel", "US-Geschäftskonto", "KYC"]),
  b("p-annual", "Annual Report der Delaware Corporation: Was jetzt gilt", "2026-11-13", ["Delaware Corporation", "Annual Report", "Franchise Tax"]),
  b("a-berat", "Unternehmensberatung und US-Pflichten: Was gilt", "2026-11-11", ["US-Pflichten"]),
  b("v-e2", "E2 Visum: Was Gründer vor dem Antrag klären", "2026-11-10", ["E2 Visum", "Investition"]),
  b("s-cp575", "Digitaler CP575-Nachweis: Den EIN-Beleg sichern", "2026-11-02", ["CP575", "EIN", "Business Tax Account"]),
  b("m-zoll", "US-Zölle für Waren aus Europa: Was der Ursprung bedeutet", "2026-11-01", ["US-Zölle", "Section 301", "Importer of Record"]),
  b("f-ch", "Insolvenzen in der Schweiz: Warum Ihre US-Firma eigene Bonität braucht", "2026-10-23", ["Business Credit USA", "US-Geschäftskonto", "Firmenkarten"], { land: "CH" }),
  b("g-florida", "Florida LLC: Was das Effective Date am Jahresanfang bedeutet", "2026-10-20", ["Florida LLC", "Effective Date", "US-Firmengründung"]),
  b("p-boi", "BOI Report für US-LLC: Was 2026 noch zu melden ist", "2026-10-15", ["BOI Report", "FinCEN", "US-Pflichten"]),
  b("fb-de-1", "Firmenkreditkarte abgelehnt: Was Banken prüfen", "2026-09-09", ["Firmenkreditkarte", "Kartenantrag", "Firmenkunden"], { schwester: "fb-en-1" }),
  b("fb-de-2", "Zahlungsziel und Skonto: Was es kostet", "2026-09-09", ["Skonto", "Zahlungsziel", "Firmenkunden"]),
  b("fb-de-3", "Bonitätsindex: Was Lieferanten sehen", "2026-09-09", ["Bonitätsindex", "Firmenkunden"]),
  b("fb-de-4", "Unternehmensbonität in Österreich und der Schweiz", "2026-09-09", ["Unternehmensbonität", "Österreich", "Schweiz"]),
  b("fb-de-5", "Kunde insolvent: Was Sie noch retten können", "2026-09-09", ["Insolvenz", "Firmenkunden"], { schwester: "fb-en-9" }),
  b("fb-en-1", "Business card refused: what banks check", "2026-09-09", ["business credit card", "card application"], { sprache: "en", schwester: "fb-de-1" }),
  b("fb-en-2", "Payment terms and early payment discount", "2026-09-09", ["payment terms", "early payment discount"], { sprache: "en" }),
  b("fb-en-9", "Late payment interest in B2B", "2026-09-09", ["late payment"], { sprache: "en", schwester: "fb-de-2" }),
  b("en-g-1", "Form 5472 for foreign-owned LLCs: the 2027 deadline", "2026-11-20", ["Form 5472", "IRS deadlines"], { sprache: "en" }),
];
const DE = LISTE.filter((a) => a.sprache === "de");
const EN = LISTE.filter((a) => a.sprache === "en");
const nach = (slug: string) => LISTE.find((a) => a.slug === slug)!;
const zeileVon = (a: BusinessArtikel, mehr: Record<string, unknown> = {}) => ({
  id: 1, slug: a.slug, titel: a.titel, untertitel: null, teaser: a.teaser, inhalt: `Einleitung.\n\n## Abschnitt\n\nText zum Thema.\n\n## Quellen\n\n- [IRS](https://www.irs.gov)`,
  kategorie: "firmen", land: a.land, keyword: "", schlagworte: JSON.stringify(a.schlagworte), faq: [], meta_titel: "", meta_beschreibung: "", lesezeit: 5,
  status: "veroeffentlicht", quelle: "ki", modell: null, pruefung: null, created_at: new Date(`${a.erschienen}T08:00:00Z`), updated_at: new Date(`${a.geaendert}T08:00:00Z`),
  published_at: new Date(`${a.erschienen}T08:00:00Z`), bereich: "business", sprache: a.sprache, tagesartikel: null, recherche: null, anlass: null,
  schwester_slug: a.schwester, ...mehr,
});

const REGISTER = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN];
const DE_SEITEN = GLOBAL_SEITEN;

// ═══ A6 a — „AKTUELL ZUM THEMA“ ═══════════════════════════════════════════════════════════════════════════════════════════
abschnitt("A6 a · Aktuell zum Thema");
{
  // Zuordnung: jede Seite der Themen-Tabelle steht im Register (deutsch); die ersten vier auch englisch, mit passender Schwester.
  for (const [t, pfade] of Object.entries(THEMEN_SEITEN) as [RedaktionsThema, readonly string[]][]) {
    for (const p of pfade) ok(!!globalSeite(p) && !p.startsWith("/en/"), `THEMEN_SEITEN.${t}: ${p} ist keine deutsche Register-Seite`);
    for (const p of pfade.slice(0, 4)) {
      const en = globalSeite(globalEnPfad(p));
      ok(!!en && en.sprache === "en" && en.schwester === p, `THEMEN_SEITEN.${t}: zu ${p} fehlt die englische Register-Seite mit Schwester (${globalEnPfad(p)})`);
    }
  }
  for (const p of WEITER_STANDARD) ok(!!globalSeite(p) && !!globalSeite(globalEnPfad(p)), `WEITER_STANDARD: ${p} (oder die englische Seite) fehlt im Register`);
  // Die zehn neuen Ratgeber (FG · 57–66) tragen je ein Thema.
  for (const g of DE_SEITEN.filter((x) => /^FG · (5[7-9]|6[0-6])$/.test(x.kennung))) ok(seitenThemen(g.pfad).length > 0, `${g.kennung} ${g.pfad}: ohne Thema — „Aktuell zum Thema“ zeigte nur die neuesten Beiträge`);
  ok(DE_SEITEN.filter((x) => /^FG · (5[7-9]|6[0-6])$/.test(x.kennung)).length === 10, "FG · 57–66: nicht zehn Seiten im Register");
  // Englische Seiten erben das Thema der deutschen Schwester.
  ok(JSON.stringify(seitenThemen("/en/business/us-compliance")) === JSON.stringify(seitenThemen("/business/us-pflichten")) && seitenThemen("/en/business/us-compliance").includes("pflichten"), "seitenThemen: /en/business/us-compliance erbt das Thema von /business/us-pflichten nicht");

  // Auswahl
  const r1 = aktuellZumThema(DE, { pfad: "/business/us-pflichten", sprache: "de", land: "DE" });
  ok(r1?.art === "thema" && r1.beitraege.map((a) => a.slug).join(",") === "p-1099,p-5472,p-annual", `/business/us-pflichten: erwartet p-1099,p-5472,p-annual — ist ${r1?.beitraege.map((a) => a.slug).join(",")}`);
  const r2 = aktuellZumThema(DE, { pfad: "/business/presse", sprache: "de", land: "DE" });
  ok(r2?.art === "redaktion" && r2.beitraege.map((a) => a.slug).join(",") === "p-1099,p-5472,s-itin", `/business/presse (ohne Thema): die drei neuesten erwartet — ist ${r2?.art} ${r2?.beitraege.map((a) => a.slug).join(",")}`);
  const r3 = aktuellZumThema(DE, { pfad: "/business/ein-itin", sprache: "de", land: "DE" });
  ok(r3?.beitraege[0]?.slug === "s-itin" && r3.beitraege[1]?.slug === "s-cp575", `/business/ein-itin: zuerst die Beiträge mit EIN/ITIN im Titel — ist ${r3?.beitraege.map((a) => a.slug).join(",")}`);
  // Länderregel
  const konto = aktuellZumThema(DE, { pfad: "/business/us-geschaeftskonto", sprache: "de", land: "DE" });
  ok(!!konto?.beitraege.some((a) => a.slug === "k-cdd") && !konto?.beitraege.some((a) => a.slug === "f-ch"), "Konto-Seite: Beitrag über die Schweiz neben dem Konto (oder der Konto-Beitrag fehlt)");
  const karte = aktuellZumThema(DE, { pfad: "/business/firmenkarten-kapital", sprache: "de", land: "DE" });
  ok(!!karte?.beitraege.some((a) => a.slug === "f-sba") && !karte?.beitraege.some((a) => a.slug === "f-ch"), "Finanzierungs-Seite: Beitrag über die Schweiz neben Finanzierung (oder der SBA-Beitrag fehlt)");
  for (const [pfad, land] of [["/business/aus-oesterreich", "AT"], ["/business/aus-der-schweiz", "CH"], ["/en/business/from-austria", "AT"]] as const) {
    const r = aktuellZumThema(LISTE.filter((a) => a.sprache === (pfad.startsWith("/en/") ? "en" : "de")), { pfad, sprache: pfad.startsWith("/en/") ? "en" : "de", land });
    ok(!(r?.beitraege ?? []).some((a) => /konto|karte|kredit|finanzier|bonität|credit|loan|account|card/i.test(a.titel)), `${pfad}: Beitrag über Konto, Karte, Kredit oder Finanzierung auf der Länderseite`);
  }
  ok(aktuellZumThema([nach("a-berat"), nach("f-sba")], { pfad: "/business/aus-oesterreich", sprache: "de", land: "AT" }) === null, "Österreich-Seite: „Unternehmensberatung“ oder ein Geld-Beitrag käme in den Block");
  ok(!!aktuellZumThema([nach("a-berat")], { pfad: "/business/us-pflichten", sprache: "de", land: "DE" }), "us-pflichten: Der Beitrag mit „Unternehmensberatung“ fehlt (die Sperre gilt nur auf der Österreich-Seite)");
  ok(AT_SELBSTBEZEICHNUNG.source === OESTERREICH_REGEL.muster.source && AT_SELBSTBEZEICHNUNG.flags === OESTERREICH_REGEL.muster.flags, "AT_SELBSTBEZEICHNUNG weicht von OESTERREICH_REGEL.muster ab");
  // Englisch: nur englische Beiträge; ohne passenden Beitrag kein Block.
  const en1 = aktuellZumThema(EN, { pfad: "/en/business/us-compliance", sprache: "en", land: "DE" });
  ok(en1?.art === "thema" && en1.beitraege.length === 1 && en1.beitraege[0].slug === "en-g-1", `/en/business/us-compliance: erwartet en-g-1 — ist ${en1?.beitraege.map((a) => a.slug).join(",")}`);
  const enKonto = aktuellZumThema(EN, { pfad: "/en/business/us-business-bank-account", sprache: "en", land: "DE" });
  ok(enKonto?.art === "redaktion" && enKonto.beitraege.map((a) => a.slug).join(",") === "en-g-1", "/en/business/us-business-bank-account: ohne passenden Beitrag nicht die neuesten („Aktuell aus der Redaktion“)");
  ok(aktuellZumThema(EN.filter((a) => istFirmenbonitaet(a)), { pfad: "/en/business/us-compliance", sprache: "en", land: "DE" }) === null, "Nur Firmenbonität in der Sprache: trotzdem ein Block");
  const visum = aktuellZumThema(DE.filter((a) => a.slug !== "v-e2"), { pfad: "/business/wissen/e2-visum", sprache: "de", land: "DE" });
  ok(visum?.art === "redaktion" && visum.beitraege.length === 3, "/business/wissen/e2-visum ohne Visum-Beitrag: nicht die drei neuesten als „Aktuell aus der Redaktion“");
  ok(aktuellZumThema(DE, { pfad: "/business/wissen/e2-visum", sprache: "de", land: "DE" })?.beitraege[0]?.slug === "v-e2", "/business/wissen/e2-visum: der Visum-Beitrag steht nicht vorn");
  ok(aktuellZumThema(LISTE, { pfad: "/business/us-pflichten", sprache: "de" })?.beitraege.every((a) => a.sprache === "de"), "Aktuell zum Thema mischt die Sprachen");
  // Nie die Firmenbonität — auf keiner Register-Seite.
  let mitBlock = 0;
  for (const g of REGISTER) {
    const sp = g.pfad.startsWith("/en/") ? "en" : "de";
    const r = aktuellZumThema(LISTE, { pfad: g.pfad, sprache: sp });
    ok(!(r?.beitraege ?? []).some((a) => istFirmenbonitaet(a)), `${g.pfad}: „Aktuell zum Thema“ zeigt einen Beitrag zur Firmenbonität`);
    if (sp === "de" && g.art !== "hub") { ok(!!r, `${g.pfad}: kein Block, obwohl die Liste zu jedem Thema Beiträge hat`); if (r) mitBlock++; }
  }

  // Vorab-HTML: dieselbe Auswahl im Korpus der Register-Seiten (Getter in server/lib/fiaon-global-seo.ts).
  businessArtikelSetzenFuerPruefung([]);
  const ohne = seitenHtml("/business/us-pflichten") ?? "";
  const startOhne = seitenHtml("/start");
  ok(ohne.length > 5000 && !ohne.includes(REDAKTION_WORTE.de.aktuellThema), "Ohne Beiträge (keine Datenbank): Der Vorab-Text trägt trotzdem „Aktuell zum Thema“");
  businessArtikelSetzenFuerPruefung(LISTE);
  ok(seitenHtml("/start") === startOhne, "/start: Das Vorab-HTML ändert sich mit der Liste der Redaktion (muss Byte für Byte gleich bleiben)");
  const html = seitenHtml("/business/us-pflichten") ?? "";
  const teil = teilMit(html, REDAKTION_WORTE.de.aktuellThema);
  ok(!!teil && ["p-1099", "p-5472", "p-annual"].every((s) => teil.includes(`href="${businessArtikelPfad(s, "de")}"`)), "/business/us-pflichten: Vorab-HTML ohne „Aktuell zum Thema“ mit den drei Links");
  ok(teil.includes(escHtml(nach("p-1099").titel)), "/business/us-pflichten: Ankertext ist nicht der Titel des Beitrags");
  ok(!(seitenHtml("/business/wissen") ?? "").includes(`<h2>${REDAKTION_WORTE.de.aktuellThema}</h2>`) && redaktionFuerSeite(globalSeite("/business/wissen")!) === null, "/business/wissen: Die Übersicht trägt zusätzlich „Aktuell zum Thema“");
  ok(teilMit(seitenHtml("/business/presse") ?? "", REDAKTION_WORTE.de.aktuellRedaktion).includes(`href="${businessArtikelPfad("p-1099", "de")}"`), "/business/presse: „Aktuell aus der Redaktion“ fehlt im Vorab-HTML");
  const enHtml = seitenHtml("/en/business/us-compliance") ?? "";
  ok(teilMit(enHtml, REDAKTION_WORTE.en.aktuellThema).includes(`href="/en/business/knowledge/en-g-1"`), "/en/business/us-compliance: „Latest on this topic“ mit dem englischen Beitrag fehlt");
  { const h = seitenHtml("/en/business/us-business-bank-account") ?? ""; ok(!h.includes(`<h2>${REDAKTION_WORTE.en.aktuellThema}</h2>`) && teilMit(h, REDAKTION_WORTE.en.aktuellRedaktion).includes("/en/business/knowledge/en-g-1"), "/en/business/us-business-bank-account: Vorab-HTML nennt den Block falsch (ohne Treffer: „Latest from the editorial team“)"); }
  for (const pfad of ["/business/aus-oesterreich", "/en/business/from-austria"]) {
    const h = seitenHtml(pfad) ?? "";
    ok(!OESTERREICH_REGEL.muster.test(h), `${pfad}: Vorab-HTML nennt „${h.match(OESTERREICH_REGEL.muster)?.[0]}“`);
    ok(!h.includes("f-sba") && !h.includes("f-ch") && !h.includes("k-cdd"), `${pfad}: Beitrag über Konto/Kredit/Finanzierung im Vorab-HTML der Österreich-Seite`);
  }
  ok(!(seitenHtml("/business/us-geschaeftskonto") ?? "").includes("/business/wissen/f-ch"), "/business/us-geschaeftskonto: Schweiz-Beitrag im Vorab-HTML");
  // Jede deutsche Register-Seite (außer der Übersicht) trägt den Block im Vorab-HTML.
  let vorab = 0;
  for (const g of DE_SEITEN.filter((x) => x.art !== "hub")) { const h = seitenHtml(g.pfad) ?? ""; const da = h.includes(`<h2>${REDAKTION_WORTE.de.aktuellThema}</h2>`) || h.includes(`<h2>${REDAKTION_WORTE.de.aktuellRedaktion}</h2>`); ok(da, `${g.pfad}: kein Redaktions-Block im Vorab-HTML`); if (da) vorab++; }
  // Datenblock für den Browser (Einbau in seitenHtml steht aus — hier die Funktion selbst).
  const daten = jsonBlock(redaktionDatenBlock("/business/us-pflichten"), "fiaon-redaktion-daten");
  ok(daten?.pfad === "/business/us-pflichten" && daten.art === "thema" && daten.beitraege.map((x: any) => x.slug).join(",") === "p-1099,p-5472,p-annual" && daten.beitraege.every((x: any) => x.titel && x.erschienen && x.sprache === "de"), "redaktionDatenBlock: Daten weichen vom Vorab-HTML ab");
  ok(redaktionDatenBlock("/business/wissen") === "" && redaktionDatenBlock("/gibt-es-nicht") === "", "redaktionDatenBlock: liefert Daten für die Übersicht oder eine fremde Adresse");
  // Nachprüfung 25.11.: Kein passender Beitrag → trotzdem ein Block (art null, leer) — der Browser fragt dann nicht nach.
  {
    businessArtikelSetzenFuerPruefung(LISTE.filter((a) => a.slug !== "en-g-1"));
    const leer = jsonBlock(redaktionDatenBlock("/en/business/us-compliance"), "fiaon-redaktion-daten");
    ok(leer && leer.pfad === "/en/business/us-compliance" && leer.art === null && Array.isArray(leer.beitraege) && leer.beitraege.length === 0, "redaktionDatenBlock: ohne passenden Beitrag kein endgültiger Block (art null) — der Browser fragte bei jedem Aufruf nach");
    businessArtikelSetzenFuerPruefung(null);
    ok(!businessArtikelGeladen() && redaktionDatenBlock("/business/us-pflichten") === "", "redaktionDatenBlock: Liste nie geladen, trotzdem ein Block (der Browser hielte „nichts“ für endgültig)");
    businessArtikelSetzenFuerPruefung([]);
    ok(businessArtikelGeladen() && jsonBlock(redaktionDatenBlock("/business/us-pflichten"), "fiaon-redaktion-daten")?.art === null, "redaktionDatenBlock: leere, aber geladene Liste ergibt keinen leeren Block");
    businessArtikelSetzenFuerPruefung(LISTE);
  }
  {
    businessArtikelSetzenFuerPruefung([...LISTE, b("p-boese", "Form 1099 </script><script>x()</script> prüfen", "2026-11-24", ["1099"])]);
    const blk = redaktionDatenBlock("/business/us-pflichten");
    ok(blk.indexOf("</script>") === blk.length - "</script>".length && jsonBlock(blk, "fiaon-redaktion-daten")?.beitraege?.[0]?.titel?.includes("</script>"), "redaktionDatenBlock: ein Titel mit </script> bricht aus dem Datenblock aus");
    businessArtikelSetzenFuerPruefung(LISTE);
  }
  // Browser: derselbe Block, erst aus dem Datenblock, sonst aus der Liste.
  const quelle = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/global-seite.tsx"), "utf8");
  ok(quelle.includes('getElementById("fiaon-redaktion-daten")') && quelle.includes("aktuellZumThema(liste, { pfad: s.pfad, sprache: sp, land })") && quelle.includes('id="redaktion-thema"'), "global-seite.tsx: „Aktuell zum Thema“ fehlt im Browser (Datenblock, Auswahl oder Abschnitt)");
  ok(quelle.includes("j.art === null ? { art: null, beitraege: [] }") && quelle.includes("art: r?.art ?? null, beitraege: r?.beitraege ?? []"), "global-seite.tsx: Ein leerer Datenblock (art null) gilt nicht als endgültig — der Browser fragte trotzdem nach");
  ok(quelle.includes("if (!r.ok) throw new Error") && quelle.includes("felder=liste&limit=${REDAKTION_LISTE_GRENZE}"), "global-seite.tsx: Fehlerantwort der Liste würde als leere Liste gemerkt, oder nicht die schmale Liste mit der gemeinsamen Grenze");
  console.log(`  ${mitBlock} deutsche Register-Seiten mit Block in der Auswahl, ${vorab} im Vorab-HTML; Zuordnung ${Object.values(THEMEN_SEITEN).flat().length} Einträge`);
}

// ═══ A6 b — „VERWANDTE BEITRÄGE“ ══════════════════════════════════════════════════════════════════════════════════════════
abschnitt("A6 b · Verwandte Beiträge");
{
  // Länder- und Geld-Titel der erfundenen Liste — von Hand, unabhängig von der Regel im Code (der Abgleich steht gleich darunter).
  const LAND = new Set(["f-ch", "fb-de-4"]);
  const GELD = new Set(["f-sba", "k-cdd", "f-ch", "fb-de-1", "fb-de-2", "fb-de-3", "fb-de-4", "fb-en-1"]);
  for (const a of LISTE) ok(istLaenderBeitrag(a) === LAND.has(a.slug) && istGeldBeitrag(a) === GELD.has(a.slug), `${a.slug}: Länder-/Geld-Erkennung weicht von der Erwartung ab`);
  // Länderregel in beide Richtungen: Ist der Beitrag selbst Land + Geld, kein weiterer Geld-Titel; sonst bringt das Paar Land und Geld nie zusammen.
  const paarOk = (a: BusinessArtikel, x: BusinessArtikel) => (LAND.has(a.slug) && GELD.has(a.slug)) ? !GELD.has(x.slug)
    : !((LAND.has(a.slug) || LAND.has(x.slug)) && (GELD.has(a.slug) || GELD.has(x.slug)));
  for (const a of LISTE) {
    const v = verwandteBeitraege(a, LISTE, 3);
    const erlaubt = LISTE.filter((x) => x.slug !== a.slug && x.sprache === a.sprache && istFirmenbonitaet(x) === istFirmenbonitaet(a) && paarOk(a, x)).length;
    ok(v.length === Math.min(3, erlaubt), `${a.slug}: ${v.length} verwandte Beiträge (erwartet ${Math.min(3, erlaubt)})`);
    ok(v.every((x) => x.slug !== a.slug && x.sprache === a.sprache && istFirmenbonitaet(x) === istFirmenbonitaet(a)), `${a.slug}: verwandter Beitrag aus anderer Sprache, anderer Gruppe oder er selbst`);
    ok(v.every((x) => paarOk(a, x)), `${a.slug}: Länderregel verletzt — Österreich/Schweiz und Konto/Karte/Finanzierung auf einer Seite (${v.map((x) => x.slug).join(",")})`);
    ok(a.slug === "f-ch" || !v.some((x) => x.slug === "f-ch"), `${a.slug}: Schweiz-Beitrag mit Geld-Titel als verwandt`);
    ok(JSON.stringify(verwandteBeitraege(a, [...LISTE].reverse(), 3).map((x) => x.slug)) === JSON.stringify(v.map((x) => x.slug)), `${a.slug}: Ergebnis hängt von der Reihenfolge der Liste ab`);
  }
  const v1 = verwandteBeitraege(nach("p-1099"), DE, 3).map((x) => x.slug);
  ok(v1.every((s) => redaktionsThema(nach(s)).stark.includes("pflichten")), `p-1099: verwandt sollten Pflichten-Beiträge sein — ist ${v1.join(",")}`);
  // Vorab-HTML eines Beitrags (derselbe Weg wie businessArtikelHtml, ohne Datenbank).
  const html = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("p-1099")), DE, LISTE);
  const teil = teilMit(html, REDAKTION_WORTE.de.verwandt);
  ok(!!teil && v1.every((s) => teil.includes(`href="${businessArtikelPfad(s, "de")}"`)), "Beitrag: „Verwandte Beiträge“ fehlt im Vorab-HTML oder nennt andere Links");
  const daten = jsonBlock(html, "fiaon-artikel-daten");
  ok(daten?.ok && daten.artikel?.slug === "p-1099" && JSON.stringify(daten.verwandt?.map((x: any) => x.slug)) === JSON.stringify(v1), "Beitrag: Artikeldaten ohne dieselben verwandten Beiträge (der Browser zeigte andere)");
  ok(!html.includes("p-1099\"") || !teil.includes(`href="${businessArtikelPfad("p-1099", "de")}"`), "Beitrag: verweist auf sich selbst");
  const quelle = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/global-seite.tsx"), "utf8");
  ok(quelle.includes('id="redaktion-verwandt"') && quelle.includes("verwandteBeitraege(alsEintrag(a, asp), liste, 3)") && quelle.includes("j.verwandt"), "global-seite.tsx: „Verwandte Beiträge“ fehlt im Browser");
}

// ═══ A6 c — „WEITERLESEN“ NACH THEMA ══════════════════════════════════════════════════════════════════════════════════════
abschnitt("A6 c · Weiterlesen nach Thema");
{
  const saetze = new Set<string>();
  for (const a of LISTE) {
    const w = weiterlesenFuer(a);
    saetze.add(w.join(","));
    ok(w.length === 4 && new Set(w).size === 4, `${a.slug}: „Weiterlesen“ hat nicht vier verschiedene Seiten`);
    for (const p of w) {
      const g = globalSeite(p);
      ok(!!g && (g.sprache ?? "de") === a.sprache, `${a.slug}: Weiterlesen ${p} ist keine Register-Seite in der Sprache des Beitrags`);
    }
  }
  ok(saetze.size >= 6, `„Weiterlesen“: nur ${saetze.size} verschiedene Zusammenstellungen — es sollte nach Thema wechseln`);
  ok(JSON.stringify(weiterlesenFuer(nach("p-1099"))) === JSON.stringify(THEMEN_SEITEN.pflichten.slice(0, 4)), "p-1099: Weiterlesen ist nicht das Pflichten-Thema");
  ok(JSON.stringify(weiterlesenFuer(nach("en-g-1"))) === JSON.stringify(THEMEN_SEITEN.pflichten.slice(0, 4).map(globalEnPfad)), "en-g-1: Weiterlesen nicht englisch oder nicht nach Thema");
  ok(JSON.stringify(weiterlesenFuer(nach("fb-de-2"))) === JSON.stringify(THEMEN_SEITEN.firmenbonitaet.slice(0, 4)), "Firmenbonität: Weiterlesen nicht die eigene Gruppe");
  for (const s of ["f-ch", "fb-de-4"]) {
    const w = weiterlesenFuer(nach(s));
    ok(w[0] === "/business/aus-der-schweiz" || w[0] === "/business/aus-oesterreich", `${s}: Weiterlesen beginnt nicht mit der Länderseite`);
    ok(!w.some((p) => /geschaeftskonto|firmenkarten|business-credit|finanzier|sba|bonitaet/.test(p)), `${s}: Beitrag über Österreich/Schweiz verweist auf Konto, Karte oder Finanzierung (${w.join(", ")})`);
  }
  ok(weiterlesenFuer(nach("fb-de-4")).includes("/business/aus-oesterreich") && weiterlesenFuer(nach("fb-de-4")).includes("/business/aus-der-schweiz"), "fb-de-4 (beide Länder): nicht beide Länderseiten im Weiterlesen");
  // Die zehn neuen Ratgeber (FG · 57–66) stehen in einem „Weiterlesen“.
  const ziele = new Set(Object.values(THEMEN_SEITEN).flatMap((p) => p.slice(0, 4)));
  for (const g of DE_SEITEN.filter((x) => /^FG · (5[7-9]|6[0-6])$/.test(x.kennung))) ok(ziele.has(g.pfad), `${g.kennung} ${g.pfad}: in keinem „Weiterlesen“`);
  // Vorab-HTML des Beitrags
  const html = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("s-itin")), DE, LISTE);
  const teil = teilMit(html, "Weiterlesen");
  ok(weiterlesenFuer(nach("s-itin")).every((p) => teil.includes(`href="${p}"`)), "s-itin: Vorab-HTML zeigt nicht das „Weiterlesen“ des Themas");
  const quelle = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/global-seite.tsx"), "utf8");
  ok(quelle.includes("weiterlesenFuer(eintrag, sp)"), "global-seite.tsx: Weiterlesen im Browser nicht nach Thema");
}

// ═══ A6 e — SPRACHPAAR ═════════════════════════════════════════════════════════════════════════════════════════════════════
abschnitt("A6 e · Sprachpaar (hreflang) aus schwester_slug");
{
  const de = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("fb-de-1")), DE, LISTE);
  const en = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("fb-en-1")), EN, LISTE);
  const deUrl = "https://fiaon.com/business/wissen/fb-de-1"; const enUrl = "https://fiaon.com/en/business/knowledge/fb-en-1";
  for (const [h, wo] of [[de, "DE"], [en, "EN"]] as const) {
    ok(h.includes(`<link rel="alternate" hreflang="de" href="${deUrl}" />`) && h.includes(`<link rel="alternate" hreflang="en" href="${enUrl}" />`) && h.includes(`<link rel="alternate" hreflang="x-default" href="${enUrl}" />`), `${wo}: hreflang-Paar fehlt im Kopf (E-700: x-default zeigt in der Business-Welt auf die englische Fassung)`);
  }
  const artikelDe = ldVon(de).find((x) => x?.["@type"] === "Article");
  const artikelEn = ldVon(en).find((x) => x?.["@type"] === "Article");
  ok(artikelDe?.workTranslation?.["@id"] === `${enUrl}#seite` && !artikelDe?.translationOfWork, "DE: Datenblock ohne workTranslation auf die englische Fassung");
  ok(artikelEn?.translationOfWork?.["@id"] === `${deUrl}#seite` && !artikelEn?.workTranslation, "EN: Datenblock ohne translationOfWork auf die deutsche Fassung");
  ok(jsonBlock(de, "fiaon-artikel-daten")?.schwester?.pfad === "/en/business/knowledge/fb-en-1", "DE: Artikeldaten ohne Schwester");
  // Nur gegenseitig: fb-de-5 zeigt auf fb-en-9, das zeigt aber auf fb-de-2 → kein Paar.
  const halb = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("fb-de-5")), DE, LISTE);
  ok(!halb.includes('hreflang="en"') && !ldVon(halb).find((x) => x?.["@type"] === "Article")?.workTranslation && jsonBlock(halb, "fiaon-artikel-daten")?.schwester === null, "Einseitige Schwester: trotzdem ein Sprachpaar ausgegeben");
  const ohne = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("p-1099")), DE, LISTE);
  ok(!/hreflang=/.test(ohne), "Beitrag ohne Schwester: hreflang im Kopf");
  // Spalte fehlt (frische Datenbank): kein Fehler, kein Paar.
  const ohneSpalte = zeileVon(nach("fb-de-1")) as Record<string, unknown>; delete ohneSpalte.schwester_slug;
  ok(!/hreflang=/.test(businessArtikelVorab(indexHtml() ?? "", ohneSpalte, DE, LISTE)), "Ohne Spalte schwester_slug: trotzdem hreflang");
  const liste = fs.readFileSync(path.join(WURZEL, "server/lib/fiaon-business-artikel-liste.ts"), "utf8");
  // Nachprüfung 25.11.: Die Spalte wird angelegt (ensure-Muster, hinter der DDL-Wache) und direkt gelesen — nicht mehr über to_jsonb der ganzen Zeile.
  const ensure = fs.readFileSync(path.join(WURZEL, "server/lib/fiaon-ratgeber-redaktion.ts"), "utf8");
  ok(ensure.includes("ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS schwester_slug TEXT") && liste.includes("ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS schwester_slug TEXT")
    && !liste.includes("to_jsonb(fiaon_ratgeber)") && /schwester_slug FROM \(/.test(liste), "schwester_slug: nicht angelegt (ensureRatgeberTabelle + Liste) oder noch über to_jsonb gelesen");
  ok(liste.includes("PARTITION BY sprache") && liste.includes("nr <= ${REDAKTION_LISTE_GRENZE}") && !/LIMIT 400/.test(liste), "Liste des Servers: nicht dieselbe Grenze je Sprache wie der Browser (REDAKTION_LISTE_GRENZE)");
  // Das Sprachpaar prüft die Schwester direkt in der Tabelle (nicht in der gekappten Liste).
  const seo = fs.readFileSync(path.join(WURZEL, "server/lib/fiaon-ratgeber-seo.ts"), "utf8");
  ok(/SELECT slug, sprache, schwester_slug FROM fiaon_ratgeber\s+WHERE slug = \$\{zeiger\}/.test(seo), "fiaon-ratgeber-seo.ts: Sprachpaar sucht die Schwester nur in der gekappten Liste");
  // Ohne Schwester in den Kandidaten (aus dem Fenster gefallen): kein halbes Paar.
  ok(!/hreflang=/.test(businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("fb-de-1")), DE, [])), "Schwester nicht gefunden: trotzdem hreflang");
  ok(JSON.stringify(schlagworteLesen(JSON.stringify(JSON.stringify(["A", "B"])))) === '["A","B"]' && JSON.stringify(schlagworteLesen(["C"])) === '["C"]' && schlagworteLesen("kaputt").length === 0, "schlagworteLesen: doppelt verpackte oder kaputte Schlagworte falsch gelesen");
}

// ═══ A6 f — FIRMENBONITÄT ALS EIGENE GRUPPE ═══════════════════════════════════════════════════════════════════════════════
abschnitt("A6 f · Firmenbonität als eigene Gruppe");
{
  const g = redaktionGruppen(DE);
  ok(g.firmenbonitaet.map((a) => a.slug).join(",") === "fb-de-1,fb-de-2,fb-de-3,fb-de-4,fb-de-5" && g.aktuell.every((a) => !istFirmenbonitaet(a)) && g.aktuell.length + g.firmenbonitaet.length === DE.length, "redaktionGruppen: Gruppen falsch getrennt");
  const s = businessArtikelGruppen("en");
  ok(s.firmenbonitaet.length === 3 && s.aktuell.map((a) => a.slug).join(",") === "en-g-1", "businessArtikelGruppen(en): Gruppen falsch");
  ok(istFirmenbonitaet({ erschienen: "2026-09-09" }) && !istFirmenbonitaet({ erschienen: "2026-10-15" }), "istFirmenbonitaet: Grenze falsch");
  // Nur Darstellung: kein noindex auf den Beiträgen.
  const h = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("fb-de-2")), DE, LISTE);
  ok(/<meta name="robots" content="index,follow/.test(h), "Firmenbonität: Beitrag nicht mehr index,follow");
  const quelle = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/global-seite.tsx"), "utf8");
  ok(quelle.includes("redaktionGruppen(alleBeitraege)") && quelle.includes('id="redaktion-firmenbonitaet"') && quelle.includes("Wissen · Firmenbonität"), "global-seite.tsx: Firmenbonität nicht als eigene Gruppe in der Übersicht");
}

// ═══ A9 — VERANTWORTLICH UND „ZULETZT GEPRÜFT AM“ ══════════════════════════════════════════════════════════════════════════
abschnitt("A9 · Verantwortlich und Zuletzt geprüft am");
{
  const DE_TEXT = "Verantwortlich für diese Seite: Justin Schwarzott, Gründer und Director der FIAON LTD. Zahlen, Fristen und Gebühren mit Quelle, Stand 25. November 2026. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.";
  const EN_TEXT = "Responsible for this page: Justin Schwarzott, founder and director of FIAON LTD. Figures, deadlines and fees with sources, as of 25 November 2026. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.";
  ok(verantwortlichText("de", "2026-11-25") === DE_TEXT, `Kasten DE weicht vom Anhang 5.1.3 ab: ${verantwortlichText("de", "2026-11-25")}`);
  ok(verantwortlichText("en", "2026-11-25") === EN_TEXT, `Kasten EN weicht vom Anhang 5.1.3 ab: ${verantwortlichText("en", "2026-11-25")}`);
  ok(verantwortlichTeile("de", "2026-11-25").pfad === GRUENDER_PFAD.de && verantwortlichTeile("en", "2026-11-25").pfad === GRUENDER_PFAD.en, "Kasten: Link nicht auf die Personenseite");
  ok(!/korrigier|korrektur|correct/i.test(DE_TEXT + EN_TEXT), "Kasten: Satz zu Korrekturen (den Baustein gibt es noch nicht)");
  ok(!globalSeite("/business/redaktion") && !globalSeite("/en/business/editorial-policy"), "Seite „So arbeitet die Redaktion“ steht schon im Register (kommt später)");
  ok(REDAKTION_WORTE.de.geprueft(redaktionDatum("2026-11-13", "de")) === "Zuletzt geprüft am 13. November 2026" && REDAKTION_WORTE.en.geprueft(redaktionDatum("2026-11-13", "en")) === "Last reviewed on 13 November 2026", "„Zuletzt geprüft am“: Wortlaut oder Datum falsch");
  ok(REDAKTION_WORTE.de.aktualisiert(redaktionDatum("2026-11-13", "de")) === "Aktualisiert am 13. November 2026" && REDAKTION_WORTE.en.aktualisiert(redaktionDatum("2026-11-13", "en")) === "Updated on 13 November 2026", "„Aktualisiert am“: Wortlaut oder Datum falsch");
  ok(REDAKTION_WORTE.en.verantwortlich === "Editorial responsibility" && REDAKTION_WORTE.de.verantwortlich === "Verantwortlich", "Überschrift des Kastens: EN nicht „Editorial responsibility“ (oder DE nicht „Verantwortlich“)");
  // Ohne Quellen kein „mit Quelle“ (Nachprüfung 25.11.: die Beiträge zur Firmenbonität haben keine Quellen).
  ok(verantwortlichText("de", "2026-11-25", false) === "Verantwortlich für diese Seite: Justin Schwarzott, Gründer und Director der FIAON LTD. Stand 25. November 2026. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.", `Kasten DE ohne Quellen: ${verantwortlichText("de", "2026-11-25", false)}`);
  ok(verantwortlichText("en", "2026-11-25", false) === "Responsible for this page: Justin Schwarzott, founder and director of FIAON LTD. As of 25 November 2026. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.", `Kasten EN ohne Quellen: ${verantwortlichText("en", "2026-11-25", false)}`);
  ok(redaktionQuellen("Text.\n\n## Quellen\n\n- [IRS](https://www.irs.gov/a)\n- [FinCEN](https://www.fincen.gov)").length === 2 && redaktionQuellen("Text.\n\n## Sources\n\n- [IRS](https://www.irs.gov)").length === 1
    && redaktionQuellen("Text mit [Link](https://example.com) ohne Abschnitt.").length === 0 && redaktionQuellen("## Quellen\n\nkeine Links").length === 0 && redaktionQuellen(null).length === 0, "redaktionQuellen: Quellen falsch erkannt");
  // Vorab-HTML: jeder Ratgeber (Art „wissen“) trägt den Kasten mit seinem Stand; andere Seiten nicht.
  let mitKasten = 0;
  for (const g of REGISTER) {
    const sp = g.pfad.startsWith("/en/") ? "en" : "de";
    const h = seitenHtml(g.pfad) ?? "";
    const da = h.includes(`<h2>${REDAKTION_WORTE[sp].verantwortlich}</h2>`) && h.includes(escHtml(verantwortlichTeile(sp, g.stand, !!g.quellen?.length).nach)) && h.includes(`href="${GRUENDER_PFAD[sp]}"`);
    // „Zuletzt geprüft am“ direkt unter der Überschrift — in der echten Ausgabe von seitenHtml (Nachprüfung 25.11.).
    const zeile = `</h1><p>${escHtml(REDAKTION_WORTE[sp].geprueft(redaktionDatum(g.stand, sp)))}</p>`;
    if (g.art === "wissen") {
      ok(da, `${g.pfad}: Kasten „Verantwortlich“ fehlt im Vorab-HTML (oder Stand/Link falsch)`); if (da) mitKasten++;
      ok(h.includes(zeile) && h.split(REDAKTION_WORTE[sp].geprueft("")).length === 2, `${g.pfad}: „${REDAKTION_WORTE[sp].geprueft("…")}“ steht nicht (genau einmal) unter der H1 im Vorab-HTML`);
    } else {
      ok(!h.includes(`<h2>${REDAKTION_WORTE[sp].verantwortlich}</h2>`), `${g.pfad}: Kasten „Verantwortlich“ auf einer Seite, die kein Ratgeber ist`);
      ok(!h.includes(REDAKTION_WORTE[sp].geprueft("")), `${g.pfad}: „Zuletzt geprüft am“ auf einer Seite, die kein Ratgeber ist`);
    }
  }
  // Beitrag der Redaktion: oben „Aktualisiert am“ (nicht „Zuletzt geprüft am“ — die Faktenprobe aus B5 läuft noch nicht), unten der Kasten.
  const de = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("p-5472"), { updated_at: new Date("2026-11-24T09:00:00Z") }), DE, LISTE);
  ok(de.includes("<p>Aktualisiert am 24. November 2026</p>") && de.indexOf("Aktualisiert am") < de.indexOf(">Abschnitt</h2>") && !de.includes("Zuletzt geprüft am"), "Beitrag DE: „Aktualisiert am“ fehlt oben (oder es steht „Zuletzt geprüft am“)");
  ok(teilMit(de, "Verantwortlich").includes(escHtml(verantwortlichTeile("de", "2026-11-24").nach)) && teilMit(de, "Verantwortlich").includes('href="/justin-schwarzott"'), "Beitrag DE: Kasten „Verantwortlich“ fehlt oder ohne Link");
  const en = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach("en-g-1")), EN, LISTE);
  ok(en.includes("<p>Updated on 20 November 2026</p>") && !en.includes("Last reviewed on") && teilMit(en, REDAKTION_WORTE.en.verantwortlich).includes('href="/en/justin-schwarzott"'), "Beitrag EN: „Updated on“ oder Kasten fehlt");
  // Beitrag ohne Quellen (wie die Firmenbonität): kein „mit Quelle“ / “with sources” — weder im Vorab-HTML noch im Browser.
  for (const [slug, liste, sp] of [["fb-de-2", DE, "de"], ["fb-en-9", EN, "en"]] as const) {
    const h = businessArtikelVorab(indexHtml() ?? "", zeileVon(nach(slug), { inhalt: "Einleitung.\n\n## Abschnitt\n\nText ohne Belege.", quelle: "hand" }), liste, LISTE);
    const kasten = teilMit(h, REDAKTION_WORTE[sp].verantwortlich);
    ok(!!kasten && !/mit Quelle|with sources/.test(kasten) && kasten.includes(escHtml(verantwortlichTeile(sp, "2026-09-09", false).nach)), `${slug}: Beitrag ohne Quellen verspricht im Kasten „mit Quelle“ / “with sources”`);
  }
  ok(teilMit(de, "Verantwortlich").includes("mit Quelle"), "Beitrag mit Quellen: Kasten ohne „mit Quelle“");
  const quelle = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/global-seite.tsx"), "utf8");
  ok(quelle.includes('s.art === "wissen" && <Verantwortlich') && quelle.includes("rw.geprueft(datumIn(s.stand, sp))") && quelle.includes("verantwortlichTeile(sp, stand, mitQuellen)"), "global-seite.tsx: Kasten oder „Zuletzt geprüft am“ fehlt im Browser");
  ok(quelle.includes("redaktion ? rw.aktualisiert(datumIn(s.stand, sp)) : rw.geprueft(datumIn(s.stand, sp))") && quelle.includes("mitQuellen={!!s.quellen?.length}") && quelle.includes("const quellen = redaktionQuellen(a.inhalt)"), "global-seite.tsx: Beitrag der Redaktion sagt „Zuletzt geprüft am“, oder „mit Quelle“ hängt nicht an den Quellen");
  ok(GLOBAL_SEITE_WOERTER.de.redaktion === REDAKTION_WORTE.de && GLOBAL_SEITE_WOERTER.en.redaktion === REDAKTION_WORTE.en, "i18n/global-seite.ts: Redaktions-Wörter nicht aus der einen Quelle");
  console.log(`  ${mitKasten} Ratgeber mit Kasten im Vorab-HTML`);
}

// ═══ NACHPRÜFUNG 25.11.2026 — ZWEI PRÜFER ═══════════════════════════════════════════════════════════════════════════════════
abschnitt("Nachprüfung · genaue Treffer, Staaten, Kürzel, $-Muster, echte Ausgabe von seitenHtml");
{
  // Genaue Treffer je Seite: jede Adresse ist eine deutsche Register-Seite (die englische erbt über ihre Schwester).
  for (const p of Object.keys(SEITEN_SCHLUESSEL)) ok(!!globalSeite(p) && !p.startsWith("/en/") && globalSeite(p)!.art !== "hub", `SEITEN_SCHLUESSEL: ${p} ist keine deutsche Register-Seite`);
  // Erfundene Titel nach dem Muster der echten Fälle (BOI, Delaware, Florida): Das Oberthema darf den genauen Treffer nicht schlagen.
  const N: BusinessArtikel[] = [
    b("n-1099", "1099-Meldung 2027: Was Gründer neu einplanen", "2026-11-23", ["1099-NEC", "US-Pflichten", "Form 5472"]),
    b("n-7004", "Form 7004: Die Verlängerung richtig stellen", "2026-11-21", ["Form 7004", "Form 5472", "US-Pflichten"]),
    b("n-cdd", "CDD-Regel: Eigentümerdaten fürs US-Konto", "2026-11-17", ["CDD", "US-Pflichten"]),
    b("n-fl-series", "Florida Series LLC: Was vor der ersten Serie zu klären ist", "2026-11-15", ["Florida", "Series LLC", "US-Firmengründung"]),
    b("n-de-annual", "Annual Report der Delaware Corporation: Was sich ändert", "2026-11-13", ["Delaware", "Annual Report", "US-Pflichten", "Form 5472"]),
    b("n-irs", "Steuerzahlungen der US-Firma: Der neue Weg zum IRS", "2026-11-09", ["IRS", "US-Pflichten", "Form 5472"]),
    b("n-de-tax", "Jahressteuer der Delaware LLC: Was bis Juni einzuplanen ist", "2026-10-21", ["Delaware", "Franchise Tax", "US-Pflichten"]),
    b("n-fl-date", "Effective Date der Florida LLC: Warum der Januar zählt", "2026-10-20", ["Florida", "Effective Date", "US-Firmengründung"]),
    b("n-iris", "IRIS statt FIRE: Was vor der 1099-Saison umzustellen ist", "2026-10-19", ["IRIS", "1099", "US-Pflichten", "Form 5472"]),
    b("n-boi-aus", "Wirtschaftlich Berechtigte beim US-Konto: Was die BOI-Ausnahme ändert", "2026-10-16", ["BOI", "CDD", "US-Pflichten"]),
    b("n-boi", "BOI Report für US-LLC: Was noch zu melden ist", "2026-10-15", ["BOI Report", "FinCEN", "US-Pflichten"]),
    b("n-visa", "Visa Business Card für die US-LLC: Was der Antrag verlangt", "2026-11-01", ["Firmenkarte", "Visa"]),
  ];
  const slugs = (r: { beitraege: { slug: string }[] } | null) => (r?.beitraege ?? []).map((a) => a.slug);
  const boi = slugs(aktuellZumThema(N, { pfad: "/business/wissen/boi-meldung", sprache: "de", land: "DE" }));
  ok(boi[0] === "n-boi-aus" && boi[1] === "n-boi", `/business/wissen/boi-meldung: die beiden BOI-Beiträge stehen nicht vorn — ist ${boi.join(",")}`);
  const dft = slugs(aktuellZumThema(N, { pfad: "/business/wissen/delaware-franchise-tax", sprache: "de", land: "DE" }));
  ok(dft[0] === "n-de-annual" && dft[1] === "n-de-tax" && !dft.some((x) => x.startsWith("n-fl")), `/business/wissen/delaware-franchise-tax: Delaware-Beiträge nicht vorn (oder Florida dabei) — ist ${dft.join(",")}`);
  const del = slugs(aktuellZumThema(N, { pfad: "/business/delaware", sprache: "de", land: "DE" }));
  ok(del[0] === "n-de-annual" && del[1] === "n-de-tax" && !del.some((x) => x.startsWith("n-fl")), `/business/delaware: ist ${del.join(",")}`);
  const fl = slugs(aktuellZumThema(N, { pfad: "/business/florida", sprache: "de", land: "DE" }));
  ok(fl[0] === "n-fl-series" && fl[1] === "n-fl-date" && !fl.some((x) => x.startsWith("n-de-")), `/business/florida: ist ${fl.join(",")}`);
  const wy = slugs(aktuellZumThema(N, { pfad: "/business/wyoming", sprache: "de", land: "DE" }));
  ok(wy.length === 3 && !wy.some((x) => /^n-(fl|de)-/.test(x)), `/business/wyoming: Beitrag über einen anderen Bundesstaat — ist ${wy.join(",")}`);
  const f5472 = slugs(aktuellZumThema(N, { pfad: "/business/wissen/form-5472", sprache: "de", land: "DE" }));
  ok(f5472[0] === "n-7004", `/business/wissen/form-5472: Form 7004 steht nicht vorn — ist ${f5472.join(",")}`);
  // Englisch erbt das Stichwort der deutschen Schwester.
  const enN = N.map((a) => ({ ...a, sprache: "en" as const, slug: `${a.slug}-en` }));
  ok(slugs(aktuellZumThema(enN, { pfad: globalEnPfad("/business/wissen/boi-meldung"), sprache: "en", land: "DE" }))[0] === "n-boi-aus-en", "Englische BOI-Seite: erbt das Stichwort der deutschen Schwester nicht");
  // „Visa“ als Kartenmarke ist kein Visum.
  ok(redaktionsThema(nach("v-e2")).thema === "visum" && redaktionsThema(N.find((a) => a.slug === "n-visa")!).thema !== "visum" && !redaktionsThema(N.find((a) => a.slug === "n-visa")!).stark.includes("visum"), "„Visa Business Card“ gilt als Thema Visum");
  ok(!redaktionsThema(b("x", "Visa-Karte für Gründer der US-LLC", "2026-11-01", [])).stark.includes("visum"), "„Visa-Karte“ gilt als Thema Visum");
  ok(redaktionsThema(b("x3", "Visa for E-2 investors: what applies", "2026-11-01", [], { sprache: "en" })).thema === "visum", "Ein echtes Visum („Visa for E-2 investors“) wird nicht mehr erkannt");
  // Verwandte: Gemeinsame Kürzel schlagen das allgemeine Schlagwort „US-Pflichten“.
  const vBoi = verwandteBeitraege(N.find((a) => a.slug === "n-boi")!, N, 3).map((a) => a.slug);
  ok(vBoi[0] === "n-boi-aus", `BOI Report: Der BOI-Ausnahme-Beitrag steht nicht vorn bei den verwandten — ist ${vBoi.join(",")}`);
  const vDel = verwandteBeitraege(N.find((a) => a.slug === "n-de-tax")!, N, 3).map((a) => a.slug);
  ok(vDel.includes("n-de-annual"), `Delaware-Jahressteuer: Der Delaware-Annual-Report fehlt bei den verwandten — ist ${vDel.join(",")}`);

  // Titel mit Ersetzungsmustern ($', $`, $&, $$): Das Dokument bleibt EIN Dokument (seitenHtml ersetzt über eine Funktion).
  for (const muster of ["$'", "$`", "$&", "$$"]) {
    const titel = `Form 1099: 50 ${muster} je Formular prüfen`;
    businessArtikelSetzenFuerPruefung([b("p-dollar", titel, "2026-11-24", ["1099"]), ...LISTE]);
    const h = seitenHtml("/business/us-pflichten") ?? "";
    const zaehl = (t: string) => h.split(t).length - 1;
    ok(zaehl("</html>") === 1 && zaehl('id="root"') === 1 && zaehl("<title>") === 1 && zaehl('rel="canonical"') === 1 && teilMit(h, REDAKTION_WORTE.de.aktuellThema).includes(`>${escHtml(titel)}</a>`), `Titel mit „${muster}“: Das Vorab-HTML von /business/us-pflichten ist zerstört (doppelter Kopf, doppeltes #root oder verfälschter Titel)`);
    ok(jsonBlock(h, "fiaon-redaktion-daten")?.beitraege?.[0]?.titel === titel, `Titel mit „${muster}“: Datenblock verfälscht`);
  }
  businessArtikelSetzenFuerPruefung(LISTE);

  // Echte Ausgabe von seitenHtml: Datenblock auf jeder Register-Seite (außer der Übersicht), gleich der Auswahl im Vorab-Text.
  let mitDaten = 0;
  for (const g of REGISTER) {
    const h = seitenHtml(g.pfad) ?? "";
    const d = jsonBlock(h, "fiaon-redaktion-daten");
    if (g.art === "hub") { ok(!d, `${g.pfad}: Übersicht trägt einen Datenblock „Aktuell zum Thema“`); continue; }
    const r = redaktionFuerSeite(g);
    ok(d && d.pfad === g.pfad && d.art === (r?.art ?? null) && JSON.stringify(d.beitraege.map((x: any) => x.slug)) === JSON.stringify((r?.beitraege ?? []).map((a) => a.slug)), `${g.pfad}: Datenblock fehlt in seitenHtml oder weicht vom Vorab-Text ab`);
    ok(h.indexOf('id="fiaon-redaktion-daten"') > h.indexOf('<div id="root">') && h.indexOf('id="fiaon-redaktion-daten"') < h.lastIndexOf("</body>"), `${g.pfad}: Datenblock nicht nach #root und vor </body>`);
    if (d) mitDaten++;
  }
  ok(!(seitenHtml("/start") ?? "").includes("fiaon-redaktion-daten") && !(seitenHtml("/") ?? "").includes("fiaon-redaktion-daten"), "/start oder /: trägt einen Datenblock der Redaktion");
  // Feste Texte ohne Ersetzungsmuster: Dann ist der Ersatz über eine Funktion Byte für Byte gleich dem alten (gilt besonders für /start).
  for (const pfad of ["/start", "/", ...REGISTER.map((g) => g.pfad)]) { const h = seitenHtml(pfad) ?? ""; ok(!/\$[$&`']/.test(h), `${pfad}: Vorab-HTML enthält ein $-Muster — der Funktions-Ersatz wäre nicht mehr gleich dem bisherigen Text`); }

  // Übersicht /business/wissen (Übergabe an den Technik-Bauer, korpus in fiaon-seiten-seo.ts): Firmenbonität als eigene Gruppe.
  {
    const h = seitenHtml("/business/wissen") ?? "";
    const fbLinks = DE.filter((a) => istFirmenbonitaet(a)).map((a) => `href="${businessArtikelPfad(a.slug, "de")}"`);
    const aktuellTeil = teilMit(h, REDAKTION_WORTE.de.aktuellRedaktion);
    const fbTeil = teilMit(h, REDAKTION_WORTE.de.firmenbonitaet);
    wartet(!!fbTeil && fbLinks.every((l) => fbTeil.includes(l)) && !fbLinks.some((l) => aktuellTeil.includes(l)),
      "Übersicht /business/wissen (Vorab-HTML): Firmenbonität steht noch unter „Aktuell aus der Redaktion“ — Übergabe an den Technik-Bauer (korpus: businessArtikelGruppen)");
  }

  // Server: Nach einem Fehler höchstens einmal je Minute neu laden — auch wer direkt lädt; die API kennt die schmale Liste.
  const liste = fs.readFileSync(path.join(WURZEL, "server/lib/fiaon-business-artikel-liste.ts"), "utf8");
  ok(/export async function businessArtikelLaden\(\)[\s\S]{0,400}if \(Date\.now\(\) - fehlerUm < 60_000\) return liste;/.test(liste), "businessArtikelLaden: lädt nach einem Fehler bei jedem direkten Aufruf neu");
  const api = fs.readFileSync(path.join(WURZEL, "server/routes/fiaon-ratgeber.ts"), "utf8");
  ok(api.includes('req.query.felder === "liste"') && api.includes("schmal ? REDAKTION_LISTE_GRENZE : 200") && !/SELECT \* FROM fiaon_ratgeber\s+WHERE status = 'veroeffentlicht'\s+AND \(\$\{kat\}/.test(api), "API /api/fiaon/ratgeber: keine schmale Liste, andere Grenze oder noch SELECT * (mit Artikeltext)");
  console.log(`  ${mitDaten} Register-Seiten mit Datenblock in seitenHtml`);
}

// ═══ WORTREGELN, /start ═══════════════════════════════════════════════════════════════════════════════════════════════════
abschnitt("Wortregeln und /start");
{
  const textDe = [...Object.values(REDAKTION_WORTE.de).filter((x): x is string => typeof x === "string"), REDAKTION_WORTE.de.geprueft("13. November 2026"), REDAKTION_WORTE.de.aktualisiert("13. November 2026"), verantwortlichText("de", "2026-11-25"), verantwortlichText("de", "2026-11-25", false), "Wissen · Firmenbonität"].join("\n");
  const textEn = [...Object.values(REDAKTION_WORTE.en).filter((x): x is string => typeof x === "string"), REDAKTION_WORTE.en.geprueft("13 November 2026"), REDAKTION_WORTE.en.aktualisiert("13 November 2026"), verantwortlichText("en", "2026-11-25"), verantwortlichText("en", "2026-11-25", false), "Knowledge · Business credit"].join("\n");
  const fd = globalWortPruefen(textDe);
  ok(fd.length === 0, `Neue Wörter (DE) verletzen die Wortregeln: ${fd.map((x) => x.treffer).join(", ")}`);
  const fe = globalWortPruefenEn(textEn);
  ok(fe.length === 0, `Neue Wörter (EN) verletzen die Wortregeln: ${fe.map((x) => x.treffer).join(", ")}`);
  ok(!/erfolgreich|bis zu|up to|paket|preis|price/i.test(textDe + textEn), "Neue Wörter: „erfolgreich“, „bis zu“, „Paket“ oder „Preis“");
  let startGleich = false;
  try { execFileSync("git", ["diff", "--quiet", "188f7e66", "--", "client/src/pages/start.tsx"], { cwd: WURZEL }); startGleich = true; } catch { startGleich = false; }
  ok(startGleich, "client/src/pages/start.tsx weicht vom Stand 188f7e66 ab");
}

businessArtikelSetzenFuerPruefung([]);
console.log(`\n${pruefungen} Prüfungen, ${fehler.length} Fehler.${offen.length ? ` ${offen.length} offen (Übergabe an andere Bauer, siehe „OFFEN“ oben).` : ""}`);
process.exit(fehler.length ? 1 : 0);
