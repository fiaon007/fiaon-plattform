// ═══════════════════════════════════════════════════════════════════════════
// Prüfstand E-568 — das EINE Chefbüro (21.12.2026). Nur Quelltext, kein Netz, keine Datenbank; läuft in Sekunden.
//   npx tsx scripts/pruef-e568-chefbuero.ts
//
// A Plan: jede Seite, jeder Raum und jede /admin-Seite steht genau einmal · B Rechte: Stufe je Reiter = Stufe der Seite,
// und nichts gegenüber dem Stand vor dem Umbau verändert · C Wege: jede alte Adresse führt an ihren Ort, Suchangaben
// reisen mit · D Privatkunden: abgeschirmt, ein Eintrag, nichts davon im Menü · E Rahmen: Justin-Chat nur Inhaber, alles
// Alte noch da · F Farbe: kein Blau in Rahmen, Raum-Stilen und Dach; die neutrale Schicht passt zum Quelltext.
// ═══════════════════════════════════════════════════════════════════════════
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ADMIN_BLEIBT, ADMIN_ZU_SLUG, BEREICHE, CHEFBUERO, KACHEL_RAEUME, PRIVAT_IN_ANDEREN, PRIVAT_PFAD,
  adminZiel, ortFinden, raeumeVon, tabKey, tabPfad, tabsFuer, type ChefStufe, type ChefTab,
} from "../client/src/components/admin/chefbuero-raeume";
import { bauen, blau, lesen as farbeLesen, ZIEL } from "./chefbuero-neutral-bauen";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (p: string) => readFileSync(join(WURZEL, p), "utf8");
let gut = 0; const rot: string[] = [];
const ok = (b: unknown, was: string, mehr = "") => { if (b) gut++; else { rot.push(was); console.log(`  ✗ ${was}${mehr ? ` — ${mehr}` : ""}`); } };
const abschnitt = (t: string) => console.log(`\n${t}`);

interface Seite { slug: string; raum: string; mindest: ChefStufe; suche: string }
/** Die Seiten aus dem Quelltext von chef-seiten.tsx (die Datei selbst lädt Komponenten — hier genügt der Text). */
const seitenAus = (src: string): Seite[] => src.slice(src.indexOf("export const CHEF_SEITEN")).split("\n").filter((z) => /^\s*\{ slug: "/.test(z)).map((z) => ({
  slug: /slug: "([^"]+)"/.exec(z)![1], raum: /raum: "([^"]*)"/.exec(z)?.[1] ?? "",
  mindest: (/mindest: "(\w+)"/.exec(z)?.[1] ?? "leitung") as ChefStufe, suche: /suche: "([^"]+)"/.exec(z)?.[1] ?? "",
}));
const raeumeAus = (src: string) => { const a = src.indexOf("export const CHEF_RAEUME"); return Array.from(src.slice(a, src.indexOf("\n];", a)).matchAll(/key: "([^"]+)", label: "([^"]+)", Icon: \w+, mindest: "(\w+)"/g)).map((m) => ({ key: m[1], label: m[2], mindest: m[3] as ChefStufe })); };

const seitenQ = lies("client/src/components/admin/chef-seiten.tsx");
const shell = lies("client/src/components/admin/ChefShell.tsx");
const chef = lies("client/src/pages/chef.tsx");
const app = lies("client/src/App.tsx");
const seiten = seitenAus(seitenQ); const raeume = raeumeAus(shell);
const tabs = CHEFBUERO.flatMap((r) => r.tabs.map((t) => ({ r, t })));
const slugsImPlan = tabs.flatMap(({ t }) => [...(t.slug ? [t.slug] : []), ...(t.auchSlugs ?? [])]);
const raeumeImPlan = tabs.flatMap(({ t }) => [...(t.raum ? [t.raum] : []), ...(t.auchRaeume ?? [])]);
const doppelt = (l: string[]) => l.filter((x, i) => l.indexOf(x) !== i);

