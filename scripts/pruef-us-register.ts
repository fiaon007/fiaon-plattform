/**
 * PRÜFSTAND: DIE FIRMENREGISTER DER USA (E-700, 01.01.2027) — ohne Datenbank, ohne Netz.
 *   npx tsx scripts/pruef-us-register.ts
 *
 *  1 LISTE    51 Einträge, dieselben Kürzel wie us-staaten, https-Adressen, keine doppelt
 *  2 INHABER  die drei Zahlen ergeben 51; der Datensatz je Staat (register.inhaber) und die Kurzliste sagen dasselbe
 *  3 ZELLE    die Link-Regel trifft nur ganze Zellen und macht aus normalem Text nie einen Link
 *  4 SEITE    Vorab-HTML beider Sprachen: 51 amtliche Links, 51 Links auf die Staaten-Seiten, keine rohe Klammer
 */
import { STAATEN_KURZ, staatPfad } from "../shared/fiaon-global-seiten/us-staaten/liste";
import { STAAT_DATEN } from "../shared/fiaon-global-seiten/us-staaten/daten/index";
import { REGISTER_ZAHL, US_REGISTER, registerZeilen } from "../shared/fiaon-global-seiten/us-register";
import { zellenKlartext, zellenLink, zellenText } from "../shared/fiaon-zellen-link";

process.env.DATABASE_URL ||= "postgresql://nur:attrappe@127.0.0.1:1/nichts";
let gut = 0; const rot: string[] = [];
const ok = (b: boolean, t: string, mehr = "") => { if (b) gut++; else rot.push(`${t}${mehr ? ` — ${mehr}` : ""}`); };

// 1 LISTE
const codes = Object.keys(US_REGISTER);
ok(codes.length === 51, "51 Register", String(codes.length));
ok(JSON.stringify([...codes].sort()) === JSON.stringify(STAATEN_KURZ.map((s) => s.code).sort()), "dieselben Kürzel wie us-staaten");
const adressen = codes.map((c) => US_REGISTER[c][1]);
ok(new Set(adressen).size === 51, "keine Adresse doppelt");
for (const c of codes) ok(/^https:\/\/[a-z0-9.-]+\.(gov|us|com|org)\//.test(US_REGISTER[c][1]) && !/[\s)]/.test(US_REGISTER[c][1]), `${c}: Adresse`, US_REGISTER[c][1]);
// Nur New Jersey führt seine Suche auf einer .com-Adresse (amtliches Portal, von nj.gov verlinkt).
ok(codes.filter((c) => !/\.(gov|us)$/.test(new URL(US_REGISTER[c][1]).hostname)).sort().join() === "FL,NJ", "nur Florida (sunbiz.org) und New Jersey (njportal.com) außerhalb von .gov und .us", codes.filter((c) => !/\.(gov|us)$/.test(new URL(US_REGISTER[c][1]).hostname)).join());

// 2 INHABER
ok(REGISTER_ZAHL.ja + REGISTER_ZAHL.teilweise + REGISTER_ZAHL.nein === 51, "Inhaber-Zahlen ergeben 51");
for (const d of STAAT_DATEN) ok(STAATEN_KURZ.find((s) => s.code === d.code)?.inhaber === d.register.inhaber, `${d.code}: Inhaber-Angabe gleich`);

// 3 ZELLE
ok(zellenLink("[Suche](https://a.gov/x?y=1)")?.aussen === true, "amtlicher Link");
ok(zellenLink("[Florida](/business/florida)")?.aussen === false, "Link im Haus");
for (const t of ["Florida", "siehe [Suche](https://a.gov)", "[Suche](http://a.gov)", "[Suche](javascript:alert(1))", "(ja)", "[x]"]) ok(zellenLink(t) === null && zellenText(t) === t, `bleibt Text: ${t}`);
ok(zellenKlartext("[Suche](https://a.gov/x)") === "Suche https://a.gov/x" && zellenKlartext("[Florida](/business/florida)") === "Florida", "Textfassung");

// 4 SEITE
const { seitenHtml } = await import("../server/lib/fiaon-seiten-seo");
for (const sp of ["de", "en"] as const) {
  const z = registerZeilen(sp);
  ok(z.length === 51 && z.every((r) => r.length === 4 && r.every(Boolean)), `${sp}: 51 volle Zeilen`);
  ok(z.every((r) => zellenLink(r[0])?.aussen === false && zellenLink(r[3])?.aussen === true), `${sp}: jede Zeile hat beide Links`);
  ok(STAATEN_KURZ.every((s) => z.some((r) => zellenLink(r[0])?.ziel === staatPfad(s, sp))), `${sp}: jede Staaten-Seite verlinkt`);
  const pfad = sp === "de" ? "/business/wissen/handelsregister-usa" : "/en/business/knowledge/us-company-registers";
  const html = seitenHtml(pfad) ?? "";
  ok(html.length > 20000, `${sp}: Vorab-HTML da`, String(html.length));
  ok(adressen.every((u) => html.includes(`href="${u.replace(/&/g, "&amp;")}"`)), `${sp}: 51 amtliche Links im Vorab-HTML`, adressen.filter((u) => !html.includes(`href="${u.replace(/&/g, "&amp;")}"`)).join(" "));
  ok(STAATEN_KURZ.every((s) => html.includes(`href="${staatPfad(s, sp)}"`)), `${sp}: 51 Staaten-Links im Vorab-HTML`);
  const wurzel = html.slice(html.indexOf('<div id="root"'));
  ok(!/\]\((https:|\/business|\/en)/.test(wurzel), `${sp}: keine rohe Link-Schreibweise im Text`, /.{40}\]\((https:|\/business|\/en).{30}/.exec(wurzel)?.[0] ?? "");
}
console.log(`${rot.length ? "ROT" : "GRÜN"}: ${gut} ok, ${rot.length} rot`);
for (const r of rot) console.log("  ✗", r);
process.exit(rot.length ? 1 : 0);
