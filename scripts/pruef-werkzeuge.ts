/**
 * PRÜFSTAND: DIE WERKZEUG-MODULE DER GLOBAL-RATGEBER (25.11.2026, E-530)
 *
 *   npx tsx scripts/pruef-werkzeuge.ts                         alle Module im Verzeichnis (werkzeuge/index.ts)
 *   npx tsx scripts/pruef-werkzeuge.ts <werkzeuge/key.ts> …    nur diese Dateien (auch vor dem Eintrag ins Verzeichnis)
 *
 * Ohne Datenbank, ohne Netz, ohne Browser. Geprüft wird, was ein Autor vor der Abgabe selbst bestehen muss:
 *   · Bau: Schlüssel = Dateiname, Felder mit Bezeichnung (und Hilfe, Einheit, Optionen) in DE und EN, gültige Grenzen,
 *     zeigeWenn auf ein anderes Feld, Vorgabe vollständig und in ihren Grenzen, mindestens vier Beispiele.
 *   · Rechnen: Vorgabe zweimal gleich (kein „heute“, kein Zufall), jedes Beispiel ohne Ausnahme und ohne NaN, undefined,
 *     Infinity, null oder „[object“; Ergebnis in DE und EN gleich gebaut (gleiche Teile, gleich viele Zeilen, gleiche Daten);
 *     Tabellen passen zum Kopf, `hervor` zeigt auf eine Zeile; Termine mit gültigem Datum; die Kalender-Datei ist gültig
 *     (RFC 5545: CRLF, Faltung, UID je Termin fest, ganztägig) und zweimal gleich.
 *   · Zahlen Dritter: jede mit endlichem Wert, https-Quelle aus den Quellen des Werkzeugs und Stand (Datum ≤ heute).
 *   · Amtliche Proben (`proben`): jede liefert null.
 * Die Wortregeln (Wortwand DE, Wortregeln EN, Leitfaden, Paket- und Bürgschafts-Wand) prüfen die Texte der Module in
 * pruef-wortwand-de, pruef-global-en, pruef-global-leitfaden und pruef-global-seiten §13–§15; pruef-artikel-e530 tut es
 * für eine Seite samt ihrem Werkzeug.
 * Exit 1 bei Fehlern.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  ergebnisTexte, icsFehler, isoGueltig, normalisiere, werkzeugIcs, werkzeugKeys, WERKZEUGE,
  type Werkzeug, type WerkzeugErgebnis,
} from "../shared/fiaon-global-seiten/werkzeuge";

const WURZEL = path.resolve(import.meta.dirname, "..");
const HEUTE = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
const KAPUTT = /\bNaN\b|\bundefined\b|Infinity|\[object|\bnull\b/;
const STEMPEL = "20261125T120000Z";

export interface WerkzeugBefund { fehler: string[]; hinweise: string[]; laeufe: number; proben: number }

/** Alle Befunde zu einem Werkzeug-Modul. `datei` (relativ zur Wurzel) prüft zusätzlich Dateiname = Schlüssel. */
export function werkzeugBefund(w: Werkzeug, o: { datei?: string; erwarteterKey?: string } = {}): WerkzeugBefund {
  const fehler: string[] = []; const hinweise: string[] = [];
  let laeufe = 0; let proben = 0;
  const wo = `Werkzeug ${w.key}`;
  const ok = (b: boolean, t: string) => { if (!b) fehler.push(t); };
  if (o.erwarteterKey) ok(w.key === o.erwarteterKey, `${wo}: key „${w.key}“ weicht vom Schlüssel „${o.erwarteterKey}“ ab`);
  ok(/^[a-z0-9-]+$/.test(w.key), `${wo}: key nur aus a–z, 0–9 und Bindestrich`);
  const datei = o.datei ?? `shared/fiaon-global-seiten/werkzeuge/${w.key}.ts`;
  ok(fs.existsSync(path.join(WURZEL, datei)) && path.basename(datei, ".ts") === w.key, `${wo}: Datei muss shared/fiaon-global-seiten/werkzeuge/${w.key}.ts heißen (Dateiname = key)`);
  if (w.entwurf) hinweise.push(`${wo}: noch ein Gerüst (werkzeugEntwurf) — der Autor füllt die Datei`);

  // ── Felder
  const keys = w.felder.map((f) => f.key);
  ok(keys.length > 0 && new Set(keys).size === keys.length && keys.every((k) => /^[a-z0-9-]+$/.test(k)), `${wo}: Feldschlüssel fehlen, sind doppelt oder enthalten andere Zeichen als a–z, 0–9, - (${keys.join(", ")})`);
  for (const f of w.felder) {
    const fw = `${wo} › ${f.key}`;
    ok(!!f.label?.de?.trim() && !!f.label?.en?.trim(), `${fw}: Bezeichnung deutsch oder englisch fehlt`);
    if (f.hilfe) ok(!!f.hilfe.de?.trim() && !!f.hilfe.en?.trim(), `${fw}: Hilfe deutsch oder englisch fehlt`);
    if (f.typ === "zahl") {
      ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min < f.max && f.schritt > 0, `${fw}: Grenzen oder Schritt ungültig (${f.min} … ${f.max}, Schritt ${f.schritt})`);
      if (f.einheit) ok(!!f.einheit.de.trim() && !!f.einheit.en.trim(), `${fw}: Einheit deutsch oder englisch fehlt`);
      ok(!(f.einheit && f.waehrung), `${fw}: entweder waehrung oder einheit, nicht beides`);
    }
    if (f.typ === "auswahl" || f.typ === "mehrfach") {
      const mindestens = f.typ === "auswahl" ? 2 : 1;
      ok(f.optionen.length >= mindestens && new Set(f.optionen.map((x) => x.key)).size === f.optionen.length
        && f.optionen.every((x) => /^[a-z0-9-]+$/.test(x.key) && !!x.label.de.trim() && !!x.label.en.trim()), `${fw}: Optionen fehlen, sind doppelt, haben einen ungültigen key oder keine Bezeichnung in beiden Sprachen`);
    }
    if (f.typ === "datum") ok(isoGueltig(f.min) && isoGueltig(f.max) && f.min < f.max, `${fw}: Datumsgrenzen ungültig (${f.min} … ${f.max}) — feste Daten, nie „heute“`);
    if (f.zeigeWenn) ok(keys.includes(f.zeigeWenn.feld) && f.zeigeWenn.feld !== f.key && f.zeigeWenn.ist.length > 0, `${fw}: zeigeWenn nennt kein anderes Feld`);
  }

  // ── Vorgabe und Beispiele
  ok(Object.keys(w.vorgabe).every((k) => keys.includes(k)), `${wo}: vorgabe nennt ein Feld, das es nicht gibt`);
  const soll = JSON.stringify(Object.fromEntries(w.felder.map((f) => [f.key, w.vorgabe[f.key]])));
  const ist = JSON.stringify(normalisiere(w, w.vorgabe));
  ok(ist === soll, `${wo}: vorgabe ist unvollständig oder verlässt Grenzen/Optionen — gesäubert ${ist}, geschrieben ${soll}`);
  ok(w.beispiele.length >= 4, `${wo}: nur ${w.beispiele.length} Beispiele (mindestens vier, auch Randfälle)`);

  // ── Rechnen
  for (const sp of ["de", "en"] as const) {
    let a = ""; let b = "";
    try { a = JSON.stringify(w.rechne(w.vorgabe, sp)); b = JSON.stringify(w.rechne(w.vorgabe, sp)); } catch { /* unten gemeldet */ }
    ok(!!a && a === b, `${wo} (${sp}): die Vorgabe rechnet nicht zweimal gleich (Zufall, Uhrzeit, „heute“?)`);
  }
  for (const [i, e] of [w.vorgabe, ...w.beispiele].entries()) {
    const bw = `${wo} ${i === 0 ? "Vorgabe" : `Beispiel ${i}`}`;
    const je: Partial<Record<"de" | "en", WerkzeugErgebnis>> = {};
    for (const sp of ["de", "en"] as const) {
      let r: WerkzeugErgebnis;
      try { r = w.rechne(e, sp); } catch (x) { ok(false, `${bw} (${sp}): rechne wirft „${String(x).slice(0, 120)}“`); continue; }
      laeufe++;
      je[sp] = r;
      const texte = ergebnisTexte(r, sp);
      ok(texte.length > 0, `${bw} (${sp}): leeres Ergebnis`);
      const kaputt = texte.find((t) => KAPUTT.test(t));
      ok(!kaputt, `${bw} (${sp}): „${String(kaputt).slice(0, 110)}“ (NaN, undefined, Infinity, null oder [object)`);
      if (r.ampel) ok(["gruen", "gelb", "rot"].includes(r.ampel.stufe) && !!r.ampel.text.trim(), `${bw} (${sp}): Einschätzung ohne gültige Stufe oder Text`);
      for (const z of r.zeilen ?? []) ok(!!z.label?.trim() && !!z.wert?.trim(), `${bw} (${sp}): Ergebniszeile ohne Bezeichnung oder Wert`);
      if (r.tabelle) {
        const t = r.tabelle;
        ok(t.kopf.length > 0 && t.zeilen.every((z) => z.length === t.kopf.length), `${bw} (${sp}): Tabellenzeilen passen nicht zum Kopf (${t.kopf.length} Spalten)`);
        ok(t.hervor === undefined || (Number.isInteger(t.hervor) && t.hervor >= 0 && t.hervor < t.zeilen.length), `${bw} (${sp}): hervor ${t.hervor} zeigt auf keine Zeile`);
      }
      for (const t of r.termine ?? []) ok(isoGueltig(t.datum) && !!t.titel.trim() && !!t.text.trim(), `${bw} (${sp}): Termin ungültig (${t.datum} „${t.titel}“)`);
      if (r.termine?.length) {
        const ics = werkzeugIcs(r.termine, { rechner: w.key, name: w.key, stempel: STEMPEL, sp });
        const f = icsFehler(ics);
        ok(f.length === 0, `${bw} (${sp}): Kalender-Datei ungültig — ${f.slice(0, 3).join("; ")}`);
        ok(ics === werkzeugIcs(r.termine, { rechner: w.key, name: w.key, stempel: STEMPEL, sp }), `${bw} (${sp}): Kalender-Datei nicht zweimal gleich (UID muss fest sein)`);
      }
    }
    const d = je.de; const n = je.en;
    if (d && n) {
      const form = (r: WerkzeugErgebnis) => JSON.stringify({ a: r.ampel?.stufe ?? null, z: r.zeilen?.length ?? 0, tk: r.tabelle?.kopf.length ?? 0, tz: r.tabelle?.zeilen.length ?? 0, h: r.tabelle?.hervor ?? null, hi: r.hinweise?.length ?? 0, t: (r.termine ?? []).map((x) => x.datum) });
      ok(form(d) === form(n), `${bw}: Ergebnis deutsch und englisch verschieden gebaut — ${form(d)} ↔ ${form(n)}`);
    }
  }

  // ── Quellen und Zahlen Dritter
  for (const q of w.quellen) ok(/^https:\/\/[^\s]+$/.test(q.url) && q.titel.trim().length > 5, `${wo}: Quelle ohne https-Adresse oder Titel: ${q.titel} ${q.url}`);
  if (!w.entwurf) ok(w.quellen.length >= 1, `${wo}: keine Quelle — jede Zahl und Regel Dritter braucht eine`);
  const urls = new Set(w.quellen.map((q) => q.url));
  for (const [name, z] of Object.entries(w.zahlen)) {
    ok(Number.isFinite(z.wert), `${wo} › Zahl ${name}: kein endlicher Wert`);
    ok(/^https:\/\//.test(z.quelle) && urls.has(z.quelle), `${wo} › Zahl ${name}: Quelle ${z.quelle} fehlt oder steht nicht in den Quellen des Werkzeugs`);
    ok(isoGueltig(z.stand) && z.stand <= HEUTE, `${wo} › Zahl ${name}: Stand „${z.stand}“ ist kein Datum oder liegt in der Zukunft`);
  }
  for (const p of w.proben ?? []) {
    proben++;
    let t: string | null;
    try { t = p.pruefe(); } catch (x) { t = `wirft ${String(x).slice(0, 100)}`; }
    ok(t === null, `${wo} › Probe „${p.name}“: ${t}`);
  }
  return { fehler, hinweise, laeufe, proben };
}

