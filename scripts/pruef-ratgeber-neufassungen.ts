// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND — NEUFASSUNG MIT UMZUG (E-698, 01.01.2027)
// ═══════════════════════════════════════════════════════════════════════════
// Aufruf: npx tsx scripts/pruef-ratgeber-neufassungen.ts — ohne Datenbank.
// Hält: jede Neufassung besteht die strenge Redaktionsprüfung, ihre Adresse ist neu und sauber, der Umzug läuft genau einmal, die Vorfassung
// bleibt liegen, die alte Adresse zeigt erst weiter, wenn die neue steht, und alle drei Lesewege (Route, Vorrenderer, Schnittstelle) kennen sie.
import { readFileSync } from "node:fs";
process.env.DATABASE_URL ||= "postgres://nie:nie@127.0.0.1:1/nie";

const { RATGEBER_NEUFASSUNGEN: L, RATGEBER_UMZUG, ratgeberNeufassen, ratgeberUmzugsziel } = await import("../server/lib/fiaon-ratgeber-neufassungen");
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

// Die drei Lesewege und der Start
const lies = (p: string) => readFileSync(p, "utf8");
ok(/ratgeberUmzug\(String\(req\.params\.slug\)\);\s+if \(umzug\) return res\.redirect\(301,/.test(lies("server/routes.ts")), "server/routes.ts: 301 fehlt");
ok(/ratgeberUmzugsziel\(sqlPool, String\(req\.params\.slug\)\)/.test(lies("server/routes/fiaon-ratgeber.ts")), "Schnittstelle kennt den Umzug nicht");
ok(/korrigiert\.concat\(await ratgeberNeufassen\(sqlPool\)\)/.test(lies("server/lib/fiaon-ratgeber-redaktion.ts")), "Start ruft die Neufassung nicht auf");

for (const r of rot) console.log("ROT ·", r);
console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gruen} geprüft, ${rot.length} rot · ${L.length} Neufassung`);
process.exit(rot.length ? 1 : 0);
