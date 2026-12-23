/**
 * PRÜFSTAND FÜR DIE RATGEBER MIT WERKZEUG (25.11.2026, E-530)
 *
 *   npx tsx scripts/pruef-artikel-e530.ts <seite.ts> [<seite-en.ts> …] [--ohne-leitfaden]
 *   Neue Seiten dieser Runde, die einander verlinken dürfen, bevor sie im Register stehen:
 *   E530_NEU_DE=/business/wissen/a,/business/wissen/b  E530_NEU_EN=/en/business/knowledge/a,…  (alt: E439_NEU_DE/EN)
 *
 * Abgeleitet aus scripts/pruef-artikel-e439.ts und auf den Stand nach E-509/E-510 gebracht (die alte Fassung verlangt
 * stand 2026-10-27, die Blick-Zeile „Mit FIAON Global“ und die Überschrift „So übernimmt FIAON Global …“ — das gilt nicht mehr).
 * Jede Datei exportiert `SEITE` (eine GlobalSeite, deutsch ODER englisch). Die Seiten müssen NICHT im Register stehen.
 * Geprüft wird ohne DB und ohne Netz, was ein Autor vor der Abgabe selbst bestehen muss:
 *   · Art „wissen“, Adresse, Kennung FG · 57 … FG · 66 (FG · 54–56 hat E-532), stand/erschienen als Datum (ab Beginn der Runde, nicht in der Zukunft).
 *   · Kopf für Google: Titel ≤ 60 Zeichen / 580 px mit „ — FIAON Global“, Beschreibung 110–155 Zeichen / 1000 px.
 *   · Aufbau: h1 + h1b, Lead 180–520, zwei bis drei Kennziffern, vier bis sieben Blick-Zeilen, „Kurz“ 250–750, mindestens
 *     sieben Bausteine, darunter: text id „fiaon“ mit der Überschrift „Was FIAON Global dabei übernimmt“ / „What FIAON
 *     Global handles“ (höchstens 120 Wörter, E-510), die Karte „Ein Mandat“ (typ paket), ein Hinweis, Tabelle oder Etappen
 *     und GENAU EIN Werkzeug (typ werkzeug) mit fertigem Modul.
 *   · Werkzeug: Schlüssel im Verzeichnis ODER Datei werkzeuge/<rechner>.ts, kein Gerüst, Name und Beschreibung für den
 *     Datenblock, das Modul besteht scripts/pruef-werkzeuge.ts, seine Quellen stehen in den Quellen der Seite.
 *   · Fragen fünf bis acht (Antwort ≤ 480 Zeichen, keine wortgleich wie eine bestehende), mindestens drei https-Quellen,
 *     Weiterlesen genau vier bestehende Seiten (oder neue dieser Runde).
 *   · Länge (mindestens 1300 Wörter deutsch / 1250 englisch, ohne Werkzeug) und Wortregeln über ALLES, was der Leser sieht —
 *     auch jedes Wort des Werkzeugs (Felder, Optionen, Ergebnisse aller Beispiele): Hauswand + GLOBAL_SCHAERFER bzw.
 *     GLOBAL_SCHAERFER_EN, kein „Paket“, keine Bürgschaft von FIAON, keine Superlative, kein Zinssatz, kein Steuerversprechen.
 *   · Paar: Werden deutsche Seite und ihre englische Schwester zusammen genannt, müssen sie gleich gebaut sein (Bausteine,
 *     ids, Werkzeug, Anzahlen, Quellen, Weiterlesen, Kennung, Stand).
 *   · Zum Schluss die Wortwand des Leitfadens (Stufen SPERRE und ORT) über die genannten Dateien samt Werkzeug-Modulen.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import type { GlobalBlock, GlobalSeite } from "../shared/fiaon-global-seiten/typen";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, globalInhalt } from "../shared/fiaon-global-seiten/alle";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { titelPixel, beschreibungPixel, TITEL_MAX_PX, BESCHREIBUNG_MAX_PX } from "../shared/fiaon-pixel";
import { globalEnPfad } from "../shared/fiaon-global-pfade";
// E-530 Korb A Teil 2 (25.11.2026): Die Personenseite des Gründers ist eine bestehende Seite der Business-Welt — Karten dürfen sie verlinken.
import { GRUENDER_PFAD } from "../shared/fiaon-gruender";
import { EIN_PRODUKT } from "../shared/fiaon-global-seiten/ein-produkt";
import { werkzeug as werkzeugAusVerzeichnis, feldTexte, ergebnisTexte, type Werkzeug } from "../shared/fiaon-global-seiten/werkzeuge";
import { werkzeugBefund } from "./pruef-werkzeuge";

const WURZEL = path.resolve(import.meta.dirname, "..");
const HEUTE = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
/** Beginn der Runde E-530 — kein Beitrag dieser Runde trägt einen älteren Stand. */
const RUNDE_AB = "2026-11-25";
const KENNUNG = /^FG · (5[7-9]|6[0-6])$/;
const FIAON_H2 = { de: "Was FIAON Global dabei übernimmt", en: "What FIAON Global handles" } as const;

