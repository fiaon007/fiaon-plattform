// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND — NEUFASSUNG MIT UMZUG (E-698, 01.01.2027)
// ═══════════════════════════════════════════════════════════════════════════
// Aufruf: npx tsx scripts/pruef-ratgeber-neufassungen.ts — ohne Datenbank.
// Hält: jede Neufassung besteht die strenge Redaktionsprüfung, ihre Adresse ist neu und sauber, der Umzug läuft genau einmal, die Vorfassung
// bleibt liegen, die alte Adresse zeigt erst weiter, wenn die neue steht, und alle drei Lesewege (Route, Vorrenderer, Schnittstelle) kennen sie.
// E-700: dazu die zusammengelegten Doppel — archiviert statt gelöscht, genau einmal, nie ohne veröffentlichtes Ziel, kein Verweis mehr auf die alte Adresse.
import { readdirSync, readFileSync } from "node:fs";
process.env.DATABASE_URL ||= "postgres://nie:nie@127.0.0.1:1/nie";

const { RATGEBER_NEUFASSUNGEN: L, RATGEBER_ZUSAMMENLEGUNGEN: Z, RATGEBER_UMZUG, ratgeberNeufassen, ratgeberZusammenlegen, ratgeberUmzugsziel } = await import("../server/lib/fiaon-ratgeber-neufassungen");
const { pruefstand, altesScoringRecht, slugify } = await import("../shared/fiaon-ratgeber");
const { linkZiele } = await import("../server/lib/fiaon-ratgeber-redaktion");
const { ratgeberTitel } = await import("../server/lib/fiaon-ratgeber-seo");
const { titelPixel, TITEL_MAX_PX } = await import("../shared/fiaon-pixel");

let gruen = 0; const rot: string[] = [];
const ok = (b: boolean, was: string) => { if (b) gruen++; else rot.push(was); };
const sinne = (t: string) => t.replace(/\]\([^)\s]*\)/g, "]").replace(/https?:\/\/\S+/g, " ");

for (const n of L) {
  const wo = n.slug.slice(0, 40);
  ok(n.slug === slugify(n.slug) && n.slug.length <= 90 && n.slug !== n.alterSlug, `${wo}: Adresse unsauber`);
  ok(!Object.prototype.hasOwnProperty.call(RATGEBER_UMZUG, n.slug), `${wo}: Weiterleitung auf eine Adresse, die selbst umzieht`);
  const erlaubteLinks = linkZiele("privat").map((z: any) => z.pfad).concat(["/ratgeber/schufa-eintrag-verjaehrung", "/ratgeber"]);
  const p = pruefstand({ titel: n.titel, teaser: n.teaser, inhalt: n.inhalt, faq: n.faq, metaTitel: n.metaTitel, metaBeschreibung: n.metaBeschreibung, keyword: n.keyword }, { streng: true, bereich: "privat", erlaubteLinks } as any);
  for (const x of p.punkte) ok(x.art === "ok", `${wo}: ${x.art} — ${x.text}`);
  const alles = sinne([n.titel, n.untertitel, n.teaser, n.metaTitel, n.metaBeschreibung, n.inhalt, ...n.faq.flatMap((f) => [f.frage, f.antwort])].join("\n"));
  ok(!/[—–]/.test(alles), `${wo}: Gedankenstrich im Text`);
  ok(!/nicht nur\b[^.]*sondern auch/i.test(alles), `${wo}: „nicht nur … sondern auch“`);
  ok(!altesScoringRecht(alles), `${wo}: altes Scoring-Recht`);
  ok(titelPixel(ratgeberTitel(n.metaTitel)) <= TITEL_MAX_PX, `${wo}: Titel zu breit (${titelPixel(ratgeberTitel(n.metaTitel))} px)`);
  ok(n.metaBeschreibung.length >= 110 && n.metaBeschreibung.length <= 155, `${wo}: Beschreibung ${n.metaBeschreibung.length} Zeichen`);
}

// Umzug an einer nachgebauten Tabelle: einmal, mit Vorfassung, danach tut er nichts mehr; fremde Zeilen bleiben.
const tabelle: any[] = [...L.map((n, i) => ({ id: i + 1, slug: n.alterSlug, status: "veroeffentlicht", sprache: "de", bereich: "privat", titel: "alt", inhalt: "alter Text", vorfassung: { titel: "noch älter" } })),
  { id: 99, slug: "fremder-beitrag", status: "veroeffentlicht", sprache: "de", bereich: "privat", titel: "fremd", inhalt: "fremd", vorfassung: null }];
