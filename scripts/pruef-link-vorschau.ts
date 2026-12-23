/**
 * PRÜFSTAND: JEDER FIAON-LINK ZEIGT IN DER VORSCHAU SEIN EIGENES THEMA (E-631, 23.12.2026)
 *
 *   npx tsx scripts/pruef-link-vorschau.ts [--liste datei.json]
 *
 * Justin: „schau, dass du JEDEN Link von FIAON immer richtig zum Thema anpasst — JEDEN!“
 * Geht jede Adresse aus client/src/App.tsx durch — über dieselbe Weiche wie server/routes.ts und server/vite.ts — und verlangt:
 * eigener Titel, eigener Satz, ein Bild, das diesen Titel trägt, nirgends der alte Werbesatz. Wer eine neue Seite baut und hier nichts
 * einträgt, wird rot, statt dass ein Kunde es in WhatsApp sieht. Ohne Datenbank, ohne Netz; das Malen selbst wird an Proben geprüft.
 */
process.env.DATABASE_URL = "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank"; process.env.SESSION_SECRET ||= "pruefstand";
import { readFileSync, writeFileSync } from "node:fs";
const S = await import("../server/lib/fiaon-seiten-seo"); const B = await import("../server/lib/fiaon-link-bild"); const V = await import("../server/lib/fiaon-link-vorschau");
const N = await import("../shared/fiaon-link-namen"); const F = await import("../shared/fiaon-striche-figuren");
let n = 0; const fehler: string[] = []; const ok = (b: unknown, t: string) => { n++; if (!b) fehler.push(t); };
const lies = (p: string) => readFileSync(p, "utf8");

// ── Die Weiche wie im Betrieb: erst routes.ts (Fang-alles), dann die Hülle aus vite.ts ──
async function ausliefern(pfad: string): Promise<string> {
  const unbekannt = S.seiteUnbekannt(pfad);
  if (S.vorrendernErlaubt(pfad, "GET", unbekannt)) { const h = unbekannt ? S.nichtGefundenHtml(pfad) : S.seitenHtml(pfad); if (h) return h; }
  return (await S.huelleHtml(pfad)) ?? "";
}
const klar = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (h: string, name: string) => klar(h.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1] ?? "");
const WERBUNG = /Betriebssystem für Bonität|Premium Kreditkarte|Bis zu 25/;
const FALL_TITEL = new Set(["FIAON"]);
/** Vertrauliche Seiten: ausdrücklich ohne Bild (04.09.2026). */
const OHNE_BILD = new Set(["/vereinbarung", "/scp-datenraum"]);

// Diese Adressen leiten per 301 weiter (UMGEZOGEN in server/routes.ts) — sie werden nie selbst ausgeliefert.
const rt = lies("server/routes.ts"); const umgezogen = new Set([...rt.slice(rt.indexOf("const UMGEZOGEN"), rt.indexOf("...GLOBAL_UMGEZOGEN")).matchAll(/'(\/[^']*)': '/g)].map((m) => m[1]));
ok(umgezogen.has("/business") && umgezogen.has("/terms"), "UMGEZOGEN in server/routes.ts nicht gefunden");
const T = "1.1798526622163.0123456789abcdef0123456789abcdef";
const adressen = [...new Set([...lies("client/src/App.tsx").matchAll(/path="([^"]+)"/g)].map((m) => m[1]).flatMap((p) => { const q = p.replace("/*?", "").replace(/\/:[a-zA-Z]+\?/g, ""); return [q.replace(/:slug/g, "beispiel").replace(/:seite/g, "kunden").replace(/:raum/g, "geld").replace(/:fassung/g, "2020-01").replace(/:[a-zA-Z]+/g, "beispiel"), ...(/:(token|stornoToken|schluessel)/.test(q) ? [q.replace(/:[a-zA-Z]+/g, T)] : [])]; }))].filter((p) => !/^\/ratgeber(\/|$)/.test(p) && !umgezogen.has(p)).sort();
const liste: Record<string, { titel: string; satz: string; bild: string }> = {}; const jeBild = new Map<string, Set<string>>();
for (const p of adressen) {
  const h = await ausliefern(p), kopf = h.split("</head>")[0], titel = meta(kopf, "og:title"), satz = meta(kopf, "og:description"), bild = meta(kopf, "og:image");
  liste[p] = { titel, satz, bild };
  ok(titel.length >= 5 && !FALL_TITEL.has(titel), `${p}: kein eigener Titel („${titel}“) — Eintrag in server/lib/fiaon-link-vorschau.ts oder in der SEO-Tabelle fehlt`);
  ok(satz.length >= 14, `${p}: kein eigener Satz („${satz}“)`);
  ok(!(kopf.match(/<(meta|title)[^>]*>[^<]*/g) ?? []).some((m) => WERBUNG.test(m)), `${p}: der alte Werbesatz steht im Kopf`);
  ok(titel === meta(kopf, "twitter:title") && satz === meta(kopf, "twitter:description"), `${p}: Twitter/X-Kopf weicht ab`);
  if (OHNE_BILD.has(p)) { ok(!bild, `${p}: vertrauliche Seite trägt ein Bild`); continue; }
  const datei = bild.split("/").pop() ?? "", b = B.linkBildAus(datei);
  if (/\/og\/business\//.test(bild)) ok(["/", "/en"].includes(p) || bild.includes(p.replace(/^\/+/, "").replace(/\//g, "--")), `${p}: trägt das Business-Bild einer anderen Seite (${datei})`);
  else {
    ok(!!b, `${p}: kein gültiges Vorschaubild (${bild})`);
    const wort = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim(); const im = wort(b?.titel ?? "—").split(" ")[0];
    ok(b && (wort(titel).includes(im) || p === "/business/beispiel"), `${p}: Bild („${b?.titel}“) und Titel („${titel}“) passen nicht zusammen`);
    ok(!WERBUNG.test(b?.titel ?? ""), `${p}: Werbesatz im Bild`);
    ok(meta(kopf, "og:image:width") === "1200" && meta(kopf, "og:image:height") === "630" && meta(kopf, "twitter:image") === bild, `${p}: Bildmaße oder Twitter-Bild fehlen`);
  }
  jeBild.set(bild, (jeBild.get(bild) ?? new Set()).add(B.bildTitel(titel)));
}
for (const [bild, titel] of jeBild) ok(titel.size === 1, `ein Bild für verschiedene Themen: ${[...titel].join(" / ")} (${bild.slice(-40)})`);