/** Pfade der neuen Beiträge dieser Runde — sie dürfen einander nennen, bevor sie im Register stehen. */
const liste = (x?: string) => (x ?? "").split(",").map((p) => p.trim()).filter(Boolean);
const NEU_DE = liste(process.env.E530_NEU_DE ?? process.env.E439_NEU_DE);
const NEU_EN = liste(process.env.E530_NEU_EN ?? process.env.E439_NEU_EN);

const PAKET_WORT = /paket|package/i;
const BUERGSCHAFT = /b(ü|ue)rgschaft|b(ü|ue)rgin|\bb(ü|ue)rg(t|en|e)\b|\bB(ü|ue)rgen\b|verb(ü|ue)rg|guarantor|surety|guaranty/i;
const UNSERE = /FIAON|\bwir\b|\buns\b|\bunser\w*|Partnergesellschaft|Erfolgshonorar|\benthalten\b|inklusive|eingeschlossen|\bwe\b|\bour\b|partner company|success fee|\bincluded?\b|\bincludes\b/i;
const SUPERLATIV = /game ?changer|platz ?1|nummer ?(eins|1)|nr\.? ?1|marktführer|bester anbieter|beste[rn]? lösung|number one|market leader|best provider|#1/i;
const DEUTSCHE_ZAHL = /\b\d[\d.]*(,\d+)? ?(\$|€|US-Dollar|Euro)(?![\w])|\b\d{1,3}(\.\d{3})+ ?(\$|€)|\b\d+,\d+ ?%|\b\d{1,2}\. ?(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b/;

/** Alle Texte eines Bausteins, die der Leser sieht (Werkzeug: Überschrift, Lead, Name, Beschreibung — der Rest steht im Modul). */
function texteVon(b: GlobalBlock): string[] {
  const t: string[] = [];
  const x = b as any;
  for (const k of ["h2", "lead", "text", "nach", "quelle", "name", "beschreibung"]) if (typeof x[k] === "string") t.push(x[k]);
  for (const k of ["absaetze", "punkte", "fiaon", "partner", "sie", "kopf", "fuss"]) if (Array.isArray(x[k])) t.push(...x[k]);
  if (Array.isArray(x.zeilen)) for (const z of x.zeilen) t.push(...z);
  if (Array.isArray(x.etappen)) for (const e of x.etappen) t.push(e.titel, e.dauer ?? "", e.text);
  if (Array.isArray(x.karten)) for (const k of x.karten) t.push(k.tag ?? "", k.titel, k.text);
  if (Array.isArray(x.fragen)) for (const f of x.fragen) t.push(f.f, f.a);
  return t.filter(Boolean);
}
const woerter = (t: string[]) => t.join(" ").split(/\s+/).filter(Boolean).length;

/** Das Werkzeug eines Bausteins: aus dem Verzeichnis oder — vor dem Eintrag — aus der Datei werkzeuge/<rechner>.ts. */
async function ladeWerkzeug(rechner: string): Promise<{ w: Werkzeug | null; datei: string }> {
  const datei = `shared/fiaon-global-seiten/werkzeuge/${rechner}.ts`;
  const aus = werkzeugAusVerzeichnis(rechner);
  if (aus) return { w: aus, datei };
  if (!/^[a-z0-9-]+$/.test(rechner) || !fs.existsSync(path.join(WURZEL, datei))) return { w: null, datei };
  const m = await import(pathToFileURL(path.join(WURZEL, datei)).href);
  return { w: (m.WERKZEUG as Werkzeug) ?? null, datei };
}

interface Geprueft { datei: string; s: GlobalSeite; fehler: string[]; werkzeugDateien: string[] }

async function pruefe(datei: string): Promise<Geprueft> {
  const fehler: string[] = [];
  const f = (bed: boolean, text: string) => { if (!bed) fehler.push(text); };
  const mod = await import(pathToFileURL(path.resolve(datei)).href);
  const s: GlobalSeite = mod.SEITE;
  if (!s) return { datei, s, fehler: [`${datei}: kein Export SEITE`], werkzeugDateien: [] };
  const en = s.sprache === "en";
  const sp = en ? "en" : "de";

  // ── Adresse, Art, Kennung, Datum
  f(s.art === "wissen", `art muss "wissen" sein (ist ${s.art})`);
  f(en ? /^\/en\/business\/knowledge\/[a-z0-9-]+$/.test(s.pfad) : /^\/business\/wissen\/[a-z0-9-]+$/.test(s.pfad), `pfad ${s.pfad} passt nicht zu ${en ? "/en/business/knowledge/<slug>" : "/business/wissen/<slug>"}`);
  f(KENNUNG.test(s.kennung), `kennung „${s.kennung}“ — erwartet FG · 57 … FG · 66`);
  const register = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].find((x) => x.pfad === s.pfad);
  f(!register || JSON.stringify(register) === JSON.stringify(s), `pfad ${s.pfad} gibt es schon im Register (mit anderem Inhalt)`);
  const kennungBelegt = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].find((x) => x.kennung === s.kennung && x.pfad !== s.pfad && x.pfad !== s.schwester && x.schwester !== s.pfad);
  f(!kennungBelegt, `kennung ${s.kennung} trägt schon ${kennungBelegt?.pfad}`);
  if (en) f(s.sprache === "en" && !!s.schwester && /^\/business\/wissen\/[a-z0-9-]+$/.test(s.schwester), `englische Seite braucht sprache "en" und schwester = deutscher Pfad`);
  for (const [feld, wert] of [["stand", s.stand], ["erschienen", s.erschienen]] as const) f(!!wert && /^\d{4}-\d{2}-\d{2}$/.test(wert) && wert >= RUNDE_AB && wert <= HEUTE, `${feld} „${wert ?? ""}“ — Datum zwischen ${RUNDE_AB} und heute (${HEUTE})`);
  f(!!s.erschienen && s.erschienen <= s.stand, `erschienen liegt nach stand`);

  // ── Kopf für Google
  const t = s.seo.titel; const d = s.seo.beschreibung;
  f(t.endsWith(" — FIAON Global"), `Titel endet nicht auf „ — FIAON Global“`);
  f(t.length <= 60, `Titel ${t.length} Zeichen (höchstens 60): ${t}`);
  f(titelPixel(t) <= TITEL_MAX_PX, `Titel ${Math.round(titelPixel(t))} px (höchstens ${TITEL_MAX_PX})`);
  f(d.length >= 110 && d.length <= 155, `Beschreibung ${d.length} Zeichen (110–155)`);
  f(beschreibungPixel(d) <= BESCHREIBUNG_MAX_PX, `Beschreibung ${Math.round(beschreibungPixel(d))} px (höchstens ${BESCHREIBUNG_MAX_PX})`);
  const titelDoppelt = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].find((x) => x.seo.titel === t && x.pfad !== s.pfad);
  f(!titelDoppelt, `Titel gibt es schon auf ${titelDoppelt?.pfad}`);

  // ── Aufbau
  f(!!s.h1 && !!s.h1b, `h1 und h1b (kursive zweite Zeile) sind Pflicht`);
  f(s.lead.length >= 180 && s.lead.length <= 520, `lead ${s.lead.length} Zeichen (180–520)`);
  f((s.ziffern?.length ?? 0) >= 2 && (s.ziffern?.length ?? 0) <= 3, `ziffern: zwei oder drei Kennziffern`);
  f(s.blick.length >= 4 && s.blick.length <= 7, `blick: vier bis sieben Zeilen (hat ${s.blick.length})`);
  f(s.kurz.length >= 250 && s.kurz.length <= 750, `kurz ${s.kurz.length} Zeichen (250–750) — beantwortet die Suchfrage in zwei, drei Sätzen`);
  f(s.bloecke.length >= 7, `mindestens sieben Bausteine (hat ${s.bloecke.length})`);
  const ids = s.bloecke.map((b) => b.id);
  f(new Set(ids).size === ids.length, `Baustein-ids doppelt: ${ids.join(", ")}`);
  f(ids.every((id) => /^[a-z0-9-]+$/.test(id) && !["kurz", "fragen"].includes(id)), `ungültige oder reservierte id (nur a–z, 0–9, -; nicht „kurz“/„fragen“): ${ids.join(", ")}`);
  f(globalInhalt(s).length >= 4, `Inhaltsverzeichnis zu kurz (mindestens vier Einträge)`);
  const fiaon = s.bloecke.find((b) => b.id === "fiaon");
  f(!!fiaon && fiaon.typ === "text" && fiaon.h2 === FIAON_H2[sp], `Baustein id "fiaon" (typ text, h2 „${FIAON_H2[sp]}“) fehlt — E-510`);
  if (fiaon?.typ === "text") f(woerter([...fiaon.absaetze, ...(fiaon.punkte ?? []), ...(fiaon.nach ? [fiaon.nach] : [])]) <= 120, `„${FIAON_H2[sp]}“ hat mehr als 120 Wörter (E-510)`);
  const mandat = s.bloecke.find((b) => b.typ === "paket");
  f(!!mandat && mandat.typ === "paket" && mandat.h2 === EIN_PRODUKT[sp].karteH2 && (mandat.lead ?? "").startsWith(EIN_PRODUKT[sp].karteLead), `Karte „Ein Mandat“ fehlt: { typ: "paket", id: "mandat", h2: EIN_PRODUKT.${sp}.karteH2, lead: EIN_PRODUKT.${sp}.karteLead, paket: … }`);
  f(s.bloecke.some((b) => b.typ === "hinweis"), `Baustein typ "hinweis" (ehrliche Grenzen) fehlt`);
  f(s.bloecke.some((b) => b.typ === "tabelle" || b.typ === "etappen"), `mindestens eine Tabelle oder Etappen (zitierfähig für KI-Suchen)`);
  f(!!s.paket, `paket fehlt (Startrahmen des Honorarrechners: global_struktur, global_kapital oder global_banking)`);

  // ── Das Werkzeug
  const wz = s.bloecke.filter((b): b is Extract<GlobalBlock, { typ: "werkzeug" }> => b.typ === "werkzeug");
  f(wz.length === 1, `genau ein Baustein typ "werkzeug" (hat ${wz.length})`);
  const werkzeugTexteSeite: string[] = [];
  const werkzeugDateien: string[] = [];
  for (const b of wz) {
    const { w, datei: wDatei } = await ladeWerkzeug(b.rechner);
    f(!!w, `Werkzeug „${b.rechner}“: weder im Verzeichnis noch als Datei ${wDatei} mit Export WERKZEUG`);
    f(b.name.trim().length >= 8 && b.name.length <= 70, `Werkzeug: name ${b.name.length} Zeichen (8–70) — erscheint im Kasten und im Datenblock`);
    f(b.beschreibung.trim().length >= 40 && b.beschreibung.length <= 200, `Werkzeug: beschreibung ${b.beschreibung.length} Zeichen (40–200) — Datenblock WebApplication`);
    if (!w) continue;
    werkzeugDateien.push(wDatei);
    f(w.key === b.rechner, `Werkzeug: key „${w.key}“ ≠ rechner „${b.rechner}“`);
    f(!w.entwurf, `Werkzeug „${b.rechner}“ ist noch ein Gerüst (werkzeugEntwurf) — die Datei ${wDatei} füllen`);
    const befund = werkzeugBefund(w, { datei: wDatei });
    for (const x of befund.fehler) fehler.push(x);
    const seitenQuellen = new Set((s.quellen ?? []).map((q) => q.url));
    const fehlt = w.quellen.filter((q) => !seitenQuellen.has(q.url));
    f(fehlt.length === 0, `Quellen des Werkzeugs fehlen in den Quellen der Seite: ${fehlt.map((q) => q.url).join(", ")}`);
    werkzeugTexteSeite.push(...feldTexte(w, sp));
    for (const e of [w.vorgabe, ...w.beispiele]) { try { werkzeugTexteSeite.push(...ergebnisTexte(w.rechne(e, sp), sp)); } catch { /* befund meldet es */ } }
  }

  // ── Fragen, Quellen, Weiterlesen
  f(s.fragen.length >= 5 && s.fragen.length <= 8, `fragen: fünf bis acht (hat ${s.fragen.length})`);
  for (const q of s.fragen) f(q.a.length <= 480, `Antwort zu lang (${q.a.length} > 480): ${q.f}`);
  const bekannteFragen = new Set([...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].filter((x) => x.pfad !== s.pfad).flatMap((x) => x.fragen.map((q) => q.f)));
  for (const q of s.fragen) f(!bekannteFragen.has(q.f), `Frage wortgleich wie auf einer bestehenden Seite (die Fragen-Übersicht entfernt Doppelte): ${q.f}`);
  f((s.quellen?.length ?? 0) >= 3, `quellen: mindestens drei Primärquellen`);
  for (const q of s.quellen ?? []) f(/^https:\/\/[^\s]+$/.test(q.url) && q.titel.length > 5, `Quelle ohne https/Titel: ${q.url}`);
  f(s.weiter.length === 4, `weiter: genau vier Ziele (das Raster hat vier Spalten), hat ${s.weiter.length}`);
  const bestehend = new Set([...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((x) => x.pfad));
  const erlaubt = new Set([...bestehend, ...(en ? NEU_EN : NEU_DE), GRUENDER_PFAD[en ? "en" : "de"]]);
  for (const w of s.weiter) f(erlaubt.has(w) && w !== s.pfad && (en ? w.startsWith("/en/business/") : !w.startsWith("/en/")), `weiter ${w}: keine bestehende ${en ? "englische" : "deutsche"} Seite (neue Seiten dieser Runde: E530_NEU_${en ? "EN" : "DE"})`);
  for (const b of s.bloecke) {
    const x = b as any;
    for (const k of x.karten ?? []) if (k.pfad && !/^https?:/.test(k.pfad)) f(erlaubt.has(k.pfad.split("#")[0]), `Karte verlinkt ${k.pfad} — keine bestehende Seite`);
    for (const e of x.eintraege ?? []) f(erlaubt.has(e.pfad), `Verzeichnis verlinkt ${e.pfad} — keine bestehende Seite`);
  }

  // ── Länge und Wortregeln über ALLES, was der Leser sieht (die Seite — und für die Regeln auch jedes Wort des Werkzeugs)
  const seite = [s.seo.titel, s.seo.beschreibung, s.auge, s.h1, s.h1b ?? "", s.lead, s.kurz, ...(s.ziffern ?? []).flatMap((z) => [z.wert, z.label]),
    ...s.blick.flat(), ...s.bloecke.flatMap(texteVon), ...s.fragen.flatMap((q) => [q.f, q.a]), ...(s.schluss ? [s.schluss.a, s.schluss.b, s.schluss.text] : [])].filter(Boolean);
  const anzahl = woerter(seite);
  f(anzahl >= (en ? 1250 : 1300), `nur ${anzahl} Wörter ohne Werkzeug (mindestens ${en ? 1250 : 1300} — die Suchfrage gründlich beantworten)`);
  const alle = [...seite, ...werkzeugTexteSeite];
  const saetze = (text: string) => text.split(/(?<=[.!?…])\s+|\s+[—–]\s+|;\s+|\n+/).map((x) => x.trim()).filter(Boolean);
  for (const x of new Set(alle)) {
    if (SUPERLATIV.test(x)) fehler.push(`Superlativ/Platz-Werbung: „${x.match(SUPERLATIV)![0]}“ — Kanzlei-Ton, YMYL`);
    if (PAKET_WORT.test(x)) fehler.push(`„Paket“/„package“ (E-509: ein Produkt): „${x.slice(0, 90)}“`);
    if (en) for (const h of globalWortPruefenEn(x, "up to $1,000,000")) fehler.push(`Wortregel EN: „${h.treffer}“ — ${h.hinweis} — in „${x.slice(0, 80)}“`);
    else for (const h of globalWortPruefen(x)) fehler.push(`Wortregel DE (${h.quelle}): „${h.treffer}“ — ${h.hinweis} — in „${x.slice(0, 80)}“`);
    if (/\b\d{1,3}(?:[.,]\d+)?\s?%\s*(zins|interest|apr|sollzins)/i.test(x) || /(zins|interest rate|apr)\D{0,20}\d+(?:[.,]\d+)?\s?%/i.test(x)) fehler.push(`Zinssatz als Zahl: „${x.slice(0, 80)}“ — verbotene Aussage 1`);
    if (/(wir|fiaon)\s+(vermitteln|beschaffen|besorgen)\s+(ihnen\s+)?(kredit|kapital|darlehen|finanzierung)/i.test(x) && !/(nicht|kein)/i.test(x)) fehler.push(`„FIAON vermittelt Kapital“: „${x.slice(0, 90)}“ — verbotene Aussage 2`);
    if (/(steuer\w*\s+(sparen|vermeiden|senken)|steuerfrei\b|tax[- ]free|avoid(ing)? tax)/i.test(x) && !/(kein|nicht|never|not|no |myth|mythos|„|“|")/i.test(x)) fehler.push(`Steuerversprechen: „${x.slice(0, 90)}“ — verbotene Aussage 3`);
    for (const satz of saetze(x)) if (BUERGSCHAFT.test(satz) && UNSERE.test(satz)) fehler.push(`Bürgschaft zusammen mit „${satz.match(UNSERE)![0]}“ (E-509: nie unsere Bürgschaft auf öffentlichen Seiten): „${satz.slice(0, 100)}“`);
    if (en) {
      if (/\b(color|organization|organize|center|favor|license(?!e)|analyze|program(?!me))\b/.test(x)) fehler.push(`amerikanische Schreibung: „${x.match(/\b(color|organization|organize|center|favor|license|analyze|program)\b/)![0]}“ — britisches Englisch`);
      const zahl = x.match(DEUTSCHE_ZAHL);
      if (zahl) fehler.push(`deutsches Zahlen-/Datumsformat auf der englischen Seite: „${zahl[0]}“ in „${x.slice(0, 80)}“`);
    }
  }
  return { datei, s, fehler: fehler.map((x) => `${s.pfad}: ${x}`), werkzeugDateien };
}

/** Deutsche Seite und englische Schwester gleich gebaut (wie pruef-global-en, aber ohne Register). */
function paarFehler(d: GlobalSeite, e: GlobalSeite): string[] {
  const fehler: string[] = [];
  const f = (b: boolean, t: string) => { if (!b) fehler.push(`${e.pfad} ↔ ${d.pfad}: ${t}`); };
  f(e.kennung === d.kennung && e.paket === d.paket && e.art === d.art, `kennung/paket/art weichen ab`);
  f(e.stand === d.stand && e.erschienen === d.erschienen, `stand/erschienen weichen ab (${e.stand}/${e.erschienen} ↔ ${d.stand}/${d.erschienen})`);
  f(e.blick.length === d.blick.length && (e.ziffern?.length ?? 0) === (d.ziffern?.length ?? 0) && e.fragen.length === d.fragen.length, `Blick, Kennziffern oder Fragen verschieden viele`);
  f(!!e.h1b === !!d.h1b && !!e.schluss === !!d.schluss, `h1b oder schluss`);
  f(e.bloecke.length === d.bloecke.length, `Bausteine ${e.bloecke.length} ↔ ${d.bloecke.length}`);
  const n = (a?: unknown[]) => a?.length ?? 0;
  d.bloecke.forEach((b, i) => {
    const x = e.bloecke[i] as any; const y = b as any;
    if (!x) return;
    f(x.typ === y.typ && x.id === y.id, `Baustein ${i + 1}: ${y.typ}/${y.id} ↔ ${x.typ}/${x.id}`);
    for (const k of ["absaetze", "punkte", "etappen", "fiaon", "partner", "sie", "kopf", "zeilen", "fuss", "karten", "eintraege", "fragen"]) f(n(x[k]) === n(y[k]), `[${y.id}] ${k} ${n(y[k])} ↔ ${n(x[k])}`);
    f(!!x.lead === !!y.lead && !!x.nach === !!y.nach && x.hervor === y.hervor && x.spalten === y.spalten, `[${y.id}] lead/nach/hervor/spalten`);
    if (y.typ === "paket") f(x.paket === y.paket, `[${y.id}] paket ${y.paket} ↔ ${x.paket}`);
    if (y.typ === "werkzeug") f(x.rechner === y.rechner, `[${y.id}] Werkzeug ${y.rechner} ↔ ${x.rechner}`);
  });
  f(JSON.stringify((e.quellen ?? []).map((q) => q.url)) === JSON.stringify((d.quellen ?? []).map((q) => q.url)), `Quellen (Adressen und Reihenfolge) weichen ab`);
  f(e.weiter.length === d.weiter.length && d.weiter.every((p, i) => e.weiter[i] === globalEnPfad(p) || (NEU_DE.includes(p) && NEU_EN.includes(e.weiter[i]))), `weiter muss die englischen Schwestern der deutschen Ziele nennen (${JSON.stringify(d.weiter.map(globalEnPfad))})`);
  return fehler;
}

const args = process.argv.slice(2);
const ohneLeitfaden = args.includes("--ohne-leitfaden");
const dateien = args.filter((a) => !a.startsWith("--"));
if (!dateien.length) { console.error("Aufruf: npx tsx scripts/pruef-artikel-e530.ts <seite.ts> [<seite-en.ts> …] [--ohne-leitfaden]"); process.exit(2); }
let summe = 0;
const ergebnisse: Geprueft[] = [];
for (const d of dateien) {
  const g = await pruefe(d);
  ergebnisse.push(g);
  summe += g.fehler.length;
  console.log(g.fehler.length ? g.fehler.map((x) => `  FEHLER  ${x}`).join("\n") : `  ok      ${d}`);
}
// Paare: deutsche Seite und englische Schwester, wenn beide genannt sind.
for (const e of ergebnisse.filter((g) => g.s?.sprache === "en")) {
  const d = ergebnisse.find((g) => g.s && g.s.pfad === e.s.schwester);
  if (!d) continue;
  const p = paarFehler(d.s, e.s);
  summe += p.length;
  console.log(p.length ? p.map((x) => `  FEHLER  ${x}`).join("\n") : `  ok      Paar ${d.s.pfad} ↔ ${e.s.pfad}`);
}
// Die Wortwand des Leitfadens (SPERRE, ORT) über die Seiten und ihre Werkzeug-Module.
if (!ohneLeitfaden) {
  const ziel = [...new Set([...dateien.map((d) => path.relative(WURZEL, path.resolve(d))), ...ergebnisse.flatMap((g) => g.werkzeugDateien)])];
  try {
    execFileSync(path.join(WURZEL, "node_modules/.bin/tsx"), ["scripts/pruef-global-leitfaden.ts", "--nur", "SPERRE,ORT", "--knapp", ...ziel], { cwd: WURZEL, stdio: "pipe", encoding: "utf8" });
    console.log(`  ok      Leitfaden (SPERRE, ORT) über ${ziel.length} Datei(en)`);
  } catch (x: any) {
    summe++;
    const zeilen = String(x.stdout ?? "").split("\n").filter((z) => /^(SPERRE|ORT)\b/.test(z) || /SPERRE \d+ · ORT \d+/.test(z));
    console.log(`  FEHLER  Leitfaden meldet Treffer der Stufen SPERRE/ORT:\n${zeilen.slice(0, 40).map((z) => `          ${z}`).join("\n") || String(x.stderr ?? x).slice(0, 600)}`);
  }
}
console.log(`\n${dateien.length} Beitrag/Beiträge geprüft, ${summe} Fehler.`);
process.exit(summe ? 1 : 0);
