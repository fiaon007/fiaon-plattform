// Prüfstand E-700: das Link-Netz der Privat-Ratgeber. Rein, ohne Datenbank (die Themenliste im Quelltext dient als Bestand).
// Mit PRUEF_RATGEBER_JSON=<datei> läuft er zusätzlich über den echten Bestand (lesender Auszug aus fiaon_ratgeber).
import { readFileSync } from "node:fs";
import { THEMEN } from "../shared/fiaon-ratgeber";
import { ratgeberNetz, seitenNetz, SEITEN_PROFIL, NACHBARN, HEREIN_MIN, JE_SEITE_MAX, type NetzEintrag } from "../shared/fiaon-ratgeber-netz";
import { seoSeite } from "../shared/fiaon-seo-seiten";
import { ratgeberListeSetzen, mitRatgeberKasten, ratgeberKastenHtml, hatRatgeberKasten, type RatgeberEintrag } from "../server/lib/fiaon-ratgeber-liste";

let gut = 0, rot = 0;
const pruef = (ok: unknown, was: string) => { if (ok) gut++; else { rot++; console.log("  ROT  " + was); } };

function bestand(name: string, liste: NetzEintrag[]): void {
  const netz = ratgeberNetz(liste), seiten = seitenNetz(liste); const slugs = new Set(liste.map((a) => a.slug));
  const herein = new Map<string, number>(), vonSeiten = new Map<string, number>();
  netz.forEach((z, s) => { z.forEach((x) => herein.set(x.slug, (herein.get(x.slug) ?? 0) + 1));
    pruef(!z.some((x) => x.slug === s), `${name}: ${s} nennt sich selbst`); pruef(new Set(z.map((x) => x.slug)).size === z.length, `${name}: ${s} nennt einen Nachbarn doppelt`);
    pruef(z.length === Math.min(NACHBARN, liste.length - 1), `${name}: ${s} hat ${z.length} Nachbarn`); pruef(z.every((x) => slugs.has(x.slug)), `${name}: ${s} zeigt ins Leere`); });
  seiten.forEach((z, p) => { z.forEach((x) => vonSeiten.set(x.slug, (vonSeiten.get(x.slug) ?? 0) + 1)); pruef(z.length > 0 && z.length <= JE_SEITE_MAX, `${name}: ${p} nennt ${z.length} Ratgeber`); });
  for (const a of liste) {
    pruef((herein.get(a.slug) ?? 0) >= HEREIN_MIN, `${name}: ${a.slug} bekommt nur ${herein.get(a.slug) ?? 0} Links von Beiträgen`);
    pruef((vonSeiten.get(a.slug) ?? 0) >= 1, `${name}: ${a.slug} steht auf keiner Themenseite`);
  }
  for (const p of ["/oesterreich", "/schweiz"]) pruef(seiten.get(p)!.every((x) => x.land === (p === "/schweiz" ? "CH" : "AT") || x.kategorie === (p === "/schweiz" ? "ch" : "at") || x.land === "DACH"), `${name}: ${p} nennt einen Beitrag aus einem anderen Land`);
  // Gleiche Eingabe in anderer Reihenfolge ergibt dasselbe Netz (sonst wechselten die Links bei jedem Laden).
  const rueck = ratgeberNetz([...liste].reverse()); pruef(liste.every((a) => rueck.get(a.slug)!.map((x) => x.slug).join() === netz.get(a.slug)!.map((x) => x.slug).join()), `${name}: Netz hängt von der Reihenfolge ab`);
  console.log(`${name}: ${liste.length} Beiträge, Links herein von Beiträgen mindestens ${Math.min(...liste.map((a) => herein.get(a.slug) ?? 0))}, von Themenseiten mindestens ${Math.min(...liste.map((a) => vonSeiten.get(a.slug) ?? 0))}`);
}

const themen: NetzEintrag[] = THEMEN.map((t) => ({ slug: t.slug, titel: t.titel, kategorie: t.kategorie, land: t.land, keyword: t.keyword, schlagworte: [] })).filter((t) => t.kategorie !== "firmen");
bestand("Themenliste", themen);
if (process.env.PRUEF_RATGEBER_JSON) {
  const roh = readFileSync(process.env.PRUEF_RATGEBER_JSON, "utf8");
  bestand("Echter Bestand", (JSON.parse(roh.slice(roh.indexOf("["))) as any[]).map((a) => ({ ...a, schlagworte: typeof a.schlagworte === "string" ? JSON.parse(a.schlagworte) : a.schlagworte })));
}
for (const p of Object.keys(SEITEN_PROFIL)) { const s = seoSeite(p); pruef(s && (s.sprache ?? "de") === "de" && !/noindex/.test(s.robots ?? "") && !s.canonical, `${p} ist keine öffentliche deutsche Seite im Register`); }

const eintraege: RatgeberEintrag[] = themen.map((t) => ({ ...t, teaser: `Kurz „${t.titel}“ <b>`, lesezeit: 5, erschienen: "2026-09-01T08:00:00.000Z", geaendert: "2026-09-01T08:00:00.000Z" }));
ratgeberListeSetzen(eintraege);
const rahmen = (x: string) => `<div id="root"><main><article><h1>${x}</h1></article></main><footer></footer></div>`;
const mit = await mitRatgeberKasten(rahmen("A"), "/schufa-eintrag-loeschen");
pruef(mit.includes("<h2>Ratgeber zum Thema</h2>") && mit.indexOf("Ratgeber zum Thema") < mit.indexOf("</article></main>"), "Themenseite: Kasten steht nicht im Artikel");
pruef(!mit.includes("<b>\n") && !/<b>/.test(mit), "Kurztext ist nicht maskiert");
pruef((await mitRatgeberKasten(rahmen("B"), "/schufa-eintrag-loeschen/")).includes("/ratgeber/"), "Schrägstrich am Ende: Kasten fehlt");
for (const p of ["/en/delete-a-schufa-entry", "/business/us-firmengruendung", "/start", "/", "/impressum", "/__proto__", "/constructor"]) pruef((await mitRatgeberKasten(rahmen("C"), p)) === rahmen("C") && !hatRatgeberKasten(p), `${p}: bekommt einen Ratgeber-Kasten`);
pruef(ratgeberKastenHtml("X", []) === "", "leere Liste: leerer Kasten");

// Übersicht und Artikel im fertigen HTML: alle Beiträge verlinkt, Daten reisen mit (Quelltext-Probe, die Ausgabe selbst braucht die Datenbank).
const seo = readFileSync("server/lib/fiaon-ratgeber-seo.ts", "utf8");
pruef(seo.includes('id="fiaon-ratgeber-daten"') && seo.includes('ratgeberKastenHtml("Passende Ratgeber"') && !/bereich = 'privat' AND sprache = 'de' ORDER BY published_at DESC LIMIT 100`/.test(seo), "Ratgeber-HTML: Daten, Nachbarn oder volle Übersicht fehlen");
const robots = readFileSync("client/public/robots.txt", "utf8"); pruef(/^Allow: \/api\/fiaon\/ratgeber$/m.test(robots), "robots.txt: Google darf den Ratgeber-Text nicht holen");

console.log(`\n${rot ? "ROT" : "GRÜN"} — ${gut + rot} geprüft, ${rot} rot`);
process.exit(rot ? 1 : 0);