// ── Persönliche Seiten verraten nichts und stehen in keinem Index ──
for (const p of ["/gespraech", "/termin", "/zahlung", "/unterlagen", "/vertrag-bestaetigen", "/zugang", "/partner"].map((x) => `${x}/${T}`)) ok(/noindex/.test(meta((await ausliefern(p)).split("</head>")[0], "robots")), `${p}: ohne noindex`);
// ── Namen der Chef-Seiten: dieselben wie im Menü ──
const chef = [...lies("client/src/components/admin/chef-seiten.tsx").matchAll(/\{\s*slug: "([^"]+)",\s*label: "([^"]+)"/g)];
for (const [, slug, label] of chef) ok(N.CHEF_NAMEN[slug] && label.startsWith(N.CHEF_NAMEN[slug].split(" (")[0]), `/chef/s/${slug}: Name „${N.CHEF_NAMEN[slug] ?? "—"}“ passt nicht zum Menü („${label}“)`);
ok(chef.length > 50, "Chef-Seiten nicht gefunden");
// ── Der Rückfall selbst ──
const roh = lies("client/index.html"); ok(!WERBUNG.test(roh), "client/index.html: der alte Werbesatz steht noch als Rückfall da");
ok(/huelleHtml\(req\.originalUrl\)/.test(lies("server/vite.ts")), "server/vite.ts liefert die Hülle ohne eigenen Kopf");
ok(V.linkKopf("/ganz-neue-seite").bild.includes("/og/bild/"), "eine unbekannte Adresse hat kein Bild");
// ── Das Bild: unterschrieben, malbar, klein genug für WhatsApp ──
const u = B.linkBildUrl({ titel: "Prüfung – „Löschen“ & Fristen € 🙂", figur: "lupe", welt: "fiaon", auge: "Ratgeber" }), d = u.split("/").pop()!;
ok(B.linkBildAus(d)?.titel.startsWith("Prüfung"), "Bildadresse lässt sich nicht lesen"); ok(B.linkBildAus(d.replace(/.(\.[0-9a-f]{20}\.jpg)$/, (_, r) => `A${r}`)) === null || d.includes("A."), "eine veränderte Bildadresse wird angenommen");
const sharp = (await import("sharp")).default;
for (const f of Object.keys(F.FIGUREN) as (keyof typeof F.FIGUREN)[]) for (const welt of ["fiaon", "global", "intern"] as const) {
  if (welt !== "fiaon" && !["uhr", "schloss", "karte"].includes(f)) continue;
  const j = await B.linkBildMalen({ titel: f === "uhr" ? "Donaudampfschifffahrtsgesellschaftskapitänsvertragsprüfung" : "SCHUFA-neutral anfragen: Konditions- statt Kreditanfrage in Österreich und der Schweiz", figur: f, welt, auge: "Prüfung" });
  const m = await sharp(j).metadata(); ok(m.format === "jpeg" && m.width === 1200 && m.height === 630 && j.length < 200_000, `Bild ${f}/${welt}: ${m.format} ${m.width}×${m.height}, ${Math.round(j.length / 1024)} KB`);
}
const i = process.argv.indexOf("--liste"); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(liste, null, 1));
console.log(`${adressen.length} Adressen, ${jeBild.size} verschiedene Bilder.`); fehler.forEach((f) => console.log(`  ✗ ${f}`)); console.log(`${fehler.length ? "✗" : "✓"} ${n - fehler.length}/${n} Prüfungen bestanden`); process.exit(fehler.length ? 1 : 0);