abschnitt("A Plan: alles genau einmal");
ok(seiten.length >= 55, `Seiten aus chef-seiten.tsx gelesen (${seiten.length})`);
ok(raeume.length >= 21, `Räume aus ChefShell.tsx gelesen (${raeume.length})`);
ok(doppelt(slugsImPlan).length === 0, "keine Seite steht zweimal", doppelt(slugsImPlan).join(", "));
for (const s of seiten) ok(slugsImPlan.includes(s.slug), `Seite „${s.slug}“ hat einen Platz`);
for (const s of slugsImPlan) ok(seiten.some((x) => x.slug === s), `Reiter „${s}“ zeigt auf eine echte Seite`);
ok(doppelt(raeumeImPlan).length === 0, "kein eigener Raum steht zweimal", doppelt(raeumeImPlan).join(", "));
const eigene = Array.from(chef.slice(chef.indexOf("const EIGENE_SEITE"), chef.indexOf("};", chef.indexOf("const EIGENE_SEITE"))).matchAll(/^\s*"?([a-z-]+)"?: \(/gm)).map((m) => m[1]).concat("lage");
for (const r of raeume) ok(raeumeImPlan.includes(r.key) !== !!KACHEL_RAEUME[r.key], `Raum „${r.key}“ ist Reiter ODER alte Kachel-Adresse`);
for (const e of eigene) ok(raeumeImPlan.includes(e), `eigene Seite „${e}“ hat einen Platz`);
for (const r of raeumeImPlan) ok(eigene.includes(r), `Reiter-Raum „${r}“ hat eine Seite in chef.tsx`);
ok(doppelt(tabs.map(({ t }) => tabKey(t))).length === 0 && doppelt(CHEFBUERO.map((r) => r.key)).length === 0, "Schlüssel sind eindeutig");
ok(CHEFBUERO.every((r) => r.satz.length > 10 && r.satz.length <= 90), "jeder Raum hat einen kurzen Satz");
ok(BEREICHE.length === 6 && BEREICHE.map((b) => b.key).join() === "heute,global,geld,ki,team,system", "sechs Bereiche in Justins Reihenfolge");

const adminSeiten = Array.from(app.matchAll(/<Route path="(\/admin[^"]*)" component=\{admin\(/g)).map((m) => m[1]);
ok(adminSeiten.length >= 30, `/admin-Seiten aus App.tsx gelesen (${adminSeiten.length})`);
for (const a of adminSeiten) ok(!!ADMIN_ZU_SLUG[a] !== !!ADMIN_BLEIBT[a], `${a}: Ziel im Chefbüro ODER begründet geblieben`);
for (const a of [...Object.keys(ADMIN_ZU_SLUG), ...Object.keys(ADMIN_BLEIBT)]) ok(adminSeiten.includes(a), `${a} gibt es in App.tsx`);
// Dieselbe Komponente? App.tsx: const X = lazy(import("@/pages/y")) — chef-seiten.tsx ebenso.
const datei = (src: string, name: string) => new RegExp(`const ${name} = lazy\\(\\(\\) => import\\("([^"]+)"\\)`).exec(src)?.[1];
for (const [a, slug] of Object.entries(ADMIN_ZU_SLUG)) {
  const komp = new RegExp(`path="${a}" component=\\{admin\\((\\w+)\\)`).exec(app)?.[1];
  const seite = new RegExp(`slug: "${slug}"[^\\n]*Seite: (\\w+)`).exec(seitenQ)?.[1] ?? "";
  const von = komp ? datei(app, komp) : a === "/admin/space" ? "@/pages/agent/space" : undefined;
  const nach = datei(seitenQ, seite) ?? (seite === "Space" ? datei(seitenQ, "SpaceRoh") : undefined);
  ok(!!von && von === nach, `${a} → /chef/s/${slug}: dieselbe Komponente`, `${von} ≠ ${nach}`);
}

abschnitt("B Rechte: 1:1 übernommen");
for (const { t } of tabs) {
  if (t.slug) { const s = seiten.find((x) => x.slug === t.slug); ok(s?.mindest === t.mindest, `Stufe „${t.slug}“ = ${s?.mindest}`, t.mindest); ok((s?.suche ?? "") === (t.suche ?? ""), `Filter „${t.slug}“ stimmt`); }
  else if (t.raum) { const r = raeume.find((x) => x.key === t.raum); ok(r?.mindest === t.mindest, `Stufe Raum „${t.raum}“ = ${r?.mindest}`, t.mindest); }
}
ok(/seite\.mindest && !raumErlaubt\(\{ \.\.\.raum, mindest: seite\.mindest \}, stufe\)/.test(chef) && /\) : raumErlaubt\(raum, stufe\) \? \(/.test(chef), "chef.tsx prüft Seite und Raum wie bisher");
const vorher = (p: string) => { try { return execFileSync("git", ["show", `origin/main:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 25, stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };
const seitenAlt = seitenAus(vorher("client/src/components/admin/chef-seiten.tsx")); const raeumeAlt = raeumeAus(vorher("client/src/components/admin/ChefShell.tsx"));
if (seitenAlt.length) {
  for (const s of seitenAlt) ok(seiten.find((x) => x.slug === s.slug)?.mindest === s.mindest, `„${s.slug}“: noch da, Stufe wie auf main`);
  for (const r of raeumeAlt) ok(raeume.find((x) => x.key === r.key)?.mindest === r.mindest, `Raum „${r.key}“: noch da, Stufe wie auf main`);
} else console.log("  (origin/main hier nicht lesbar — der Vergleich mit dem alten Stand entfällt)");
const stufen: ChefStufe[] = ["leitung", "geschaeftsfuehrung", "inhaber"];
const zahl = (s: ChefStufe) => CHEFBUERO.reduce((n, r) => n + tabsFuer(r, s).length, 0);
ok(zahl("leitung") < zahl("geschaeftsfuehrung") && zahl("geschaeftsfuehrung") < zahl("inhaber"), `mehr Stufe, mehr Reiter (${stufen.map(zahl).join(" < ")})`);
ok(raeumeVon("geld").every((r) => tabsFuer(r, "leitung").length === 0), "Leitung sieht im Bereich Geld keinen offenen Reiter");

abschnitt("C Wege: jede alte Adresse führt an ihren Ort");
for (const { r, t } of tabs) {
  if (t.adresse) continue;
  const [p, q = ""] = tabPfad(t).split("?"); const o = ortFinden(p, q);
  ok(o.raum?.key === r.key && o.tab === t, `${tabPfad(t)} → ${r.label} › ${t.label}`, `${o.raum?.label} › ${o.tab?.label}`);
}
for (const s of seiten) ok(!!ortFinden(`/chef/s/${s.slug}`).tab, `/chef/s/${s.slug} wird gefunden`);
for (const r of raeume) { const o = ortFinden(`/chef/${r.key}`); ok(!!o.tab || KACHEL_RAEUME[r.key] === o.bereich, `/chef/${r.key} wird gefunden`); }
for (const [p, q, slug] of [["/chef/s/team", "tab=zugang", "zugang-uebergeben"], ["/chef/s/kunden", "kycOffen=1&seite=2", "kyc"], ["/chef/s/global-auftraege", "reiter=partner&partner=7", "geschaeftspartner"], ["/chef/s/global-auftraege", "reiter=angebote&angebot=x", "global-auftraege"], ["/akte/4711", "reiter=geld", "akte"], ["/chef/s/auskunft", "", "auskunft-beschaffung"]] as const)
  ok(ortFinden(p, q).tab?.slug === slug, `${p}?${q} markiert „${slug}“`);
ok(ortFinden("/chef/s/team", "tab=nachbuchung", "leitung").tab?.slug === "team", "Leitung: der gesperrte Reiter „nachbuchen“ wird nicht markiert");
ok(ortFinden("/chef").tab?.raum === "heute" && ortFinden("/chef/cockpit").tab?.raum === "cockpit" && ortFinden("/chef/gibt-es-nicht").tab?.raum === "heute", "/chef = Heute, /chef/cockpit = Lage & Zahlen, Unbekanntes = Heute");
ok(ortFinden("/chef/s/gibt-es-nicht").tab === null, "unbekannte Seite sagt es ehrlich");
ok(adminZiel("/admin/events", "?status=alle&tage=7", "#zustellprotokoll")?.ziel === "/chef/s/events?status=alle&tage=7#zustellprotokoll", "/admin → Chefbüro: Suchangaben und Anker reisen mit");
ok(adminZiel("/admin/schulung/vertrieb") === null && adminZiel("/admin/unbekannt") === null, "was bleibt, bleibt");
const umzug = lies("client/src/components/admin/AdminUmzug.tsx");
ok(/j\?\.angemeldet === true && stufe && stufeReicht\(stufe, z\.mindest\)/.test(umzug) && /catch\(\(\) => \{ if \(!weg\) setBleibt\(true\); \}\)/.test(umzug), "weitergeleitet wird nur, wer dort angemeldet ist und darf — sonst bleibt /admin");
ok(/<AdminUmzug>\s*<AdminShell>\s*<Component \/>/.test(app), "App.tsx: die Weiterleitung liegt um die bisherige Hülle");
for (const r of ['"/chef"', '"/chef/:raum"', '"/chef/s/:seite"', '"/akte/:kennung"']) ok(app.includes(`<Route path=${r}`), `Route ${r} steht in App.tsx`);

abschnitt("D Privatkunden: abgeschirmt, nichts verloren");
const PRIVAT = ["hub", "kunden", "kyc", "kuendigungen", "ohne-onboarding", "leads", "akte", "telefonkartei", "auskunft", "auskunft-beschaffung", "lead-automatik", "mail-zentrale", "dubletten", "fahrplan"];
const PRIVAT_R = ["lage", "kundenliste", "rueckholung", "privat"];
const bereich = (k: (t: ChefTab) => boolean) => tabs.find(({ t }) => k(t))?.r.bereich;
for (const s of PRIVAT) ok(bereich((t) => t.slug === s || !!t.auchSlugs?.includes(s)) === "privat", `„${s}“ steht im Privat-Bereich`);
for (const r of PRIVAT_R) ok(bereich((t) => t.raum === r) === "privat", `Raum „${r}“ steht im Privat-Bereich`);
for (const { r, t } of tabs) ok((r.bereich === "privat") === (t.kreis === "privat"), `„${t.label}“: Einordnung und Bereich passen zusammen`);
ok(BEREICHE.every((b) => b.key !== "privat"), "„Privatkunden“ ist kein Bereich des Menüs");
ok((shell.match(/href=\{PRIVAT_PFAD\}/g) ?? []).length === 1 && /const privatEintrag = !privat && \(/.test(shell), "genau EIN Eintrag „Privatkunden“ (Leiste und Handy-Blatt nehmen denselben)");
ok(/href="\/chef" className="on-punkt cbn-zurueck"/.test(shell) && /Zurück zum Chefbüro/.test(shell), "im Privat-Bereich steht „Zurück zum Chefbüro“");
ok(ortFinden(PRIVAT_PFAD).bereich === "privat", "/chef/privat ist die Übersicht");
const heute = lies("client/src/components/admin/ChefHeute.tsx");
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
ok(!/kundenliste|telefonkartei|rueckholung|\/chef\/lage|chef\/privat|Privat/.test(code(heute)), "„Heute“ nennt und verlinkt nichts Privates");
ok(/satz: `alle Eingänge|`alle Eingänge/.test(heute) && /alles zusammen/.test(heute), "gemischte Summen heißen „alle Eingänge“ bzw. „alles zusammen“, nie „Global“");
for (const x of PRIVAT_IN_ANDEREN) { const [p, q = ""] = x.pfad.split("?"); const o = ortFinden(p, q); ok(o.tab?.mindest === x.mindest, `Privat-Verweis „${x.label}“: Stufe wie die Seite`); }
const suche = lies("client/src/components/admin/ChefSuche.tsx");
ok(/privat\]\.filter\(\(a\) => a\.eintraege\.length > 0\)/.test(suche) && /titel: PRIVAT_LABEL/.test(suche) && /t\.art === "raum" && !t\.privat/.test(suche), "⌘K: Privates steht zuletzt unter eigener Überschrift, nie in der Raumliste");

ok(tabPfad(tabs.find(({ t }) => t.slug === "termine")!.t) === "/chef/s/termine?quelle=global" && /global: "FIAON Global/.test(lies("server/routes/fiaon-termin-zentrale.ts")), "Termine gehen mit dem vorhandenen Filter „FIAON Global“ auf");

// G (22.12.): Global | Privat | Alle — die umgebauten Seiten öffnen aus dem Menü mit ?kreis=global, der Server filtert
// nur mit Parameter (ohne bleibt der alte Weg), der Kopf der Zahlungen bleibt aus der einen Umsatz-Quelle.
const KREIS_SEITEN: [string, (t: ChefTab) => boolean, string][] = [
  ["Zahlungen", (t) => t.raum === "zahlungen", "/chef/zahlungen?kreis=global"],
  ["Rechnungen", (t) => t.slug === "rechnungen", "/chef/s/rechnungen?kreis=global"],
  ["Gebuchte Zahlungen", (t) => t.slug === "verbuchungen", "/chef/s/verbuchungen?kreis=global"],
  ["Postfach", (t) => t.slug === "postmeister", "/chef/s/postmeister?kreis=global"],
  ["WhatsApp", (t) => t.slug === "whatsapp", "/chef/s/whatsapp?kreis=global"],
];
for (const [name, f, pfad] of KREIS_SEITEN) {
  const t = tabs.find(({ t }) => f(t))?.t;
  ok(!!t && tabPfad(t) === pfad && ortFinden(pfad.split("?")[0], pfad.split("?")[1]).tab === t, `${name} öffnet aus dem Menü mit „Global“ (${pfad})`);
}
const filterQ = lies("server/lib/fiaon-kreis-filter.ts");
ok(/return k === "global" \|\| k === "privat" \? k : null;/.test(filterQ) && /if \(!kreis\) return "";/.test(filterQ) && !/UMSATZ_QUELLE_SQL|umsatzBausteine\(/.test(code(filterQ)), "Kreis-Filter: nur global|privat, sonst nichts — rechnet keinen Umsatz");
const zahlenQ = lies("server/routes/fiaon-chef-zahlen.ts");
ok(/const kreisSql = kreis \? ` AND \$\{kreisBestellungSql\(kreis, "a"\)\}` : "";/.test(zahlenQ) && /const kopf = await umsatzBausteine\(\);/.test(zahlenQ) && /\.\.\.\(kreis \? \{ kreis \} : \{\}\)/.test(zahlenQ), "Zahlungszentrale: Filter nur an der Liste, Kopf aus umsatzBausteine, ohne kreis unverändert");
const hubQ = lies("server/routes/fiaon-admin-hub.ts");
ok(/const kreis = kreisAus\(req\.query\.kreis\);\s*if \(kreis\) \{[\s\S]{0,1200}return res\.json\(\{ ok: true, data: rows, kreis \}\);\s*\}/.test(hubQ), "Rechnungen: eigener Zweig nur mit kreis — der alte Weg bleibt darunter unverändert");
ok(/AND a\.completed_at IS NOT NULL\$\{kreisSql\}/.test(hubQ) && /const kreisSql = kreis \? ` AND \$\{kreisBestellungSql\(kreis, "a"\)\}` : "";/.test(hubQ), "Verbuchungen: ohne kreis dieselbe SQL-Zeichenkette");
const pmQ = lies("server/routes/fiaon-postmeister-zentrale.ts");
ok(/if \(kreis\) wo\.push\(kreisPersonSql\(kreis, "pm\.person_id"\)\);/.test(pmQ), "Postfach: Filter nur mit kreis (Merkmal Global-Kunde)");
const waQ = lies("server/routes/fiaon-whatsapp-postfach.ts");
ok(/const kreisStueck = kreis \? sqlPool\.unsafe\(/.test(waQ) && /: sqlPool``;/.test(waQ), "WhatsApp: Filter nur mit kreis, sonst ein leeres Stück");
const raumQ = lies("client/src/components/whatsapp/WhatsAppRaum.tsx");
ok(/const mitKreis = basis\.startsWith\("\/chef"\);/.test(raumQ) && /const kreis = mitKreis \? kreisWahl : "alle";/.test(raumQ), "WhatsApp: Schalter nur im Chefbüro — das Office fragt wie bisher");
const wahlQ = lies("client/src/components/admin/ChefKreisWahl.tsx");
ok(/k === "alle" \? "" : `&kreis=\$\{k\}`/.test(wahlQ) && /return k === "global" \|\| k === "privat" \? k : "alle";/.test(wahlQ), "Schalter: ohne Angabe „Alle“ (alte Links wie bisher), „Alle“ schickt keinen Parameter");
ok(/Zahlungslage — alle Eingänge/.test(lies("client/src/components/admin/ChefZahlungen.tsx")), "Zahlungen: der Kopf sagt ehrlich „alle Eingänge“");

const post = CHEFBUERO.find((r) => r.key === "post");
ok(!!post?.verweise?.some((v) => v.pfad === "/chef/s/mail-zentrale" && v.mindest === "leitung") && ortFinden("/chef/s/mail-zentrale").raum?.bereich === "privat", "Mail-Zentrale: wohnt privat, „Post & WhatsApp“ zeigt einen Link dorthin");
ok(CHEFBUERO.every((r) => (r.verweise ?? []).every((v) => { const o = ortFinden(v.pfad.split("?")[0]); return !!o.tab && o.raum !== r && o.tab.mindest === v.mindest; })), "jeder Verweis zeigt auf einen Reiter anderswo, mit dessen Stufe");

abschnitt("E Rahmen: alles Alte noch da");
const chat = (k: string) => { const i = shell.indexOf(`className="${k}"`); return i > 0 && shell.slice(Math.max(0, i - 160), i).includes('stufe === "inhaber" &&'); };
ok(chat("cb-justin-chat") && chat("cb-schublade-chat"), "Justin-Chat in Kopf und Handy-Blatt — nur für den Inhaber");
ok((shell.match(/justinChatOeffnen/g) ?? []).length === 3, "Justin-Chat gibt es an genau diesen zwei Stellen");
for (const [was, re] of [["Suche ⌘K", /e\.metaKey \|\| e\.ctrlKey/], ["Telefon", /void telefonImChefbuero\(\)/], ["KI-Band", /<KiPauseBand /], ["WhatsApp-Band", /<WaPauseBand /], ["Zahl „Neues vom Kunden“", /chef\/global\/neu-zahl/], ["Kurzmodus", /KURZ_ZIELE/], ["Rollrahmen", /data-rollt/], ["Vollfläche", /vollflaeche \? " cb-voll" : ""/], ["Abmelden", /onClick=\{onAbmelden\}/], ["Assistent ab Geschäftsführung", /darf\("geschaeftsfuehrung"\)[^\n]*\n?[^\n]*\/chef\/s\/assistent/], ["Bildlauf nach oben (#root)", /getElementById\("root"\)/], ["„Zurück“ stellt die Stelle her (je Adresse)", /sessionStorage\.setItem\(ROLL \+ adresse\(\)/], ["Leiste einklappen (schmalSetzen)", /onClick=\{\(\) => schmalSetzen\(!eng\)\}/]] as [string, RegExp][]) ok(re.test(shell), was);
ok(/hinweisSatz/.test(heute) && /dialer\.anrufen\(z\)/.test(heute) && !/method:|fetch\(/.test(code(heute)), "„Heute“ wählt über den Weg der Anrufseite und schreibt selbst nichts");

ok(/let gemerkterStatus: ChefStatus \| null = null;/.test(chef) && /gemerkterStatus = null; \/\/ sofort vergessen/.test(chef) && /if \(!weg && !\(j\?\.ok && j\.angemeldet\)\) setStatus\(null\)/.test(chef), "Anmeldung gemerkt (kein „Einen Moment“) — nach Abmelden vergessen, abgelaufene Sitzung führt zur Anmeldung");

abschnitt("F Farbe: kein Blau");
const ohneKommentar = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const AUSNAHME = new Set(["chefbuero-glas.css", "chefbuero-apple.css", "chefbuero-seiten.css"]); // nicht mehr geladen (Rückweg)
for (const f of Array.from(AUSNAHME)) ok(!shell.includes(f), `${f} wird nicht mehr geladen`);
const stile = readdirSync(join(WURZEL, "client/src/styles")).filter((f) => /^chef(buero)?-.*\.css$|^chefbuero\.css$|^(auswertung-warteliste|mailwerk-vorsorge|zentrale-akte|akte-dunkel)\.css$/.test(f) && !AUSNAHME.has(f));
ok(stile.length >= 34, `Stil-Dateien gefunden (${stile.length})`);
const FARBE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([\d.,\s%]+\)/g;
const blaue = (css: string) => (ohneKommentar(css).match(FARBE) ?? []).filter((t) => { const c = farbeLesen(t); return !!c && c[3] > 0.02 && blau(c); });
for (const f of stile) {
  // Selektoren wie .bg-\[\#2563eb\] oder [style*="rgb(37, 99, 235)"] nennen die alten Farben nur, um sie zu ersetzen.
  const css = ohneKommentar(lies(`client/src/styles/${f}`)).replace(/\[(?:style|fill|stroke|stop-color|class)[^\]]*\]/g, "").replace(/\\#[0-9a-fA-F]+/g, "");
  const b = blaue(css); ok(b.length === 0, `${f}: kein Blau`, Array.from(new Set(b)).slice(0, 8).join(" "));
}
for (const f of ["ChefShell", "ChefHeute", "ChefPrivat", "ChefSuche", "ChefRegister", "ChefSeitenverzeichnis", "ChefLagezimmer", "ChefAufgabenLage"]) { const b = blaue(lies(`client/src/components/admin/${f}.tsx`)); ok(b.length === 0, `${f}.tsx: kein Blau`, b.slice(0, 6).join(" ")); }
ok(!/(?:bg|text|border|ring)-(?:blue|sky|indigo|cyan|violet|purple)-\d/.test(shell + heute + chef), "Rahmen und Heute: keine blauen Tailwind-Klassen");
ok(bauen() === readFileSync(ZIEL, "utf8"), "chefbuero-neutral.css passt zum Quelltext", "npx tsx scripts/chefbuero-neutral-bauen.ts laufen lassen");
const neu = lies("client/src/styles/chefbuero-neu.css") + lies("client/src/styles/chef-heute.css");
ok((neu.match(/prefers-reduced-motion/g) ?? []).length >= 2 && !/font-weight:\s*[6-9]00|font:\s*[6-9]00/.test(ohneKommentar(neu).replace(/\[[^\]]*\]/g, "")), "Bewegung abschaltbar, nichts fetter als 500");

// E-568 (22.12.2026): Verbuchungen — gefilterte Geldsummen wären eine neue Rechnung neben der Umsatz-Quelle; Summen nur unter „Alle“.
{ const v = lies("client/src/pages/admin-verbuchungen.tsx");
  ok(/\{kreis === "alle" && <div className="grid[^"]*">\s*<Kpi/.test(v) && /\{kreis === "alle" && <section/.test(v), "Verbuchungen: Umsatz-, Provisions- und Netto-Summen nur unter „Alle“"); }

console.log(`\nE-568 Chefbüro: ${gut} ok, ${rot.length} rot`);
process.exit(rot.length ? 1 : 0);
