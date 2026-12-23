// E-629 (23.12.2026): Prüft die zusätzlichen Abschnitte (e629/ausbau.ts) schon vor dem Einhängen: Wortregeln, gleiche Bauart
// in beiden Sprachen, gleiche Zahlen, keine doppelten Anker. Lauf: npx tsx scripts/pruef-ausbau-e629.ts
import * as de from "../shared/fiaon-global-seiten/e629/ausbau";
import * as en from "../shared/fiaon-global-seiten/en/e629/ausbau";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { wandPruefen } from "../shared/fiaon-wortverbote";

let gut = 0; const fehler: string[] = [];
const ok = (b: boolean, t: string) => { if (b) gut++; else fehler.push(t); };
const texte = (x: unknown): string[] => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(texte) : x && typeof x === "object" ? Object.values(x).flatMap(texte) : []);
const ziffern = (t: string) => (t.match(/\d+/g) ?? []).sort().join(" ");
const namen = Object.keys(de).filter((k) => Array.isArray((de as any)[k]));
for (const n of namen) {
  const a = (de as any)[n] as any[]; const b = (en as any)[`${n}_EN`] as any[];
  ok(Array.isArray(b) && a.length === b.length, `${n}: Anzahl DE/EN`);
  a.forEach((x, i) => {
    const y = b?.[i]; if (!y) return;
    if (x.typ) { ok(x.typ === y.typ && x.id === y.id, `${n}[${i}]: Typ/Anker DE ${x.typ}#${x.id} ≠ EN ${y.typ}#${y.id}`); ok(/^[a-z0-9-]+$/.test(x.id), `Anker ${x.id}`); }
    ok(JSON.stringify(x, (k, v) => (typeof v === "string" ? "" : v)) === JSON.stringify(y, (k, v) => (typeof v === "string" ? "" : v)), `${n}[${i}]: Aufbau DE/EN verschieden`);
    const td = texte({ ...x, id: "", typ: "", welche: "" }); const te = texte({ ...y, id: "", typ: "", welche: "" });
    ok(ziffern(td.join(" ").replace(/[.,](?=\d)/g, "")) === ziffern(te.join(" ").replace(/[.,](?=\d)/g, "")), `${n}[${i}]: Zahlen DE/EN: ${ziffern(td.join(" ").replace(/[.,](?=\d)/g, ""))} | ${ziffern(te.join(" ").replace(/[.,](?=\d)/g, ""))}`);
    for (const t of td) { const f = globalWortPruefen(t); ok(!f || (Array.isArray(f) && !f.length), `${n}[${i}] DE „${t.slice(0, 70)}“: ${JSON.stringify(f)}`); const w = wandPruefen(t, ["aufgabe_an_betreuer"] as any); ok(!w || (Array.isArray(w) && !w.length) || (w as any).ok === true, `${n}[${i}] Wand „${t.slice(0, 70)}“: ${JSON.stringify(w).slice(0, 200)}`); }
    for (const t of te) { const f = globalWortPruefenEn(t); ok(!f || (Array.isArray(f) && !f.length), `${n}[${i}] EN “${t.slice(0, 70)}”: ${JSON.stringify(f)}`); }
  });
}
// ── Eine Zahl für das Wissen, die Checklisten auf ihren Seiten, alle Staaten im Titel erkannt ───────────────
{
  const { GLOBAL_SEITEN, GLOBAL_SEITEN_EN } = await import("../shared/fiaon-global-seiten/alle");
  const { WISSEN_BEITRAEGE } = await import("../shared/fiaon-global-wissen-zahl");
  const { STAATEN_KURZ, staatPfad } = await import("../shared/fiaon-global-seiten/us-staaten/liste");
  const { STAATEN_IM_TITEL, staatenImTitel, aktuellZumThema } = await import("../shared/fiaon-business-artikel");
  const zahl = (l: readonly { pfad: string }[], v: string) => l.filter((s) => s.pfad.startsWith(v)).length;
  ok(zahl(GLOBAL_SEITEN, "/business/wissen/") === WISSEN_BEITRAEGE, `WISSEN_BEITRAEGE = ${WISSEN_BEITRAEGE}, deutsch sind es ${zahl(GLOBAL_SEITEN, "/business/wissen/")}`);
  ok(zahl(GLOBAL_SEITEN_EN, "/en/business/knowledge/") === WISSEN_BEITRAEGE, `WISSEN_BEITRAEGE = ${WISSEN_BEITRAEGE}, englisch sind es ${zahl(GLOBAL_SEITEN_EN, "/en/business/knowledge/")}`);
  for (const [l, pf] of [[GLOBAL_SEITEN, ["/business/us-firmengruendung", "/business/wissen/llc-gruenden", "/business/wissen/form-5472", "/business/bundesstaaten", "/business/wissen", "/business/werkzeuge"]],
    [GLOBAL_SEITEN_EN, ["/en/business/us-company-formation", "/en/business/knowledge/form-a-us-llc", "/en/business/knowledge/form-5472", "/en/business/us-states", "/en/business/knowledge", "/en/business/tools"]]] as const)
    for (const x of pf) ok(!!l.find((s) => s.pfad === x)?.bloecke.some((b) => b.typ === "checkliste"), `${x}: keine Checkliste`);
  ok(STAATEN_IM_TITEL.length === 51 && STAATEN_KURZ.every((s) => STAATEN_IM_TITEL.some(([p]) => p === staatPfad(s, "de"))), "STAATEN_IM_TITEL: nicht alle 51 Staaten");
  for (const s of STAATEN_KURZ) for (const n of [s.de.replace(/\(.*\)/, "").trim(), s.en]) {
    const t = staatenImTitel(s.code === "WA" ? "LLC im Bundesstaat Washington gründen" : `LLC in ${n}: Kosten`);
    ok(t.length === 1 && t[0] === staatPfad(s, "de"), `Titel mit „${n}“ → ${t.join(", ") || "kein Staat"}`);
  }
  // Streuung: 60 Beiträge über die 48 Staaten-Seiten — jeder bekommt Links, und ein neuer Beitrag wirft die Auswahl nicht um.
  const beitraege = Array.from({ length: 60 }, (_, i) => ({ slug: `beitrag-${i}`, titel: `Form 1099: Hinweis ${i}`, sprache: "de" as const, erschienen: "2026-12-01" }));
  const seiten = STAATEN_KURZ.filter((s) => !["DE", "FL", "WY"].includes(s.code)).map((s) => staatPfad(s, "de"));
  const wahl = (l: typeof beitraege) => seiten.map((p) => aktuellZumThema(l, { pfad: p, sprache: "de" })?.beitraege.map((b) => b.slug) ?? []);
  const eins = wahl(beitraege); const zwei = wahl([...beitraege, { slug: "neu", titel: "Neuer Beitrag", sprache: "de" as const, erschienen: "2026-12-24" }]);
  ok(eins.every((x) => x.length === 3), "Streuung: nicht jede Staaten-Seite zeigt drei Beiträge");
  ok(new Set(eins.flat()).size >= 50, `Streuung: nur ${new Set(eins.flat()).size} von 60 Beiträgen verlinkt`);
  ok(eins.flat().filter((x, i) => zwei.flat()[i] !== x).length < 30, "Streuung: ein neuer Beitrag ändert zu viele Links");
  const texas = aktuellZumThema([...beitraege, { slug: "tx", titel: "Texas Franchise Tax 2027", sprache: "de" as const, erschienen: "2026-11-01" }], { pfad: "/business/texas", sprache: "de" });
  ok(texas?.beitraege[0].slug === "tx", "Texas-Seite: Beitrag über Texas steht nicht vorn");
  const ohio = aktuellZumThema([{ slug: "tx", titel: "Texas Franchise Tax 2027", sprache: "de" as const, erschienen: "2026-11-01" }], { pfad: "/business/ohio", sprache: "de" });
  ok(!ohio, "Ohio-Seite zeigt einen Beitrag über Texas");
}
console.log(`${gut} Prüfungen gut, ${fehler.length} Fehler`); fehler.forEach((f) => console.log("  ✗", f)); process.exit(fehler.length ? 1 : 0);