let abfragen = 0;
const sql: any = async (teile: TemplateStringsArray, ...w: any[]) => {
  const q = teile.join("?"); abfragen++;
  if (/ALTER TABLE/.test(q)) return [];
  if (/^\s*SELECT slug FROM fiaon_ratgeber WHERE slug = \? AND status = 'veroeffentlicht'/.test(q)) return tabelle.filter((z) => z.slug === w[0] && z.status === "veroeffentlicht").map((z) => ({ slug: z.slug }));
  if (/UPDATE fiaon_ratgeber SET/.test(q)) {
    ok(/'davor', vorfassung/.test(q) && /'slug', slug/.test(q) && /'inhalt', inhalt/.test(q), "Vorfassung unvollständig");
    const [neu, titel, untertitel, teaser, inhalt] = w; const alt = w[w.length - 2], gleich = w[w.length - 1];
    ok(gleich === neu, "Schutz gegen doppelte Adresse prüft die falsche Adresse");
    const z = tabelle.find((x) => x.slug === alt); if (!z || tabelle.some((x) => x.slug === neu)) return [];
    Object.assign(z, { vorfassung: { slug: z.slug, titel: z.titel, inhalt: z.inhalt, davor: z.vorfassung }, slug: neu, titel, untertitel, teaser, inhalt });
    return [{ slug: z.slug, sprache: z.sprache, bereich: z.bereich }];
  }
  throw new Error(`unerwartete Abfrage: ${q.slice(0, 90)}`);
};
const log = console.log; console.log = () => {};
for (const n of L) ok((await ratgeberUmzugsziel(sql, n.alterSlug)) === null, `${n.alterSlug}: leitet weiter, bevor die neue Fassung steht`);
const erste = await ratgeberNeufassen(sql); const stand = JSON.stringify(tabelle); const zweite = await ratgeberNeufassen(sql); console.log = log;
ok(erste.length === L.length, `erste Runde: ${erste.length} von ${L.length}`);
ok(zweite.length === 0 && JSON.stringify(tabelle) === stand, "zweiter Start ändert noch einmal etwas");
for (const n of L) {
  const z = tabelle.find((x) => x.slug === n.slug);
  ok(!!z && z.inhalt === n.inhalt && z.vorfassung.slug === n.alterSlug && z.vorfassung.inhalt === "alter Text" && z.vorfassung.davor?.titel === "noch älter", `${n.slug}: Inhalt oder Rückweg stimmt nicht`);
  ok((await ratgeberUmzugsziel(sql, n.alterSlug)) === n.slug, `${n.alterSlug}: leitet nicht weiter`);
}
abfragen = 0; ok((await ratgeberUmzugsziel(sql, "schufa-eintrag-verjaehrung")) === null && (await ratgeberUmzugsziel(sql, "constructor")) === null && abfragen === 0, "fragt die Tabelle auch für fremde Adressen");
ok(JSON.stringify(tabelle.find((z) => z.id === 99)).includes("fremd"), "fremder Beitrag geändert");

