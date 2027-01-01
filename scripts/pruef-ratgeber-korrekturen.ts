// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND — KORREKTUREN AN VERÖFFENTLICHTEN BEITRÄGEN (E-629, E-632)
// ═══════════════════════════════════════════════════════════════════════════
// Aufruf: npx tsx scripts/pruef-ratgeber-korrekturen.ts [sicherung.json]
// Ohne Datei: Form der Liste, Wortregeln, Wiederholbarkeit, Rückweg an einer nachgebauten Datenbank.
// Mit Datei (Lesekopie der Tabelle, liegt nicht im Repo): jede Zeile greift genau einmal, danach stehen keine alten Pakete,
// Preise und Formeln mehr in den Beiträgen, und kein Beitrag nennt § 31 BDSG noch als geltendes Recht (seit 20.11.2026 § 37a, E-632).
// Aufruf: npx tsx scripts/pruef-ratgeber-korrekturen.ts [sicherung.json] — danach läuft auch die Suche über alle Quelltexte.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const { KORREKTUR_FELDER, korrekturStand, korrigiereBeitrag, ratgeberKorrigieren } = await import("../server/lib/fiaon-ratgeber-korrekturen");
const { RATGEBER_KORREKTUREN: L } = await import("../server/lib/fiaon-ratgeber-korrekturen-daten");
const { wandPruefen } = await import("../shared/fiaon-wortverbote");
const { GLOBAL_SCHAERFER } = await import("../shared/fiaon-global-wortregeln");
const { altesScoringRecht } = await import("../shared/fiaon-ratgeber");
const { RATGEBER_UMZUG } = await import("../server/lib/fiaon-ratgeber-neufassungen");

let gruen = 0; const rot: string[] = [];
const ok = (b: boolean, was: string) => { if (b) gruen++; else rot.push(was); };
const zahl = (text: string, teil: string) => text.split(teil).length - 1;
const ohneLinks = (t: string) => t.replace(/\]\([^)\s]*\)/g, "]").replace(/https?:\/\/\S+/g, " ");