// ── Aufruf von der Kommandozeile ─────────────────────────────────────────────
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const dateien = process.argv.slice(2);
  const ziele: { w: Werkzeug; datei?: string; key?: string }[] = [];
  if (dateien.length) {
    for (const d of dateien) {
      const m = await import(pathToFileURL(path.resolve(d)).href);
      if (!m.WERKZEUG) { console.log(`  FEHLER  ${d}: kein Export WERKZEUG`); process.exitCode = 1; continue; }
      ziele.push({ w: m.WERKZEUG as Werkzeug, datei: path.relative(WURZEL, path.resolve(d)) });
    }
  } else for (const key of werkzeugKeys()) ziele.push({ w: WERKZEUGE[key], key });
  let fehler = 0; let laeufe = 0; let proben = 0;
  for (const z of ziele) {
    const b = werkzeugBefund(z.w, { datei: z.datei, erwarteterKey: z.key });
    fehler += b.fehler.length; laeufe += b.laeufe; proben += b.proben;
    for (const f of b.fehler) console.log(`  FEHLER  ${f}`);
    for (const h of b.hinweise) console.log(`  Hinweis ${h}`);
    if (!b.fehler.length) console.log(`  ok      ${z.w.key}${z.w.entwurf ? " (Gerüst)" : ""}`);
  }
  console.log(`\n${ziele.length} Werkzeug(e), ${laeufe} Rechenläufe, ${proben} amtliche Proben, ${fehler} Fehler.`);
  if (fehler) process.exitCode = 1;
}
