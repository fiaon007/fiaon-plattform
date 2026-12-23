/**
 * PRÜFSTAND: DIE LENKUNG DER REDAKTION (E-629, 23.12.2026) — offline, mit den echten Titeln der letzten Wochen.
 *   DATABASE_URL=postgresql://pruef@127.0.0.1:9/keine npx tsx scripts/pruef-redaktion-lenkung.ts
 */
import * as L from "../server/lib/fiaon-redaktion-lenkung";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { hausstilFuer } from "../shared/fiaon-ratgeber";
let gut = 0; const rot: string[] = [];
const ok = (b: unknown, t: string, mehr = "") => { if (b) gut++; else rot.push(`${t}${mehr ? ` — ${mehr}` : ""}`); };
async function main() {
  const R = await import("../server/lib/fiaon-ratgeber-redaktion");
  const W = R.anlassWoerter;
  const jetzt = Date.parse("2026-12-23T08:00:00Z");
  const am = (d: string) => `${d}T07:00:00Z`;
  const v = [
    { titel: "Premium Processing für E-2: Neue USCIS-Adresse für Gründer mit US-Firma", keyword: "premium processing für e-2", slug: "a", am: am("2026-12-20") },
    { titel: "US-Steuerfristen 2027: Diese Termine gehören in den Pflichtenkalender Ihrer US-Gesellschaft", keyword: "us-steuerfristen 2027", slug: "b", am: am("2026-12-18") },
    { titel: "Payroll in den USA 2027: Was DACH-Gründer vor der ersten Lohnzahlung einrichten müssen", keyword: "payroll in den usa", slug: "c", am: am("2026-12-17") },
    { titel: "1099-NEC ab 2027: Die 2.100-Dollar-Grenze gehört jetzt in Ihren Pflichtenkalender", keyword: "1099-nec ab 2027", slug: "d", am: am("2026-12-06") },
    { titel: "Form 7004 für Form 5472: So stellen DACH-Gründer die Verlängerung 2027 richtig", keyword: "form 7004 für form 5472", slug: "e", am: am("2026-12-03") },
    { titel: "Warum das Effective Date der Florida LLC am 1. Januar zählt", keyword: "effective date der florida llc", slug: "f", am: am("2026-10-20") },
    { titel: "Die Jahressteuer der Delaware LLC steigt: Was Sie bis 1. Juni 2027 einplanen", keyword: "jahressteuer der delaware llc", slug: "g", am: am("2026-10-21") },
    { titel: "Frist für Form 941: Was DACH-Unternehmen mit US-Payroll bis November prüfen müssen", keyword: "frist für form 941", slug: "h", am: am("2026-10-24") },
    { titel: "Wirtschaftlich Berechtigte beim US-Konto: Was die BOI-Ausnahme 2026 wirklich ändert", keyword: "wirtschaftlich berechtigte beim us-konto", slug: "i", am: am("2026-10-16") },
  ];
  // Kernzeichen
  const gleich = (a: string[], b: string[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  ok(gleich(L.kernZeichen("1099-NEC ab 2027: Die 2.100-Dollar-Grenze gehört jetzt dazu"), ["1099"]), "Formularnummer ja, Betrag und Jahr nein", L.kernZeichen("1099-NEC ab 2027: Die 2.100-Dollar-Grenze gehört jetzt dazu").join());
  ok(gleich(L.kernZeichen("Form 7004 für Form 5472"), ["7004", "5472"]), "zwei Formulare");
  ok(gleich(L.kernZeichen("W-8BEN-E und SS-4 ausfüllen"), ["w8bene", "ss4"]), "W-8BEN-E und SS-4", L.kernZeichen("W-8BEN-E und SS-4 ausfüllen").join());
  ok(!L.kernZeichen("Bis 1. Juni 2027 zahlt die LLC 400 Dollar, danach 200 US-Dollar Strafe nach 30 Tagen").length, "Daten, Beträge, Fristen sind keine Zeichen", L.kernZeichen("Bis 1. Juni 2027 zahlt die LLC 400 Dollar, danach 200 US-Dollar Strafe nach 30 Tagen").join());
  // 90 Tage: dieselben Formulare gesperrt (kam vorher dreimal)
  ok(L.kernDoppelt({ titel: "1099-NEC-Schwelle 2026: Was Unternehmen mit US-LLC jetzt erfassen", keyword: "1099-nec schwelle" }, v, jetzt, W), "1099 zum vierten Mal → gesperrt");
  ok(L.kernDoppelt({ titel: "Verbundene Importe in Form 5472", keyword: "form 5472 importe" }, v, jetzt, W), "5472 nach drei Wochen → gesperrt");
  ok(L.kernDoppelt({ titel: "Lohnabrechnung in den USA starten", keyword: "payroll usa" }, v, jetzt, W), "gleicher Suchbegriff (Payroll) → gesperrt");
  ok(!L.kernDoppelt({ titel: "1099-K für US-LLC", keyword: "1099-k" }, v.map((x) => ({ ...x, am: am("2026-08-01") })), jetzt, W), "nach 90 Tagen wieder frei");
  // Die Fehlsperren vom Oktober: fremde Themen kommen durch
  const frei = (titel: string, keyword: string, tag: string) => R.anlassDoppelt({ titel, keyword }, v.filter((x) => Date.parse(x.am!) < Date.parse(tag)), Date.parse(tag));
  for (const [t, k, tag] of [
    ["US-Zölle im DACH-Geschäft: Warum die Importer-of-Record-Frage jetzt zählt", "us zölle für unternehmen", "2026-10-22T06:00:00Z"],
    ["SOP 50 10 8.1 seit Oktober: Warum DACH-Eigentümer SBA-Kredite nicht einplanen sollten", "sba-kredit für ausländische eigentümer", "2026-10-29T06:00:00Z"],
    ["Florida Protected Series LLC: Was DACH-Gründer seit Juli 2026 prüfen müssen", "protected series llc", "2026-10-31T06:00:00Z"],
    ["EIN ohne ITIN: Was DACH-Gründer beim Responsible Party-Feld richtig eintragen", "ein-antrag ohne itin", "2026-10-30T06:00:00Z"],
  ] as const) { const f = frei(t, k, tag); ok(f === null || /florida/.test(f), `Fehlsperre behoben: „${t.slice(0, 50)}…“`, String(f)); }
  ok(R.anlassDoppelt({ titel: "Neue Gebühren beim Premium Processing", keyword: "premium processing gebühren" }, v, jetzt), "derselbe Anlass in 14 Tagen bleibt gesperrt");
  // Feste Seiten
  const seiten = R.linkZiele("business");
  ok(L.festeSeiteDoppelt({ titel: "Was ist eine ITIN?", keyword: "itin beantragen" }, seiten, W), "feste Seite ITIN → gesperrt");
  ok(!L.festeSeiteDoppelt({ titel: "ITIN: neue Regel ab Januar", keyword: "itin verlängerung 2027 neue frist cp48" }, seiten, W), "neuer Blickwinkel auf eine feste Seite → frei");
  // Themenplan
  const offen = L.offenerPlan(v, seiten, W);
  ok(offen.length >= 12, "Themenplan hat genug offene Themen", String(offen.length));
  ok(new Set(L.BUSINESS_THEMENPLAN.map((t) => t.slug)).size === L.BUSINESS_THEMENPLAN.length, "Plan-Kennungen einmalig");
  for (const t of L.BUSINESS_THEMENPLAN) { const w = globalWortPruefen(`${t.titel} ${t.keyword}`); ok(!w.length, `Plan „${t.slug}“: Wortregeln`, w.map((x) => x.treffer).join()); ok(!/DACH|entscheide/.test(t.titel), `Plan „${t.slug}“: Titel ohne DACH`); }
  for (const t of L.BUSINESS_THEMENPLAN) ok(!L.festeSeiteDoppelt(t, seiten, W), `Plan „${t.slug}“: keine feste Seite`, L.festeSeiteDoppelt(t, seiten, W) ?? "");
  const tage = Array.from({ length: 30 }, (_, i) => new Date(Date.UTC(2026, 11, 24 + i)).toISOString().slice(0, 10));
  ok(tage.filter(L.planTag).length === 10, "jeder dritte Tag ist Plan-Tag", String(tage.filter(L.planTag).length));
  // DACH
  ok(L.dachGesperrt(["Was DACH-Gründer prüfen", "x", "y"]) && !L.dachGesperrt(["a", "b", "c", "Was DACH-Gründer prüfen"]), "DACH nur in jedem vierten Titel");
  ok(L.ohneDach("US-Marke: Was DACH-Unternehmer vor der Anmeldung prüfen") === "US-Marke: Was Unternehmer vor der Anmeldung prüfen", "DACH fällt sauber weg");
  // Adresse
  const { slugify } = await import("../shared/fiaon-ratgeber");
  const lang = slugify("US-Steuerfristen 2027: Diese Termine gehören in den Pflichtenkalender Ihrer US-Gesellschaft");
  ok(lang.startsWith(L.adresseKuerzen(lang)) && lang[L.adresseKuerzen(lang).length] === "-" && L.adresseKuerzen(lang).length <= 72, "Adresse endet am ganzen Wort", L.adresseKuerzen(lang));
  ok(L.adresseKuerzen("itin-beantragen") === "itin-beantragen", "kurze Adresse bleibt");
  // Wortregel „0 %“
  ok(globalWortPruefen("0 % Zinsen").length && globalWortPruefen("mit 0%").length && globalWortPruefenEn("0% interest").length, "„0 %“ bleibt gesperrt");
  ok(!globalWortPruefen("Exporte: +2,0 % zum Vormonat").length && !globalWortPruefen("ein Aufschlag von 10 %").length && !globalWortPruefenEn("exports rose 2.0%").length, "„2,0 %“ und „10 %“ sind erlaubt");
  ok(typeof hausstilFuer("business") === "string", "Hausstil geladen");
  for (const r of rot) console.log("ROT ", r);
  console.log(`\n${rot.length ? "ROT" : "GRÜN"} — ${gut} geprüft, ${rot.length} rot`);
  process.exit(rot.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
