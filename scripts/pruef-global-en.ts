// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DIE ENGLISCHEN UNTERSEITEN VON FIAON GLOBAL (24.09.2026, E-234)
//
// Jede englische Seite in shared/fiaon-global-seiten/en/ ist die Übersetzung
// GENAU einer deutschen Seite (schwester). Dieser Prüfstand hält die beiden
// gleich gebaut und die englische sauber:
//
//   1. Paar: Adresse aus shared/fiaon-global-pfade.ts, gleiche Art, Kennung,
//      Paket, Auftraggeber, Priorität; Stand/Erscheinen als Datum ≤ heute.
//   2. Aufbau: gleich viele Blick-Zeilen, Kennziffern, Fragen, Quellen (dieselben
//      Adressen), Bausteine mit gleichem Typ und GLEICHER id (Anker), gleich viele
//      Absätze, Punkte, Etappen, Zeilen, Spalten, Karten, Einträge.
//   3. Wege: Weiterlesen, Verzeichnis und Karten zeigen auf die englischen
//      Schwestern der deutschen Ziele — nie in die deutsche oder die Privatwelt.
//   4. SEO: Titel ≤ 60 Zeichen und ≤ 580 px mit „— FIAON Global", Beschreibung
//      110–155 Zeichen und ≤ 1000 px.
//   5. Worte: GLOBAL_SCHAERFER_EN + guarantee/advice nur verneint (die VIP-Zahl
//      darf „up to" tragen), keine deutschen Reste (Umlaute, Funktionswörter,
//      „125 $", „2.499 €", „15. April"), Kapital-Satz nur mit Steuersatz, Geld-
//      zurück nur mit Bedingungen.
//      Österreich-Seite: kein „business consultancy“ (E-454, OESTERREICH_REGEL).
//   Hinweise (kein Fehler): amerikanische Schreibweisen, „business card".
//   6. Werkzeuge (E-530, 25.11.2026): Baustein „werkzeug“ mit gleichem `rechner` und gleichem Lead in beiden Sprachen;
//      jedes englische Wort aus dem Werkzeug-Modul (Felder, Optionen, Ergebnisse von Vorgabe und allen Beispielen)
//      läuft durch dieselben Wortregeln — auf der Seite, die es trägt, und für jedes Modul im Verzeichnis.
//
// Aufruf: npx tsx scripts/pruef-global-en.ts [datei …]   (ohne Datei: alle)
//         Exit 1 bei Fehlern.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import type { GlobalBlock, GlobalSeite } from "../shared/fiaon-global-seiten/typen";
import { GLOBAL_EN_PFADE, globalEnPfad as registerEnPfad } from "../shared/fiaon-global-pfade";
// E-530 Korb A Teil 2 (25.11.2026): Register-Seiten verlinken die Personenseite des Gründers (A3) — ihr Sprachpaar steht in
// shared/fiaon-gruender.ts, nicht im Register. Sonst gilt die Adressliste des Registers.
import { GRUENDER_PFAD } from "../shared/fiaon-gruender";
import { presseDatei } from "../shared/fiaon-presse-dateien";
const globalEnPfad = (p: string): string => (p === GRUENDER_PFAD.de ? GRUENDER_PFAD.en : registerEnPfad(p));
import { GLOBAL_GELD_ZURUECK, GLOBAL_KAPITAL_FREI, globalKapital } from "../shared/fiaon-global";
import { globalWortPruefenEn, istOesterreichSeite, OESTERREICH_REGEL } from "../shared/fiaon-global-wortregeln";
import { titelPixel, beschreibungPixel, TITEL_MAX_PX, BESCHREIBUNG_MAX_PX } from "../shared/fiaon-pixel";
// E-530: die Werkzeuge der Ratgeber — ihre englischen Wörter stehen im Modul, nicht im Register.
import { werkzeugKeys, werkzeugTexte } from "../shared/fiaon-global-seiten/werkzeuge";

const WURZEL = path.resolve(import.meta.dirname, "..");
const HEUTE = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
const VIP = `${globalKapital("global_vip", "en").bisZu} ${globalKapital("global_vip", "en").wert}`;

let fehler = 0; let geprueft = 0;
const hinweise: string[] = [];
const ok = (b: boolean, was: string) => { geprueft++; if (!b) { fehler++; console.log(`  FEHLER  ${was}`); } };

