/**
 * PRÜFSTAND: DIE 51 US-STAATEN (E-629, 23.12.2026) — ohne Datenbank, ohne Netz.
 *   npx tsx scripts/pruef-us-staaten.ts            alle Regeln (Exit 1 bei Fehlern)
 *   npx tsx scripts/pruef-us-staaten.ts --teil     nur die schon vorhandenen Datensätze (während der Recherche)
 *
 *  1 DATEN      51 Datensätze, Pflichtfelder, https-Quellen, DE und EN gleich viele Punkte, generierte Dateien aktuell
 *  2 WORTE      Hauswortwand deutsch/englisch über jeden Satz (dieselben Regeln wie die übrigen Seiten)
 *  3 SEITEN     Titel, Beschreibung, Adressen, Abschnitte; keine zwei Seiten sagen im Fließtext dasselbe (kein Abklatsch)
 *  4 ZAHLEN     Beträge im Text = Beträge im Datensatz; Karte, Nachbarn und Ränge vollständig
 *  5 GEWICHT    der Browser lädt weder die Datensätze noch das volle Register
 */
import fs from "node:fs";
import path from "node:path";
import { titelPixel, beschreibungPixel, TITEL_MAX_PX, BESCHREIBUNG_MAX_PX } from "../shared/fiaon-pixel";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { wandPruefen } from "../shared/fiaon-wortverbote";
import { GLOBAL_EN_PFADE } from "../shared/fiaon-global-pfade";
import { STAAT_KACHEL, STAAT_NACHBARN } from "../shared/fiaon-global-seiten/us-staaten/karte";
import { STAATEN_KURZ, STAATEN_MIT_SEITE, kostenRang, laufendText, staatPfad, staatTitel, staatBeschreibung, usd } from "../shared/fiaon-global-seiten/us-staaten/liste";
import { STAAT_DATEN } from "../shared/fiaon-global-seiten/us-staaten/daten/index";
import { staatSeite } from "../shared/fiaon-global-seiten/us-staaten/seite";
import { staatenUebersicht } from "../shared/fiaon-global-seiten/us-staaten/uebersicht";
import { staatenDateien } from "./us-staaten-erzeugen";

const TEIL = process.argv.includes("--teil");
let gut = 0; const rot: string[] = [];
const ok = (b: boolean, t: string, mehr = "") => { if (b) gut++; else rot.push(`${t}${mehr ? ` — ${mehr}` : ""}`); };
const CODES = Object.keys(STAAT_KACHEL).sort();

// 1 DATEN
ok(CODES.length === 51, "Kachelkarte kennt 51 Staaten", String(CODES.length));
ok(new Set(Object.values(STAAT_KACHEL).map((x) => x.join("/"))).size === 51, "jede Kachel hat ihren eigenen Platz");
if (!TEIL) ok(JSON.stringify(STAAT_DATEN.map((d) => d.code).sort()) === JSON.stringify(CODES), "51 Datensätze", CODES.filter((c) => !STAAT_DATEN.some((d) => d.code === c)).join(" "));
for (const d of staatenDateien()) ok(fs.existsSync(d.pfad) && fs.readFileSync(d.pfad, "utf8") === d.inhalt, `${path.basename(path.dirname(d.pfad))}/${path.basename(d.pfad)} ist aktuell`, "npx tsx scripts/us-staaten-erzeugen.ts");
const https = (u: string | undefined) => !!u && /^https:\/\/[^\s]+$/.test(u);
for (const d of STAAT_DATEN) {
  const c = d.code;
  ok(/^[a-z]+(-[a-z]+)*$/.test(d.slug), `${c}: slug`, d.slug);
  for (const [n, v] of [["gruendung", d.gruendung.usd], ["laufend", d.laufend.usd], ["ausland", d.ausland.usd]] as const) ok(typeof v === "number" && v >= 0 && v <= 1200, `${c}: ${n} ist ein plausibler Betrag`, String(v));
  ok(d.gruendung.usd >= 30, `${c}: Gründungsgebühr mindestens 30 $`, String(d.gruendung.usd));
  ok(d.laufend.turnus !== "keine" || d.laufend.usd === 0, `${c}: Turnus „keine“ nur ohne Betrag`);
  if (d.laufend.turnus !== "keine") ok(!!d.laufend.name.trim() && !/[äöüß$]|\bund\b|mindestens/.test(d.laufend.name) && !!d.laufend.frist_de.trim() && !!d.laufend.frist_en.trim(), `${c}: Meldung mit Name und Frist`);
  for (const [n, u] of [["gruendung", d.gruendung.url], ["laufend", d.laufend.url], ["ausland", d.ausland.url], ["kst", d.steuer.koerperschaft.url], ["est", d.steuer.einkommen.url], ["ust", d.steuer.umsatz.url]] as const) ok(https(u), `${c}: Quelle zu ${n}`, u);
  const zahl = (l: { de: string[]; en: string[] }, von: number, bis: number, n: string) => { ok(l.de.length === l.en.length, `${c}: ${n} DE = EN`, `${l.de.length}/${l.en.length}`); ok(l.de.length >= von && l.de.length <= bis, `${c}: ${n} ${von} bis ${bis}`, String(l.de.length)); };
  zahl(d.vorteile, 4, 6, "Vorteile"); zahl(d.nachteile, 3, 5, "Nachteile"); zahl(d.passt, 3, 4, "passt"); zahl(d.passt_weniger, 2, 3, "passt weniger");
  ok(d.fragen.length === 3, `${c}: drei Fragen`, String(d.fragen.length));
  ok(d.quellen.length >= 4 && d.quellen.every((q) => https(q.url) && q.titel && q.titel_en) && new Set(d.quellen.map((q) => q.url)).size === d.quellen.length, `${c}: mindestens vier verschiedene https-Quellen`);
  ok(d.wirtschaft.length >= 2 && d.wirtschaft.length <= 4 && d.wirtschaft.every((w) => https(w.url)), `${c}: zwei bis vier Sätze zur Wirtschaft mit Quelle`);
}