// Zusammengelegte Doppel (E-700)
const alteAdressen = Z.map((z) => z.alterSlug);
ok(new Set(alteAdressen).size === Z.length && Z.every((z) => z.alterSlug !== z.ziel && !Object.prototype.hasOwnProperty.call(RATGEBER_UMZUG, z.ziel) && RATGEBER_UMZUG[z.alterSlug] === z.ziel), "Zusammenlegung: doppelt, im Kreis oder ohne Weiterleitung");
const t2: any[] = [...Z.flatMap((z, i) => [{ id: 100 + i, slug: z.alterSlug, status: "veroeffentlicht", inhalt: "alter Text", vorfassung: { titel: "noch älter" } }, { id: 200 + i, slug: z.ziel, status: i === 0 ? "entwurf" : "veroeffentlicht", inhalt: "ziel", vorfassung: null }]), { id: 300, slug: "fremder-beitrag", status: "veroeffentlicht", inhalt: "fremd", vorfassung: null }];
const sql2: any = async (teile: TemplateStringsArray, ...w: any[]) => {
  const q = teile.join("?");
  if (/ALTER TABLE/.test(q)) return [];
  ok(/status = 'archiv'/.test(q) && !/DELETE/i.test(q) && /'davor', vorfassung/.test(q) && /'inhalt', inhalt/.test(q) && /x\.status = 'veroeffentlicht'/.test(q) && /AND status = 'veroeffentlicht'/.test(q) && /IS DISTINCT FROM/.test(q), "Zusammenlegung: Abfrage ohne Rückweg oder ohne Schutz");
  const [ziel, alt, merk, ziel2] = w; ok(ziel === merk && ziel === ziel2, "Zusammenlegung: prüft ein anderes Ziel");
  const z = t2.find((x) => x.slug === alt && x.status === "veroeffentlicht" && x.vorfassung?.zusammengelegtMit !== ziel);
  if (!z || !t2.some((x) => x.slug === ziel && x.status === "veroeffentlicht")) return [];
  Object.assign(z, { vorfassung: { slug: z.slug, inhalt: z.inhalt, status: z.status, zusammengelegtMit: ziel, davor: z.vorfassung }, status: "archiv" });
  return [{ slug: z.slug, sprache: "de", bereich: "privat" }];
};
console.log = () => {};
const lauf1 = await ratgeberZusammenlegen(sql2); ok(lauf1.length === Z.length - 1 && t2.find((z) => z.id === 100)!.status === "veroeffentlicht", "Zusammenlegung ohne veröffentlichtes Ziel");
t2.find((z) => z.id === 200)!.status = "veroeffentlicht"; const lauf2 = await ratgeberZusammenlegen(sql2); ok(lauf2.length === 1, "Zusammenlegung holt das Ziel nicht nach");
ok(alteAdressen.every((s) => { const z = t2.find((x) => x.slug === s)!; return z.status === "archiv" && z.inhalt === "alter Text" && z.vorfassung.davor?.titel === "noch älter"; }), "Zusammenlegung: Text oder Rückweg verloren");
t2.find((z) => z.id === 101)!.status = "veroeffentlicht"; ok((await ratgeberZusammenlegen(sql2)).length === 0, "archiviert ein zweites Mal, obwohl der Beitrag wieder veröffentlicht wurde"); console.log = log;
ok(t2.find((z) => z.id === 300)!.inhalt === "fremd", "Zusammenlegung ändert fremde Beiträge");
// Kein neuer Text und keine Seite zeigt noch auf eine alte Adresse (die Korrekturliste darf sie als „alt“ nennen).
const { RATGEBER_KORREKTUREN } = await import("../server/lib/fiaon-ratgeber-korrekturen-daten");
for (const s of Object.keys(RATGEBER_UMZUG)) {
  const weg = `/ratgeber/${s}`; const trifft = (t: string) => new RegExp(`${weg}(?![a-z0-9-])`).test(t);
  for (const k of RATGEBER_KORREKTUREN) ok(!trifft(k.neu), `${k.slug}: neuer Text verlinkt ${weg}`);
  for (const ordner of ["shared", "server", "client/src"]) for (const f of readdirSync(ordner, { recursive: true }) as string[]) if (/\.tsx?$/.test(f) && !/korrekturen-daten\.ts$|ratgeber-e700\/staerkungen\.ts$/.test(f)) ok(!trifft(readFileSync(`${ordner}/${f}`, "utf8")), `${ordner}/${f}: verlinkt ${weg}`);
}

// Die drei Lesewege und der Start
const lies = (p: string) => readFileSync(p, "utf8");
ok(/ratgeberUmzug\(String\(req\.params\.slug\)\);\s+if \(umzug\) return res\.redirect\(301,/.test(lies("server/routes.ts")), "server/routes.ts: 301 fehlt");
ok(/ratgeberUmzugsziel\(sqlPool, String\(req\.params\.slug\)\)/.test(lies("server/routes/fiaon-ratgeber.ts")), "Schnittstelle kennt den Umzug nicht");
ok(/korrigiert\.concat\(await ratgeberNeufassen\(sqlPool\)\)\.concat\(await ratgeberZusammenlegen\(sqlPool\)\)/.test(lies("server/lib/fiaon-ratgeber-redaktion.ts")), "Start ruft Neufassung oder Zusammenlegung nicht auf");

for (const r of rot) console.log("ROT ·", r);
console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gruen} geprüft, ${rot.length} rot · ${L.length} Neufassung, ${Z.length} Zusammenlegungen`);
process.exit(rot.length ? 1 : 0);