// Die deutschen Seiten — direkt aus den Dateien, nicht über index.ts (das lädt die englischen mit).
const { LEISTUNGEN } = await import("../shared/fiaon-global-seiten/leistungen");
const { KOSTEN } = await import("../shared/fiaon-global-seiten/kosten");
const { PREISE_UND_ABLAUF } = await import("../shared/fiaon-global-seiten/preise");
const { ZIELGRUPPEN } = await import("../shared/fiaon-global-seiten/zielgruppen");
const { STAATEN } = await import("../shared/fiaon-global-seiten/staaten");
const { WISSEN } = await import("../shared/fiaon-global-seiten/wissen");
const { WISSEN_GRUENDUNG } = await import("../shared/fiaon-global-seiten/wissen-gruendung");
const { WISSEN_KONTO_KARTEN } = await import("../shared/fiaon-global-seiten/wissen-konto-karten");
const { WISSEN_FINANZIERUNG } = await import("../shared/fiaon-global-seiten/wissen-finanzierung");
const { WISSEN_E439, AUS_OESTERREICH_SEITE, WAS_IST_FIAON_GLOBAL_SEITE } = await import("../shared/fiaon-global-seiten/wissen-e439");
// 23.12.2026 (E-629): vier neue Ratgeber.
const { WISSEN_E629 } = await import("../shared/fiaon-global-seiten/wissen-e629");
// 01.01.2027 (E-698): vier Ratgeber zum neuen Jahr.
const { WISSEN_E698 } = await import("../shared/fiaon-global-seiten/wissen-e698");
// 01.01.2027 (E-700): Handelsregister USA und Geschäft in den USA eröffnen.
const { WISSEN_E700 } = await import("../shared/fiaon-global-seiten/wissen-e700");
// E-530 (25.11.2026): die zehn Ratgeber mit Werkzeug — sonst ist ihre deutsche Schwester „keine deutsche Registerseite“.
const { WISSEN_E530 } = await import("../shared/fiaon-global-seiten/wissen-e530");
// E-530 Korb A2 (A8, 25.11.2026): Übersicht der Werkzeuge und Datenseite Gebühren und Fristen 2027.
const { E530_A2_WERKZEUGE } = await import("../shared/fiaon-global-seiten/e530-a2-werkzeuge");
const { PARTNER_SEITE } = await import("../shared/fiaon-global-seiten/partner");
const { PRIVAT_SEITE } = await import("../shared/fiaon-global-seiten/privat");
// 25.11.2026 (E-532): die Vertrauens-Seiten (Erfahrungen, Mandate und Referenzen, Presse).
const { VERTRAUEN_E532 } = await import("../shared/fiaon-global-seiten/vertrauen-e532");
const DEUTSCH: GlobalSeite[] = [...LEISTUNGEN, ...KOSTEN, ...PREISE_UND_ABLAUF, ...ZIELGRUPPEN, PRIVAT_SEITE, ...STAATEN, ...WISSEN, ...WISSEN_GRUENDUNG, ...WISSEN_KONTO_KARTEN, ...WISSEN_FINANZIERUNG, ...WISSEN_E439, ...WISSEN_E530, ...E530_A2_WERKZEUGE, ...WISSEN_E629, ...WISSEN_E698, ...WISSEN_E700, AUS_OESTERREICH_SEITE, WAS_IST_FIAON_GLOBAL_SEITE, PARTNER_SEITE, ...VERTRAUEN_E532];
const DE = new Map(DEUTSCH.map((s) => [s.pfad, s]));

// Die englischen Seiten: aus den genannten Dateien oder aus allen in en/.
const EN_ORDNER = path.join(WURZEL, "shared/fiaon-global-seiten/en");
const dateien = process.argv.slice(2).length
  ? process.argv.slice(2).map((d) => path.resolve(d))
  : fs.readdirSync(EN_ORDNER).filter((d) => d.endsWith(".ts") && d !== "fragen.ts" && d !== "index.ts").map((d) => path.join(EN_ORDNER, d));
const englisch: { datei: string; s: GlobalSeite }[] = [];
for (const d of dateien) {
  const m = await import(pathToFileURL(d).href);
  for (const wert of Object.values(m)) {
    const liste = Array.isArray(wert) ? wert : [wert];
    for (const x of liste) if (x && typeof x === "object" && "pfad" in (x as object) && "bloecke" in (x as object)) englisch.push({ datei: path.relative(WURZEL, d), s: x as GlobalSeite });
  }
}