// 2 WORTE
const texte = (x: unknown, pfad = ""): [string, string][] => (typeof x === "string" ? [[pfad, x]] : Array.isArray(x) ? x.flatMap((y, i) => texte(y, `${pfad}.${i}`)) : x && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => texte(v, `${pfad}.${k}`)) : []);
const ANGST = [/\bentscheide[nt]\b/i, /keine Zusage/i, /unverbindlich/i, /ohne Gewähr/i, /steuerfrei/i, /Steuern? spar/i, /Steueroase/i, /\bdecides?\b/i, /tax[- ]free/i, /without obligation/i, /tax haven/i];
// Amtliche Namen bleiben, wie sie heißen (Articles of Organization, International Trade Center …).
const AMTLICH = /\bState Business License\b|\b(articles|certificate|notice)s? of organization\b|\bOrganization of American States\b|\b[A-Z]\w+ (Trade|Medical|Space|Data) Center\b|\bCenter for [A-Z]\w+/gi;
const US_WORT = /\b((?!size\b|sized\b|prize\b|seize\b)\w*(?:ization|izations|izing|ize|ized)|color|center|labor|favor|program|license[ds]?(?= (?:is|are) )|fulfillment|check(?=s? (?:payable)))\b/i;
// Solange Nachbarn oder DE/FL/WY fehlen (--teil), prüft er die Rohtexte statt der fertigen Seiten.
const seiteBaubar = (c: string) => [...(STAAT_NACHBARN[c] ?? []), "DE", "FL", "WY"].every((n) => STAAT_DATEN.some((d) => d.code === n));
const nurSprache = (d: unknown, sp: "de" | "en") => Object.fromEntries(texte(d).filter(([p]) => (sp === "en" ? /_en\b|\.en\b/ : /_de\b|\.de\b/).test(p)).map(([p, t]) => [p, t]));
for (const d of STAAT_DATEN) for (const sp of ["de", "en"] as const) {
  const s = (seiteBaubar(d.code) ? staatSeite(d, sp) : nurSprache(d, sp)) as any;
  const { quellen: _q, seo: _s, ...rest } = s;
  for (const [p, t] of texte(rest)) {
    if (/pfad|weiter|url|kennung|stand|erschienen|schwester|\.typ$|\.id$/.test(p)) continue;
    const funde = sp === "de" ? [...globalWortPruefen(t).map((x) => x.treffer), ...wandPruefen(t, ["aufgabe_an_betreuer"]).map((x: any) => x.treffer ?? x.hinweis)] : globalWortPruefenEn(t).map((x) => x.treffer);
    ok(!funde.length, `${d.code} ${sp} ${p}: Wortwand`, `${funde.join(", ")} in „${t.slice(0, 140)}“`);
    const a = ANGST.find((r) => r.test(t)); ok(!a, `${d.code} ${sp} ${p}: ${a}`, t.slice(0, 140));
    if (sp === "en") { const u = t.replace(AMTLICH, "").match(US_WORT); ok(!u, `${d.code} en ${p}: amerikanische Schreibweise`, `${u?.[0]} in “${t.slice(0, 120)}”`); }
    ok(!/undefined|NaN|\[object|\s{2,}|\.\./.test(t), `${d.code} ${sp} ${p}: sauberer Text`, t.slice(0, 140));
    if (sp === "en") ok(!/\d,\d{2}\s?%|\d\s?\$/.test(t), `${d.code} en ${p}: englische Zahlen`, t.slice(0, 120)); else ok(!/\$\d|\d\.\d{1,2}\s?%/.test(t), `${d.code} de ${p}: deutsche Zahlen`, t.slice(0, 120));
  }
}

// 3 SEITEN
const titel = new Set<string>();
for (const k of STAATEN_MIT_SEITE) for (const sp of ["de", "en"] as const) {
  const t = staatTitel(k, sp), b = staatBeschreibung(k, sp);
  ok(t.length <= 62 && titelPixel(t) <= TITEL_MAX_PX && t.endsWith(" — FIAON Global"), `${k.code} ${sp}: Titel passt`, `${t} (${titelPixel(t)} px)`);
  ok(b.length >= 110 && b.length <= 155 && beschreibungPixel(b) <= BESCHREIBUNG_MAX_PX, `${k.code} ${sp}: Beschreibung passt`, `${b.length}: ${b}`);
  ok(!titel.has(t), `${k.code} ${sp}: Titel einmalig`, t); titel.add(t);
  ok(GLOBAL_EN_PFADE[staatPfad(k, "de")] === staatPfad(k, "en"), `${k.code}: Sprachpaar in fiaon-global-pfade.ts`, `${staatPfad(k, "de")} → ${GLOBAL_EN_PFADE[staatPfad(k, "de")]}`);
}
const saetze = new Map<string, string>();
for (const d of STAAT_DATEN) for (const t of [...d.vorteile.de, ...d.nachteile.de, ...d.passt.de, ...d.passt_weniger.de, d.besonderheit.de, ...d.wirtschaft.map((w) => w.de)]) {
  const k = t.toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim(); const vor = saetze.get(k);
  ok(!vor, `${d.code}: Satz steht wortgleich auch bei ${vor}`, t.slice(0, 120)); saetze.set(k, d.code);
}
if (STAAT_DATEN.length === CODES.length) for (const sp of ["de", "en"] as const) { const u = staatenUebersicht(sp); ok(u.seo.titel.length <= 62 && titelPixel(u.seo.titel) <= TITEL_MAX_PX && u.seo.beschreibung.length >= 110 && u.seo.beschreibung.length <= 155 && beschreibungPixel(u.seo.beschreibung) <= BESCHREIBUNG_MAX_PX, `Übersicht ${sp}: Kopf passt`, `${u.seo.titel.length}/${titelPixel(u.seo.titel)} · ${u.seo.beschreibung.length}/${beschreibungPixel(u.seo.beschreibung)}`); }

// 4 ZAHLEN
for (const d of STAAT_DATEN) {
  const k = STAATEN_KURZ.find((x) => x.code === d.code)!;
  ok(!!STAAT_NACHBARN[d.code]?.length && STAAT_NACHBARN[d.code].every((n) => CODES.includes(n) && n !== d.code), `${d.code}: Nachbarn`);
  ok(d.fragen[0].a_de.includes(usd(k.gruendung, "de")), `${d.code}: erste Antwort nennt die Gründungsgebühr`, `${usd(k.gruendung, "de")} fehlt in „${d.fragen[0].a_de}“`);
  ok(d.fragen[0].a_en.includes(usd(k.gruendung, "en")), `${d.code}: first answer names the formation fee`, d.fragen[0].a_en);
  if (k.laufend) ok([...d.fragen.map((f) => f.a_de), ...d.vorteile.de, ...d.nachteile.de].some((t) => t.includes(usd(k.laufend, "de"))), `${d.code}: laufender Betrag steht im Text`, laufendText(k, "de"));
  const r = kostenRang(k); ok(r.rang >= 1 && r.rang <= STAATEN_KURZ.length, `${d.code}: Rang`);
}
if (!TEIL) for (const [a, l] of Object.entries(STAAT_NACHBARN)) for (const b of l) if (!["AK", "HI"].includes(a) && !["AK", "HI"].includes(b)) ok((STAAT_NACHBARN[b] ?? []).includes(a), `Nachbarn gegenseitig: ${a} ↔ ${b}`);

// 5 GEWICHT
const lies = (f: string) => fs.readFileSync(f, "utf8");
const clientDateien = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? clientDateien(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
for (const f of clientDateien("client/src")) ok(!/fiaon-global-seiten\/(alle|us-staaten\/(alle|daten\/index))"/.test(lies(f)), `${f}: lädt nicht das volle Register`);
ok(!/daten\/|\.\/alle|us-staaten\/alle/.test(lies("shared/fiaon-global-seiten/index.ts").replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "")), "index.ts zieht keine Datensätze herein");
const kb = Buffer.byteLength(lies("shared/fiaon-global-seiten/us-staaten/liste-daten.ts")) / 1024;
ok(kb < 64, "liste-daten.ts bleibt klein (unter 64 KB)", `${kb.toFixed(0)} KB`);

for (const r of rot.slice(0, 400)) console.log("ROT ", r);
console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gut} geprüft, ${rot.length} rot · ${STAAT_DATEN.length} Datensätze · Liste ${kb.toFixed(0)} KB`);
if (rot.length) process.exitCode = 1;