// 1 · Form der Liste
ok(L.length > 300, `nur ${L.length} Zeilen in der Liste`);
const gesehen = new Set<string>();
for (const [i, k] of L.entries()) {
  const wo = `Zeile ${i + 1} (${k.slug.slice(0, 40)}, ${k.feld})`;
  ok(/^[a-z0-9-]+$/.test(k.slug), `${wo}: Adresse unlesbar`);
  ok((KORREKTUR_FELDER as readonly string[]).includes(k.feld), `${wo}: Feld ${k.feld} gibt es nicht`);
  ok(!!k.alt && k.alt !== k.neu, `${wo}: ohne Wirkung`);
  ok(!/undefined|\[object|TODO|XXX/.test(k.neu), `${wo}: Baurest im neuen Text`);
  ok(zahl(k.neu, "**") % 2 === zahl(k.alt, "**") % 2, `${wo}: Fettung nicht geschlossen`);
  const s = `${k.slug}|${k.feld}|${k.alt}`; ok(!gesehen.has(s), `${wo}: doppelt`); gesehen.add(s);
  // Nur NEUE Verstöße zählen: Was im alten Satz schon stand, hat die Redaktion damals bewusst durchgelassen (Zitat, Gesetzesname).
  const alt = ohneLinks(k.alt), neu = ohneLinks(k.neu);
  for (const f of wandPruefen(neu).filter((x: any) => x.art === "verboten")) ok(alt.includes(f.treffer), `${wo}: neues gesperrtes Wort „${f.treffer}“`);
  for (const r of GLOBAL_SCHAERFER) { const m = neu.match(r.muster); if (m) ok(r.muster.test(alt), `${wo}: Global-Regel „${m[0].slice(0, 40)}“ — ${r.grund}`); r.muster.lastIndex = 0; }
  ok(!altesScoringRecht(k.neu), `${wo}: neuer Text nennt altes Recht „${altesScoringRecht(k.neu)}“`);
  ok(!/(^|\s)(du|dich|dir|dein\w*)(\s|$)/i.test(neu.replace(/\bDir\b/g, "")) || /(^|\s)(du|dich|dir|dein\w*)(\s|$)/i.test(alt), `${wo}: Du-Form`);
}

// 2 · An einer nachgebauten Datenbank: einmal anwenden, zweimal starten, Rückweg vorhanden, fremde Beiträge unberührt
const slugs = [...new Set(L.map((k) => k.slug))];
const leer = (slug: string, id: number) => ({ id, slug, sprache: "de", bereich: "business", titel: "T", untertitel: "U", teaser: "E", inhalt: "I", faq: [] as any[], meta_titel: "MT", meta_beschreibung: "MB", schlagworte: [] as string[], korrektur_stand: null as string | null, vorfassung: null as any });
const tabelle: any[] = slugs.map((s, i) => leer(s, i + 1)); tabelle.push(leer("fremder-beitrag", 9999));
for (const k of L) { const z = tabelle.find((x) => x.slug === k.slug)!; if (k.feld === "faq") z.faq.push({ frage: "F", antwort: k.alt }); else if (k.feld === "schlagworte") z.schlagworte.push(k.alt); else z[k.feld] = `${z[k.feld]}\n${k.alt}`; }
const vorher = JSON.parse(JSON.stringify(tabelle)); let schreibt = 0;
const sql: any = async (teile: TemplateStringsArray, ...w: any[]) => {
  const q = teile.join("?");
  if (/ALTER TABLE/.test(q)) return [];
  if (/SELECT \*/.test(q)) return tabelle.filter((z) => w[0].includes(z.slug) && z.korrektur_stand !== w[1]).map((z) => ({ ...z }));
  if (/SET korrektur_stand = \?\s+WHERE id/.test(q)) { tabelle.find((z) => z.id === w[1])!.korrektur_stand = w[0]; return []; }
  if (/UPDATE fiaon_ratgeber SET titel/.test(q)) {
    const [titel, untertitel, teaser, inhalt, faq, sw, mt, mb, , vor, stand, id, alterInhalt] = w; const z = tabelle.find((x) => x.id === id)!;
    ok(z.inhalt === alterInhalt, `${z.slug}: schreibt ohne Abgleich mit dem alten Inhalt`);
    Object.assign(z, { titel, untertitel, teaser, inhalt, faq: JSON.parse(faq), schlagworte: JSON.parse(sw), meta_titel: mt, meta_beschreibung: mb, korrektur_stand: stand, vorfassung: z.vorfassung ?? JSON.parse(vor) }); schreibt++;
    return [{ slug: z.slug, sprache: z.sprache, bereich: z.bereich }];
  }
  throw new Error(`unerwartete Abfrage: ${q.slice(0, 90)}`);
};
const log = console.log; console.log = () => {};
const ersteRunde = await ratgeberKorrigieren(sql); const nachRunde1 = JSON.stringify(tabelle);
const zweiteRunde = await ratgeberKorrigieren(sql);
// E-632: Wächst die Liste, ändert sich ihre Kennung und sie läuft ganz neu durch — auch dann darf sich an fertigen Texten nichts ändern.
const texte = (t: any[]) => JSON.stringify(t.map((z) => KORREKTUR_FELDER.map((f) => z[f]))); const vorListe = texte(tabelle), schreibt1 = schreibt;
for (const z of tabelle) z.korrektur_stand = z.slug === "fremder-beitrag" ? null : "aeltere-liste";
await ratgeberKorrigieren(sql); console.log = log;
ok(texte(tabelle) === vorListe && schreibt === schreibt1, "gewachsene Liste ändert fertige Texte noch einmal"); schreibt = schreibt1;
ok(ersteRunde.length === slugs.length, `erste Runde: ${ersteRunde.length} von ${slugs.length} Beiträgen geändert`);
ok(zweiteRunde.length === 0 && JSON.stringify(tabelle) === nachRunde1 && schreibt === slugs.length, "zweiter Start ändert noch einmal etwas");
for (const z of tabelle) {
  const v = vorher.find((x: any) => x.id === z.id)!;
  ok(z.slug === v.slug, `${v.slug}: Adresse geändert`);
  if (z.slug === "fremder-beitrag") { ok(JSON.stringify(z) === JSON.stringify(v), "fremder Beitrag geändert"); continue; }
  ok(z.korrektur_stand === korrekturStand(), `${z.slug}: Stand fehlt`);
  ok(!!z.vorfassung && z.vorfassung.inhalt === v.inhalt && JSON.stringify(z.vorfassung.faq) === JSON.stringify(v.faq), `${z.slug}: Vorfassung fehlt oder stimmt nicht`);
}

// 3 · An der Lesekopie der echten Tabelle
const datei = process.argv[2] ?? "";
if (datei && existsSync(datei)) {
  const roh = readFileSync(datei, "utf8"); const zeilen: any[] = JSON.parse(roh.slice(roh.indexOf("["), roh.lastIndexOf("]") + 1));
  for (const slug of slugs) {
    const z = zeilen.find((x) => x.slug === slug);
    // Umgezogen (E-698): Die alte Adresse gibt es nicht mehr, dafür muss die neue dastehen.
    if (!z && RATGEBER_UMZUG[slug]) { ok(zeilen.some((x) => x.slug === RATGEBER_UMZUG[slug]), `${slug}: umgezogen, aber die neue Adresse fehlt`); continue; }
    ok(!!z, `${slug}: nicht in der Lesekopie`); if (!z) continue;
    const { neu, offen } = korrigiereBeitrag(z); const schonGelaufen = !!z.korrektur_stand;
    for (const k of offen) ok(schonGelaufen && !JSON.stringify(neu[k.feld]).replace(JSON.stringify(k.neu).slice(1, -1), "").includes(JSON.stringify(k.alt).slice(1, -1)), `${slug} (${k.feld}): greift nicht — ${k.alt.slice(0, 70)}`);
    const zwei = korrigiereBeitrag(neu); ok(zwei.treffer === 0, `${slug}: zweiter Lauf ändert noch einmal ${zwei.treffer} Stellen`);
    const text = `${neu.titel}\n${neu.untertitel ?? ""}\n${neu.teaser}\n${neu.inhalt}\n${typeof neu.faq === "string" ? neu.faq : JSON.stringify(neu.faq)}`;
    for (const m of [/Global (?:Struktur|Banking|VIP)\b/, /Global Kapital\b/, /2\.499 €|4\.999 €|6\.999 €|35\.999 €/, /#pakete/, /Konfigurator/, /[Tt]eam in Miami/, /(?:Rahmen|Karte|Finanzierung|Darlehen|Antrag) entscheidet (?:allein |immer |stets )?das (?:jeweilige )?Institut/, /[Mm]it Ihrem Auftrag/, / {2,}\S/])
      ok(!m.test(text.replace(/\n */g, "\n").replace(/\|[^\n]*/g, "")), `${slug}: noch enthalten ${text.match(m)?.[0]}`);
    // E-700: Ein neu hinzugekommener Abschnitt „## Quellen“ ist gewollt (amtliche Belege), sonst bleibt die Gliederung stehen.
    const abschnitte = (t: string) => (t.match(/^## (?!Quellen\s*$)/gm) ?? []).length, quellen = (t: string) => (t.match(/^## Quellen\s*$/gm) ?? []).length;
    ok(abschnitte(neu.inhalt) === abschnitte(z.inhalt) && quellen(neu.inhalt) <= 1, `${slug}: Zahl der Abschnitte geändert`);
    ok(neu.inhalt.length > z.inhalt.length * 0.75, `${slug}: zu viel gestrichen (${neu.inhalt.length} von ${z.inhalt.length})`);
    ok((neu.titel ?? "").length <= 140 && (neu.meta_titel ?? "").length <= 75 && (neu.meta_beschreibung ?? "").length <= 175, `${slug}: Titel oder Beschreibung zu lang`);
  }
  for (const z of zeilen) {
    const n = korrigiereBeitrag(z).neu; const fund = altesScoringRecht(KORREKTUR_FELDER.map((f) => (typeof n[f] === "string" ? n[f] : JSON.stringify(n[f] ?? ""))).join("\n"));
    ok(!fund, `${z.slug} (${z.bereich}, ${z.status}): altes Recht „${fund}“`);
  }
}

// 4 · Alle Quelltexte: § 31 BDSG nirgends mehr als geltendes Recht. Ausgenommen: AGB samt Archiv und der Global-Vertrag (Justin entscheidet,
// E-632), die Korrekturliste (nennt den alten Satz) und die Stellen, die die Regel selbst beschreiben.
const AUSNAHME = /agb\.tsx$|agb-archiv\/|fiaon-global-angebot\.ts$|korrekturen-daten\.ts$|shared\/fiaon-ratgeber\.ts$/;
let dateien = 0;
for (const ordner of ["shared", "server", "client/src"]) for (const f of readdirSync(ordner, { recursive: true }) as string[]) {
  const pfad = `${ordner}/${f}`; if (!/\.tsx?$/.test(pfad) || AUSNAHME.test(pfad)) continue;
  dateien++; const fund = altesScoringRecht(readFileSync(pfad, "utf8")); ok(!fund, `${pfad}: altes Recht „${fund}“`);
}
ok(dateien > 500, `nur ${dateien} Quelltexte gelesen`);
for (const r of rot.slice(0, 60)) console.log("ROT ·", r);
console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gruen} geprüft, ${rot.length} rot · ${L.length} Zeilen, ${slugs.length} Beiträge`);
process.exit(rot.length ? 1 : 0);