// ── Hilfen ───────────────────────────────────────────────────────────────────
function texte(wert: unknown, pfad: string, aus: [string, string][]) {
  if (typeof wert === "string") { if (wert.trim()) aus.push([pfad, wert]); return; }
  if (Array.isArray(wert)) { wert.forEach((x, i) => texte(x, `${pfad}[${i}]`, aus)); return; }
  if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) texte(v, `${pfad}.${k}`, aus);
}
const OHNE_TEXT = /\.(pfad|art|stand|erschienen|key|kennung|url|paket|typ|id|auftraggeber|sprache|schwester|rechner)$|\.weiter\[|\.eintraege\[\d+\]\.pfad$/;
const LINK_ERLAUBT = /^\/(en\/business(\/|#|\?|$)|en\/justin-schwarzott$|impressum|datenschutz|cookie-einstellungen)/;
// Deutsche Reste. Erlaubt sind deutsche Fachbegriffe, die der Text bewusst in Klammern/kursiv nennt,
// und Namen (GmbH, Schwarzott, Zefix …) — alles andere mit Umlaut oder deutschem Funktionswort fällt auf.
// E-439: der Pflichtvermerk für Rechnungen (§ 14a Abs. 5 UStG) und die Feststellungserklärung stehen bewusst deutsch da.
const DEUTSCH_ERLAUBT = /\b(Steuerschuldnerschaft des Leistungsempfängers|Feststellungserklärung|Typenvergleich|Hinzurechnungsbesteuerung|Körperschaftsteuer\w*|Gewerbesteuer|Abgabenordnung|Außensteuergesetz|Einkommensteuer\w*|Gesellschaftsvertrag|Handelsregister|Bundesfinanzministerium|Schifflände|Zürich|Aktiengesellschaft|GmbH|UG \(haftungsbeschränkt\)|Österreich|Bürgerliches Gesetzbuch|Finanzamt|Stammkapital|Steuerberater|Betriebsstätte|Ort der Geschäftsleitung|tatsächliche Verwaltung|Kapitalgesellschaft|Personengesellschaft)\b/g;
const DEUTSCHE_WOERTER = /\b(und|oder|nicht|der|die|das|den|dem|des|ein|eine|einer|eines|Ihr|Ihre|Ihren|Ihrem|Ihrer|Sie|wir|uns|mit|für|auf|von|zur|zum|ist|sind|wird|werden|bei|nach|über|auch|wie|dass|sich|kein|keine|Jahr|Seite|Frist)\b/;
const DEUTSCHE_ZAHL = /\b\d[\d.]*(,\d+)? ?(\$|€|US-Dollar|Euro)(?![\w])|\b\d{1,3}(\.\d{3})+ ?(\$|€)|\b\d+,\d+ ?%|\b\d{1,2}\. ?(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b|\b(Januar|Februar|März|Mai|Juni|Juli|Oktober|Dezember)\b/;
const AMERIKANISCH = /\b(organiz\w*|authoriz\w*|recogniz\w*|realiz\w*|analyz\w*|color\w*|favor\w*|behavior\w*|center\w*|advisor\w*|licensed?|license(?! Tax)|fulfill\b|enrollment)\b/i;
// E-530 Einbau-Runde (25.11.2026): Eigennamen und amtliche Bezeichnungen der USA sind keine Schreibfehler — der Staat Colorado,
// „Electronic System for Travel Authorization“ (ESTA) und „Authorization Approved“ (Bestätigung der ESTA), das „Taxpayer Assistance
// Center“ des IRS, die „(State) Business License“ in Nevada; „advisory“ ist auch britisch. Quellentitel prüft der Hinweis nicht
// (amtliche Titel bleiben wörtlich, wie beim deutschen Rest). Vorher gingen echte Funde unter ~50 solchen Hinweisen unter.
const AMERIKANISCH_ERLAUBT = /Articles of Organization|Certificate of Organization|Customer Identification Program|License Tax|\bCenter\b(?= for)|articles of organization|\bColorado\b|Electronic System for Travel Authorization|Authorization Approved|Taxpayer Assistance Center|Business License|\badvisory\b/g;

function aufbau(d: GlobalBlock, e: GlobalBlock, wo: string) {
  ok(d.typ === e.typ && d.id === e.id, `${wo}: Baustein ${d.id}/${d.typ} ↔ ${e.id}/${e.typ} (Typ und id müssen gleich sein)`);
  if (d.typ !== e.typ) return;
  const gleich = (a: unknown[] | undefined, b: unknown[] | undefined, was: string) => ok((a?.length ?? 0) === (b?.length ?? 0), `${wo} [${d.id}]: ${was} ${a?.length ?? 0} ↔ ${b?.length ?? 0}`);
  switch (d.typ) {
    case "text": { const x = e as typeof d; gleich(d.absaetze, x.absaetze, "Absätze"); gleich(d.punkte, x.punkte, "Punkte"); ok(!!d.nach === !!x.nach, `${wo} [${d.id}]: „nach" fehlt oder ist zu viel`); break; }
    case "etappen": { const x = e as typeof d; gleich(d.etappen, x.etappen, "Etappen"); ok(!!d.lead === !!x.lead, `${wo} [${d.id}]: lead`); d.etappen.forEach((et, i) => ok(!!et.dauer === !!x.etappen[i]?.dauer, `${wo} [${d.id}]: Etappe ${i + 1} dauer`)); break; }
    case "rollen": { const x = e as typeof d; gleich(d.fiaon, x.fiaon, "FIAON"); gleich(d.partner, x.partner, "Partner"); gleich(d.sie, x.sie, "Sie"); break; }
    case "tabelle": { const x = e as typeof d; gleich(d.kopf, x.kopf, "Spalten"); gleich(d.zeilen, x.zeilen, "Zeilen"); gleich(d.fuss, x.fuss, "Fußnoten"); ok(d.hervor === x.hervor, `${wo} [${d.id}]: hervor`); ok((d.kopf[0] === "") === (x.kopf[0] === ""), `${wo} [${d.id}]: leere erste Kopfzelle muss leer bleiben (Zeilenkopf)`); d.zeilen.forEach((z, i) => ok(z.length === x.zeilen[i]?.length, `${wo} [${d.id}]: Zeile ${i + 1} Zellen`)); break; }
    case "karten": { const x = e as typeof d; gleich(d.karten, x.karten, "Karten"); ok(d.spalten === x.spalten, `${wo} [${d.id}]: spalten`); d.karten.forEach((k, i) => { ok(!!k.tag === !!x.karten[i]?.tag, `${wo} [${d.id}]: Karte ${i + 1} tag`); if (k.pfad) ok(x.karten[i]?.pfad === globalEnPfad(k.pfad), `${wo} [${d.id}]: Karte ${i + 1} pfad ${x.karten[i]?.pfad} ≠ ${globalEnPfad(k.pfad)}`); }); break; }
    case "hinweis": { const x = e as typeof d; gleich(d.punkte, x.punkte, "Punkte"); break; }
    case "paket": { const x = e as typeof d; ok(d.paket === x.paket, `${wo} [${d.id}]: Paket ${d.paket} ↔ ${x.paket}`); break; }
    case "verzeichnis": { const x = e as typeof d; gleich(d.eintraege, x.eintraege, "Einträge"); d.eintraege.forEach((v, i) => ok(x.eintraege[i]?.pfad === globalEnPfad(v.pfad), `${wo} [${d.id}]: Eintrag ${i + 1} ${x.eintraege[i]?.pfad} ≠ ${globalEnPfad(v.pfad)}`)); break; }
    case "fragen": { const x = e as typeof d; gleich(d.fragen, x.fragen, "Fragen"); break; }
    // E-530: dasselbe Werkzeug in beiden Sprachen — Felder, Optionen und Ergebniszeilen kommen aus EINEM Modul, sind also gleich.
    case "werkzeug": { const x = e as typeof d; ok(d.rechner === x.rechner, `${wo} [${d.id}]: Werkzeug ${d.rechner} ↔ ${x.rechner}`); ok(!!d.lead === !!x.lead, `${wo} [${d.id}]: lead`); ok(!!x.name.trim() && !!x.beschreibung.trim(), `${wo} [${d.id}]: name oder beschreibung fehlt`); break; }
    default: break;
  }
}

// ── Prüfung je Seite ─────────────────────────────────────────────────────────
console.log(`\n── Englische Unterseiten (${englisch.length} aus ${dateien.length} Datei(en)) ──────────────────────`);
const gesehen = new Set<string>();
for (const { datei, s: e } of englisch) {
  const wo = `${e.pfad} (${datei})`;
  ok(!gesehen.has(e.pfad), `${wo}: doppelt`); gesehen.add(e.pfad);
  ok(e.sprache === "en", `${wo}: sprache ist nicht "en"`);
  const d = e.schwester ? DE.get(e.schwester) : undefined;
  ok(!!d, `${wo}: schwester ${e.schwester} ist keine deutsche Registerseite`);
  if (!d) continue;
  ok(e.pfad === GLOBAL_EN_PFADE[d.pfad], `${wo}: Adresse muss ${GLOBAL_EN_PFADE[d.pfad]} sein (shared/fiaon-global-pfade.ts)`);
  ok(e.art === d.art && e.kennung === d.kennung && (e.paket ?? null) === (d.paket ?? null) && (e.auftraggeber ?? null) === (d.auftraggeber ?? null) && (e.prio ?? null) === (d.prio ?? null),
    `${wo}: art/kennung/paket/auftraggeber/prio weichen von ${d.pfad} ab`);
  for (const [feld, wert] of [["stand", e.stand], ["erschienen", e.erschienen]] as const) ok(!!wert && /^\d{4}-\d{2}-\d{2}$/.test(wert) && wert <= HEUTE, `${wo}: ${feld} „${wert}" fehlt, ist kein Datum oder liegt in der Zukunft`);
  // SEO
  ok(/ — FIAON Global$/.test(e.seo.titel), `${wo}: Titel endet nicht auf „ — FIAON Global"`);
  ok(e.seo.titel.length <= 60 && titelPixel(e.seo.titel) <= TITEL_MAX_PX, `${wo}: Titel ${e.seo.titel.length} Zeichen / ${titelPixel(e.seo.titel)} px (max 60 / ${TITEL_MAX_PX})`);
  ok(e.seo.beschreibung.length >= 110 && e.seo.beschreibung.length <= 155 && beschreibungPixel(e.seo.beschreibung) <= BESCHREIBUNG_MAX_PX, `${wo}: Beschreibung ${e.seo.beschreibung.length} Zeichen / ${beschreibungPixel(e.seo.beschreibung)} px (110–155 / ≤ ${BESCHREIBUNG_MAX_PX})`);
  ok(e.kurz.trim().length >= 120 && !!e.h1.trim() && !!e.lead.trim(), `${wo}: H1, Lead oder „In brief" fehlt/zu kurz`);
  ok(!!d.h1b === !!e.h1b, `${wo}: h1b`);
  // Aufbau
  ok(e.blick.length === d.blick.length, `${wo}: Blick ${e.blick.length} ↔ ${d.blick.length}`);
  ok((e.ziffern?.length ?? 0) === (d.ziffern?.length ?? 0), `${wo}: Kennziffern ${e.ziffern?.length ?? 0} ↔ ${d.ziffern?.length ?? 0}`);
  ok(e.fragen.length === d.fragen.length, `${wo}: Fragen ${e.fragen.length} ↔ ${d.fragen.length}`);
  ok(e.bloecke.length === d.bloecke.length, `${wo}: Bausteine ${e.bloecke.length} ↔ ${d.bloecke.length}`);
  d.bloecke.forEach((b, i) => e.bloecke[i] && aufbau(b, e.bloecke[i], wo));
  ok(JSON.stringify((e.quellen ?? []).map((q) => q.url)) === JSON.stringify((d.quellen ?? []).map((q) => q.url)), `${wo}: Quellen (Adressen und Reihenfolge) weichen ab`);
  ok(JSON.stringify(e.weiter) === JSON.stringify(d.weiter.map(globalEnPfad)), `${wo}: weiter muss ${JSON.stringify(d.weiter.map(globalEnPfad))} sein`);
  ok(!!d.schluss === !!e.schluss, `${wo}: schluss`);
  // Wege
  const ziele = [...e.weiter, ...e.bloecke.flatMap((b) => (b.typ === "verzeichnis" ? b.eintraege.map((x) => x.pfad) : b.typ === "karten" ? b.karten.map((k) => k.pfad).filter((p): p is string => !!p) : []))];
  for (const z of ziele) ok(!!presseDatei(z) || LINK_ERLAUBT.test(z) && (!z.startsWith("/en/business/") || Object.values(GLOBAL_EN_PFADE).includes(z.split("#")[0].split("?")[0])), `${wo}: Ziel ${z} ist keine englische Business-Seite`);
  // Worte
  const alle: [string, string][] = [];
  texte({ ...e, quellen: (e.quellen ?? []).map((q) => q.titel) }, e.pfad, alle);
  // E-530: Was das Werkzeug der Seite zeigen kann, gehört zur Seite — Felder, Optionen, alle Ergebnisse.
  for (const b of e.bloecke) if (b.typ === "werkzeug") werkzeugTexte(b.rechner, "en").forEach((t, i) => alle.push([`${e.pfad}.bloecke(${b.id}).werkzeug(${b.rechner})[${i}]`, t]));
  const volltext = alle.filter(([p]) => !OHNE_TEXT.test(p)).map(([, t]) => t);
  for (const [p, t] of alle) {
    if (OHNE_TEXT.test(p)) continue;
    for (const f of globalWortPruefenEn(t, VIP)) ok(false, `${p}: ${f.hinweis} — „${f.treffer}" in „${t.slice(0, 90)}"`);
    // 28.10.2026 (E-454): Österreich-Seite ohne „business consultancy“ (AT § 94 Z 74 GewO, Ausnahme aus E-439).
    if (istOesterreichSeite(e.pfad) && OESTERREICH_REGEL.muster.test(t)) ok(false, `${p}: ${OESTERREICH_REGEL.grund} — in „${t.slice(0, 90)}"`);
    const ohneErlaubt = t.replace(DEUTSCH_ERLAUBT, "");
    const rest = ohneErlaubt.match(/[äöüÄÖÜß]/) ?? ohneErlaubt.match(DEUTSCHE_WOERTER);
    if (rest && !/\.quellen\[/.test(p)) ok(false, `${p}: deutscher Rest „${rest[0]}" in „${t.slice(0, 90)}"`);
    const zahl = t.match(DEUTSCHE_ZAHL);
    if (zahl) ok(false, `${p}: deutsches Zahlen-/Datumsformat „${zahl[0]}" in „${t.slice(0, 90)}"`);
    const us = /\.quellen\[/.test(p) ? null : t.replace(AMERIKANISCH_ERLAUBT, "").match(AMERIKANISCH);
    if (us) hinweise.push(`${p}: amerikanische Schreibweise? „${us[0]}"`);
    if (/\bbusiness cards?\b/i.test(t)) hinweise.push(`${p}: „business card" heißt im britischen Englisch Visitenkarte — „business credit card"`);
  }
  const text = JSON.stringify(volltext);
  const n = (x: string) => text.split(x).length - 1;
  ok(n(GLOBAL_KAPITAL_FREI.en.steuer) >= n(GLOBAL_KAPITAL_FREI.en.satz), `${wo}: Kapital-Satz ohne den Satz zum Partner-Steuerberater`);
  ok(n(GLOBAL_GELD_ZURUECK.en.bedingungen) >= n(GLOBAL_GELD_ZURUECK.en.text), `${wo}: Geld-zurück ohne seine Bedingungen`);
}

// ── /en/business und der Fuß (06.10.2026, E-293) ────────────────────────────
// Die englische Startseite liest GLOBAL_WOERTER.en, den Kalender GLOBAL_GESPRAECH_WOERTER.en, den Fuß aller
// Business-Seiten GLOBAL_FUSS_WOERTER.en (bis heute JSX in GlobalFuss.tsx) und das Band der Jahresbetreuung
// GLOBAL_JAHRESBETREUUNG.en — dieselben schärferen Regeln wie die Unterseiten (die VIP-Zahl darf „up to" tragen).
{
  const { GLOBAL_WOERTER, GLOBAL_GESPRAECH_WOERTER, GLOBAL_FUSS_WOERTER, GLOBAL_FILM_WOERTER, GLOBAL_BUEHNE_WOERTER, GLOBAL_START_WOERTER } = await import("../client/src/i18n/global");
  // E-542 (01.12.2026): der Hero „Die Überfahrt“ und der zweite Akt (VERKAUF_TEXTE.en.buehne/akt), die Wörter der Urkunde und
  // der Karte — und die Prüflücke: das Startseiten-Wörterbuch (GLOBAL_START_WOERTER.en aus global.ts) las hier bis heute niemand.
  const { VERKAUF_TEXTE } = await import("../shared/fiaon-global-verkauf");
  const { URKUNDE_WOERTER, SIEGEL_TEXTE, KARTEN_WOERTER, UEBERFAHRT_STAATEN_REIHE } = await import("../shared/fiaon-global-ueberfahrt");
  const { GLOBAL_JAHRESBETREUUNG } = await import("../shared/fiaon-global");
  // E-530 (25.11.2026): die Rahmenwörter der Unterseiten (Krümel, Vermerk, Quellen) und des Bausteins „werkzeug“
  // (rechnerRahmen: Zurücksetzen, Kalender, Bereich, Fehler, Ansage, „läuft in Ihrem Browser“) — vorher las sie hier niemand.
  const { GLOBAL_SEITE_WOERTER } = await import("../client/src/i18n/global-seite");
  const sammle = (wert: unknown, pfad: string, aus: [string, string][]) => {
    if (typeof wert === "string") { if (wert.trim()) aus.push([pfad, wert]); return; }
    if (typeof wert === "function") { try { sammle((wert as (...a: unknown[]) => unknown)("Sample", "Sample"), `${pfad}()`, aus); } catch { /* nicht aufrufbar */ } return; }
    if (Array.isArray(wert)) { wert.forEach((x, i) => sammle(x, `${pfad}[${i}]`, aus)); return; }
    if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) sammle(v, `${pfad}.${k}`, aus);
  };
  const startseite: [string, string][] = [];
  sammle(GLOBAL_WOERTER.en, "i18n/global.en", startseite);
  sammle(GLOBAL_GESPRAECH_WOERTER.en, "i18n/global#gespraech.en", startseite);
  sammle(GLOBAL_FUSS_WOERTER.en, "i18n/global#fuss.en", startseite);
  // 09.10.2026: Vorführraum (E-313) und die Bühne (Hero „Your engagement“, Sektion „From Europe to Miami“).
  sammle(GLOBAL_FILM_WOERTER.en, "i18n/global#film.en", startseite);
  sammle(GLOBAL_BUEHNE_WOERTER.en, "i18n/global#buehne.en", startseite);
  sammle(GLOBAL_START_WOERTER.en, "i18n/global#start.en", startseite);
  sammle({ buehne: VERKAUF_TEXTE.en.buehne, akt: VERKAUF_TEXTE.en.akt }, "verkauf.en#hero", startseite);
  // E-698 (01.01.2027): die eigenen Sätze der feinen Startseite.
  const { HAUS_SAETZE } = await import("../client/src/i18n/startseite-haus");
  sammle({ ganz: HAUS_SAETZE.en.ganz.map(([, neu]) => neu), teil: HAUS_SAETZE.en.teil.map(([, neu]) => neu), worte: HAUS_SAETZE.en.worte }, "i18n/startseite-haus.en", startseite);
  sammle({ urkunde: URKUNDE_WOERTER.en, siegel: SIEGEL_TEXTE.en, karte: KARTEN_WOERTER.en, staaten: UEBERFAHRT_STAATEN_REIHE.map((x) => ({ name: x.name, kopf: x.kopf.en, titel: x.titel.en, feld: x.feld.en })) }, "ueberfahrt.en", startseite);
  const vorSeite = startseite.length;
  sammle(GLOBAL_SEITE_WOERTER.en, "i18n/global-seite.en", startseite);
  const rahmen = startseite.slice(vorSeite).filter(([p]) => p.includes(".rechnerRahmen."));
  ok(rahmen.length >= 6, `i18n/global-seite.en: Rahmenwörter des Bausteins „werkzeug“ nicht gelesen (${rahmen.length}, erwartet mindestens 6)`);
  for (const [p, t] of startseite.slice(vorSeite)) {
    const ohneErlaubt = t.replace(DEUTSCH_ERLAUBT, "");
    const rest = ohneErlaubt.match(/[äöüÄÖÜß]/) ?? ohneErlaubt.match(DEUTSCHE_WOERTER);
    if (rest) ok(false, `${p}: deutscher Rest „${rest[0]}" in „${t.slice(0, 90)}"`);
  }
  const j = GLOBAL_JAHRESBETREUUNG.en;
  sammle({ kurzLeistungen: j.kurzLeistungen, bandSatz: j.bandSatz, zeitleiste: j.zeitleiste, bandBedingung: j.bandBedingung }, "fiaon-global/jahresbetreuung.en", startseite);
  for (const [p, t] of startseite) {
    if (/\.(pfad|zone)$/.test(p)) continue;
    for (const f of globalWortPruefenEn(t, VIP)) ok(false, `${p}: ${f.hinweis} — „${f.treffer}" in „${t.slice(0, 90)}"`);
  }
  console.log(`  /en/business: ${startseite.length} englische Texte (Seite, Kalender, Fuß, Band, Rahmen der Unterseiten und des Werkzeugs) gegen die Wortregeln gehalten`);
}

// ── Die Werkzeuge im Verzeichnis (25.11.2026, E-530) — auch die, die noch auf keiner Seite stehen ──────────
{
  let n = 0;
  for (const key of werkzeugKeys()) {
    for (const [i, t] of werkzeugTexte(key, "en").entries()) {
      n++;
      const p = `werkzeug/${key}[${i}]`;
      for (const f of globalWortPruefenEn(t, VIP)) ok(false, `${p}: ${f.hinweis} — „${f.treffer}" in „${t.slice(0, 90)}"`);
      const ohneErlaubt = t.replace(DEUTSCH_ERLAUBT, "");
      const rest = ohneErlaubt.match(/[äöüÄÖÜß]/) ?? ohneErlaubt.match(DEUTSCHE_WOERTER);
      if (rest) ok(false, `${p}: deutscher Rest „${rest[0]}" in „${t.slice(0, 90)}"`);
      const zahl = t.match(DEUTSCHE_ZAHL);
      if (zahl) ok(false, `${p}: deutsches Zahlen-/Datumsformat „${zahl[0]}" in „${t.slice(0, 90)}"`);
      const us = t.replace(AMERIKANISCH_ERLAUBT, "").match(AMERIKANISCH);
      if (us) hinweise.push(`${p}: amerikanische Schreibweise? „${us[0]}"`);
    }
  }
  console.log(`  Werkzeuge: ${werkzeugKeys().length} Module, ${n} englische Texte (Felder, Optionen, Ergebnisse aller Beispiele) gegen die Wortregeln gehalten`);
}

// ── Die Personenseite /en/justin-schwarzott (25.11.2026, E-530) — außerhalb des Registers, dieselben Regeln ──────────
// Paar und Aufbau gegen die deutsche Schwester (dieselbe Datei), Titel und Beschreibung, Wege (nur englische Seiten,
// die Vertrauensseite, die Terminseite /justin, mailto und fremde https-Adressen) und jedes Wort durch die Wortregeln,
// die Suche nach deutschen Resten und deutschen Zahlformaten.
{
  const { GRUENDER_SEITE, GRUENDER_FACHGEBIETE } = await import("../shared/fiaon-gruender-seite");
  const { SERIOES_PFAD } = await import("../shared/fiaon-serioes");
  const d = GRUENDER_SEITE.de; const e = GRUENDER_SEITE.en;
  const wo = `${e.pfad} (shared/fiaon-gruender-seite.ts)`;
  ok(e.sprache === "en" && e.schwester === d.pfad && d.schwester === e.pfad, `${wo}: Sprachpaar nicht gegenseitig`);
  ok(e.art === d.art && (e.prio ?? 0) <= (d.prio ?? 0), `${wo}: art/prio weichen von ${d.pfad} ab`);
  for (const [feld, wert, wertDe] of [["stand", e.stand, d.stand], ["erschienen", e.erschienen, d.erschienen]] as const) ok(!!wert && /^\d{4}-\d{2}-\d{2}$/.test(wert) && wert <= HEUTE && wert === wertDe, `${wo}: ${feld} „${wert}" fehlt, liegt in der Zukunft oder weicht von DE ab`);
  ok(e.seo.titel.length <= 60 && titelPixel(e.seo.titel) <= TITEL_MAX_PX, `${wo}: Titel ${e.seo.titel.length} Zeichen / ${titelPixel(e.seo.titel)} px (max 60 / ${TITEL_MAX_PX})`);
  ok(e.seo.beschreibung.length >= 110 && e.seo.beschreibung.length <= 155 && beschreibungPixel(e.seo.beschreibung) <= BESCHREIBUNG_MAX_PX, `${wo}: Beschreibung ${e.seo.beschreibung.length} Zeichen / ${beschreibungPixel(e.seo.beschreibung)} px`);
  ok(e.kurz.trim().length >= 120 && !!e.h1.trim() && !!e.h1b && !!e.lead.trim(), `${wo}: H1, Unterzeile, Lead oder „In brief" fehlt/zu kurz`);
  ok(e.blick.length === d.blick.length && (e.ziffern?.length ?? 0) === (d.ziffern?.length ?? 0) && e.fragen.length === d.fragen.length && e.bloecke.length === d.bloecke.length, `${wo}: Blick/Kennziffern/Fragen/Bausteine weichen in der Zahl ab`);
  ok(JSON.stringify((e.quellen ?? []).map((q) => q.url)) === JSON.stringify((d.quellen ?? []).map((q) => q.url)), `${wo}: Quellen (Adressen und Reihenfolge) weichen ab`);
  // Ein Ziel der deutschen Seite → sein englisches Gegenstück (Vertrauensseite und Fachgebiete aus ihren Quellen, sonst das Register).
  const enZiel = (p: string): string => (p === SERIOES_PFAD.de ? SERIOES_PFAD.en : GRUENDER_FACHGEBIETE.find(([de]) => de === p)?.[1] ?? globalEnPfad(p));
  d.bloecke.forEach((b, i) => {
    const x = e.bloecke[i] as any;
    ok(!!x && x.typ === b.typ && x.id === b.id, `${wo}: Baustein ${b.id}/${b.typ} ↔ ${x?.id}/${x?.typ}`);
    if (!x || x.typ !== b.typ) return;
    const gleich = (a?: unknown[], c?: unknown[]) => (a?.length ?? 0) === (c?.length ?? 0);
    if (b.typ === "text") ok(gleich(b.absaetze, x.absaetze) && gleich(b.punkte, x.punkte) && !!b.nach === !!x.nach, `${wo} [${b.id}]: Absätze/Punkte weichen ab`);
    if (b.typ === "hinweis") ok(gleich(b.punkte, x.punkte), `${wo} [${b.id}]: Punkte weichen ab`);
    if (b.typ === "karten") {
      ok(gleich(b.karten, x.karten) && b.spalten === x.spalten, `${wo} [${b.id}]: Karten weichen ab`);
      b.karten.forEach((k, j) => ok((k.pfad ? enZiel(k.pfad) : undefined) === x.karten[j]?.pfad || (!!k.pfad && /^mailto:/.test(k.pfad) && /^mailto:/.test(x.karten[j]?.pfad ?? "")), `${wo} [${b.id}]: Karte ${j + 1} pfad ${x.karten[j]?.pfad} ≠ ${k.pfad ? enZiel(k.pfad) : "(keiner)"}`));
    }
    if (b.typ === "verzeichnis") {
      ok(gleich(b.eintraege, x.eintraege), `${wo} [${b.id}]: Einträge weichen ab`);
      b.eintraege.forEach((v, j) => ok(x.eintraege[j]?.pfad === enZiel(v.pfad), `${wo} [${b.id}]: Eintrag ${j + 1} ${x.eintraege[j]?.pfad} ≠ ${enZiel(v.pfad)}`));
    }
  });
  // Ein Fachgebiet, das schon ein Sprachpaar im Register hat, muss genau dieses Paar tragen.
  for (const [de, en] of GRUENDER_FACHGEBIETE) ok(!GLOBAL_EN_PFADE[de] || GLOBAL_EN_PFADE[de] === en, `${wo}: Fachgebiet ${de} → ${en}, das Register sagt ${GLOBAL_EN_PFADE[de]}`);
  ok(JSON.stringify(e.weiter) === JSON.stringify(d.weiter.map(globalEnPfad)), `${wo}: weiter muss ${JSON.stringify(d.weiter.map(globalEnPfad))} sein`);
  const ziele = [...e.weiter, ...e.bloecke.flatMap((b) => (b.typ === "verzeichnis" ? b.eintraege.map((x) => x.pfad) : b.typ === "karten" ? b.karten.map((k) => k.pfad).filter((p): p is string => !!p) : []))];
  for (const z of ziele) ok(/^(\/en(\/business(\/|$)|$)|\/en\/is-fiaon-legit$|\/justin$|mailto:|https:\/\/)/.test(z), `${wo}: Ziel ${z} ist keine englische Seite (erlaubt: /en/business/…, /en/is-fiaon-legit, /justin, mailto:, https:)`);
  const alle: [string, string][] = [];
  texte({ ...e, quellen: (e.quellen ?? []).map((q) => q.titel) }, e.pfad, alle);
  let n = 0;
  for (const [p, t] of alle) {
    if (OHNE_TEXT.test(p)) continue;
    n++;
    for (const f of globalWortPruefenEn(t, VIP)) ok(false, `${p}: ${f.hinweis} — „${f.treffer}" in „${t.slice(0, 90)}"`);
    const ohneErlaubt = t.replace(DEUTSCH_ERLAUBT, "");
    const rest = ohneErlaubt.match(/[äöüÄÖÜß]/) ?? ohneErlaubt.match(DEUTSCHE_WOERTER);
    if (rest && !/\.quellen\[/.test(p)) ok(false, `${p}: deutscher Rest „${rest[0]}" in „${t.slice(0, 90)}"`);
    const zahl = t.match(DEUTSCHE_ZAHL);
    if (zahl) ok(false, `${p}: deutsches Zahlen-/Datumsformat „${zahl[0]}" in „${t.slice(0, 90)}"`);
    const us = /\.quellen\[/.test(p) ? null : t.replace(AMERIKANISCH_ERLAUBT, "").match(AMERIKANISCH);
    if (us) hinweise.push(`${p}: amerikanische Schreibweise? „${us[0]}"`);
  }
  console.log(`  ${e.pfad}: Paar, Aufbau, Wege und ${n} englische Texte gegen die Wortregeln gehalten`);
}

console.log(`\n── Ergebnis ──────────────────────────────────────────────────────────`);
if (hinweise.length) { console.log("  Hinweise (kein Fehler):"); for (const h of hinweise.slice(0, 60)) console.log(`    · ${h}`); if (hinweise.length > 60) console.log(`    … und ${hinweise.length - 60} weitere`); }
console.log(`  ${englisch.length} englische Seiten, ${geprueft} Prüfungen, ${fehler} Fehler.`);
process.exit(fehler ? 1 : 0);
