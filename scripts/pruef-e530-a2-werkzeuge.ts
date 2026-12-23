// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: WERKZEUGE ZITIERFÄHIG, ÜBERSICHT, DATENSEITE (25.11.2026, E-530 Korb A2, Punkt A8)
//
// Ohne Datenbank, ohne Netz, ohne Browser. Drei Abschnitte, je mit „N Prüfungen, M Fehler.“:
//   1. Zitier-Kasten und Anker: jede Heimat-Seite im Register, ein Werkzeug je Seite, Kasten im Wortlaut von Anhang 5.1.11
//      (Name, Adresse mit #werkzeug / #tool, Stand, Herausgeber FIAON Global), derselbe Satz im Vorab-HTML wie im Browser,
//      dazu Beispiel-Ergebnis als Tabelle, Stand und amtliche Quelle im Vorab-HTML (was `curl -A GPTBot` sieht — der
//      Vorrenderer antwortet jedem Abrufer gleich), die Mandat-Karte unter Werkzeug und Kasten, je Werkzeug eine Zeile in
//      /llms.txt (DE und EN).
//   2. Übersicht /business/werkzeuge + /en/business/tools: alle Werkzeuge mit Kurzsatz und Link, SEO-Tabelle, Sitemap,
//      Sprachpaar, Titel/Beschreibung in Zeichen und Pixeln, Vorab-HTML, Vorschaubild, kein Angebot im Datenblock.
//   3. Datenseite /business/wissen/us-gebuehren-fristen-2027 + EN: Zeilen nur aus den Werkzeug-Modulen (jede Quelle steht dort,
//      Stichproben gegen die Rechenbausteine und gegen die Seiten FG · 58 und FG · 65), Reihenfolge Delaware → Florida →
//      Wyoming → Bund, Stand, CSV-Datei bytegleich mit der Quelle, Dataset ohne Preis.
//
// Aufruf (über das Sperr-Skript): sh …/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-e530-a2-werkzeuge.ts [--csv-schreiben] [--streng]
//   --csv-schreiben  schreibt client/public/daten/us-gebuehren-fristen-2027.csv neu (danach prüft der Lauf sie).
//   --streng         was der Vorrenderer (server/lib/fiaon-seiten-seo.ts, anderer Eigentümer) noch einbauen muss, ist ein
//                    FEHLER statt eines Hinweises: Dataset im Datenblock, fester Anker <section id="werkzeug">, die Wege aus
//                    dem Kasten neben der Tabelle, Kurzsatz je Werkzeug in der Übersicht. Die Schlussrunde läuft mit --streng;
//                    steht gfDatensatz schon im Vorrenderer, gilt --streng von selbst (der Block darf nie wieder verschwinden).
// Exit 1 bei Fehlern.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(import.meta.dirname, "..");
const HEUTE = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());

const WZ = await import("../shared/fiaon-global-seiten/werkzeuge");
const GF = await import("../shared/fiaon-global-seiten/werkzeuge/gebuehren-fristen");
const REG = await import("../shared/fiaon-global-seiten/alle");
const { E530_A2_WERKZEUGE: E530_A2, WERKZEUG_SEITEN_DE: HEIMAT_DE } = await import("../shared/fiaon-global-seiten/e530-a2-werkzeuge");
const { E530_A2_WERKZEUGE_EN: E530_A2_EN } = await import("../shared/fiaon-global-seiten/en/e530-a2-werkzeuge");
const { GLOBAL_EN_PFADE } = await import("../shared/fiaon-global-pfade");
const { SEO_BASIS, seoSeite, seoIndexierbar } = await import("../shared/fiaon-seo-seiten");
await import("../server/lib/fiaon-global-seo");
const { seitenHtml } = await import("../server/lib/fiaon-seiten-seo");
const { llmsTxt, llmsFullTxt } = await import("../server/lib/fiaon-llms");
const { OG_BUSINESS } = await import("../shared/fiaon-og-business");
const { titelPixel, beschreibungPixel, TITEL_MAX_PX, BESCHREIBUNG_MAX_PX } = await import("../shared/fiaon-pixel");
const { globalWortPruefen, globalWortPruefenEn } = await import("../shared/fiaon-global-wortregeln");
const LJK = await import("../shared/fiaon-global-seiten/werkzeuge/llc-jahreskosten");
const FP = await import("../shared/fiaon-global-seiten/werkzeuge/fristen-planer");
const DFT = await import("../shared/fiaon-global-seiten/werkzeuge/delaware-franchise-tax");

type Sp = "de" | "en";
type Block = import("../shared/fiaon-global-seiten").GlobalBlock;
type Seite = import("../shared/fiaon-global-seiten").GlobalSeite;
type WBlock = Extract<Block, { typ: "werkzeug" }>;

let gesamtP = 0; let gesamtF = 0;
let p = 0; let f = 0;
const hinweise: string[] = [];
const SEO_QUELLTEXT = fs.readFileSync(path.join(WURZEL, "server/lib/fiaon-seiten-seo.ts"), "utf8");
const STRENG = process.argv.includes("--streng") || SEO_QUELLTEXT.includes("gfDatensatz");
/** Was der Vorrenderer (fremder Eigentümer) einbauen muss: mit --streng ein Fehler, sonst ein Hinweis je Art (mit Anzahl). */
const offeneArten = new Map<string, string[]>();
const offen = (b: boolean, art: string, was: string) => {
  if (STRENG) ok(b, was);
  else if (!b) offeneArten.set(art, [...(offeneArten.get(art) ?? []), was]);
};
const ok = (b: boolean, was: string) => { p++; if (!b) { f++; console.log(`  FEHLER  ${was}`); } };
const abschnitt = (t: string) => { p = 0; f = 0; console.log(`\n── ${t} ${"─".repeat(Math.max(3, 74 - t.length))}`); };
const ende = () => { console.log(`  ${p} Prüfungen, ${f} Fehler.`); gesamtP += p; gesamtF += f; };
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ldVon = (html: string): any[] => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { try { const j = JSON.parse(m[1]); return Array.isArray(j) ? j : [j]; } catch { return []; } });
const alleSeiten: Seite[] = [...REG.GLOBAL_SEITEN, ...REG.GLOBAL_SEITEN_EN];
const werkzeugBloecke = (s: Seite): WBlock[] => s.bloecke.filter((b): b is WBlock => b.typ === "werkzeug");
const texteVon = (wert: unknown, aus: string[] = []): string[] => {
  if (typeof wert === "string") { if (wert.trim()) aus.push(wert); }
  else if (Array.isArray(wert)) wert.forEach((x) => texteVon(x, aus));
  else if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) { if (!/^(pfad|art|stand|erschienen|kennung|url|paket|typ|id|sprache|schwester|rechner|weiter)$/.test(k)) texteVon(v, aus); }
  return aus;
};
const wortregeln = (texte: string[], sp: Sp, wo: string) => {
  for (const t of texte) for (const x of (sp === "en" ? globalWortPruefenEn(t) : globalWortPruefen(t))) ok(false, `${wo}: ${x.hinweis} — „${x.treffer}“ in „${t.slice(0, 90)}“`);
};

// ═══ 1: ZITIER-KASTEN, ANKER, MANDAT-KARTE, /llms.txt ═══════════════════════════════════════════
abschnitt("1 · Zitier-Kasten und fester Anker je Werkzeug (A8)");
{
  const keys = WZ.werkzeugKeys();
  const heimat = WZ.WERKZEUG_HEIMAT as Record<string, string>;
  ok(JSON.stringify(Object.keys(heimat).sort()) === JSON.stringify([...keys].sort()), `WERKZEUG_HEIMAT deckt nicht genau die Werkzeuge ab (${Object.keys(heimat).join(", ")})`);
  ok(WZ.WERKZEUG_BASIS === SEO_BASIS, `WERKZEUG_BASIS ${WZ.WERKZEUG_BASIS} ≠ SEO_BASIS ${SEO_BASIS}`);
  ok(WZ.WERKZEUG_ANKER.de === "werkzeug" && WZ.WERKZEUG_ANKER.en === "tool", "Anker heißen nicht #werkzeug / #tool");
  // Jede Seite mit Werkzeug ist die Heimat ihres Werkzeugs — ein Werkzeug, eine zitierfähige Adresse.
  for (const s of alleSeiten) for (const b of werkzeugBloecke(s)) {
    const sp: Sp = s.pfad.startsWith("/en/") ? "en" : "de";
    const soll = sp === "en" ? GLOBAL_EN_PFADE[heimat[b.rechner]] : heimat[b.rechner];
    ok(s.pfad === soll, `${s.pfad}: trägt Werkzeug ${b.rechner}, dessen Heimat ${soll} ist (eine Seite je Werkzeug, sonst WERKZEUG_HEIMAT anpassen)`);
    ok(werkzeugBloecke(s).length === 1, `${s.pfad}: mehr als ein Werkzeug — der Anker #${WZ.WERKZEUG_ANKER[sp]} wäre doppelt`);
  }
  const mitWerkzeug = new Set(alleSeiten.filter((s) => werkzeugBloecke(s).length).map((s) => s.pfad));
  const standSoll = (k: string) => Object.values(WZ.WERKZEUGE[k as keyof typeof WZ.WERKZEUGE].zahlen).map((z) => z.stand).sort().pop() ?? "";
  for (const k of keys) {
    const w = WZ.WERKZEUGE[k];
    for (const sp of ["de", "en"] as const) {
      const pfad = sp === "en" ? GLOBAL_EN_PFADE[heimat[k]] : heimat[k];
      const s = REG.globalSeite(pfad ?? "");
      ok(!!s && mitWerkzeug.has(pfad), `${k} (${sp}): Heimat-Seite ${pfad} fehlt im Register oder trägt kein Werkzeug`);
      if (!s) continue;
      const b = werkzeugBloecke(s)[0];
      const z = WZ.werkzeugZitat(b, sp);
      ok(!!z, `${pfad}: kein Zitier-Kasten`);
      if (!z) continue;
      const url = `${SEO_BASIS}${pfad}#${WZ.WERKZEUG_ANKER[sp]}`;
      ok(z.url === url, `${pfad}: Adresse im Kasten ${z.url} ≠ ${url}`);
      ok(z.stand === standSoll(k) && /^\d{4}-\d{2}-\d{2}$/.test(z.stand) && z.stand <= HEUTE, `${pfad}: Stand ${z.stand} ≠ jüngster Stand der Zahlen ${standSoll(k)} (oder in der Zukunft)`);
      // Wortlaut nach Anhang 5.1.11.
      const muster = sp === "en"
        ? /^FIAON Global, “[^”]{8,80}”, as of \d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}, https:\/\/fiaon\.com\/en\/business\/knowledge\/[a-z0-9-]+#tool$/
        : /^FIAON Global, „[^“]{8,80}“, Stand \d{2}\.\d{2}\.\d{4}, https:\/\/fiaon\.com\/business\/wissen\/[a-z0-9-]+#werkzeug$/;
      ok(muster.test(z.zitat) && z.zitat.includes(b.name), `${pfad}: Zitierzeile nicht im Wortlaut von Anhang 5.1.11: „${z.zitat}“`);
      const T = WZ.WERKZEUG_ZITAT_WORTE[sp];
      ok(z.satz === `${T.titel}: ${z.zitat}. ${z.grundlage} ${T.hinweis}`, `${pfad}: Satz des Kastens anders gebaut`);
      ok(new RegExp(`^${T.grundlage}: .{5,}\\.$`).test(z.grundlage) && !/\(published|§|undefined|NaN/.test(z.grundlage), `${pfad}: Grundlage unvollständig („${z.grundlage}“)`);
      // Vorab-HTML: Beispiel-Ergebnis als Tabelle, Kasten mit Stand und Adresse, amtliche Quelle als Link.
      const html = seitenHtml(pfad) ?? "";
      const text = WZ.werkzeugAlsText(b, sp);
      ok(!!text.tabelle && html.includes("<table>") && text.tabelle.zeilen.flat().every((c) => html.includes(esc(c))), `${pfad}: Vorab-HTML ohne das Beispiel-Ergebnis als Tabelle`);
      ok(html.includes(esc(z.satz)), `${pfad}: Vorab-HTML ohne den Zitier-Kasten`);
      ok((text.tabelle?.fuss ?? []).at(-1) === z.satz && text.punkte.at(-1) === z.satz, `${pfad}: Kasten steht nicht am Ende des Werkzeug-Abschnitts (Tabelle/Punkte)`);
      const amtlich = w.quellen.filter((q) => !WZ.istAnbieterQuelle(q.titel));
      ok(amtlich.some((q) => html.includes(`href="${esc(q.url)}"`)), `${pfad}: Vorab-HTML ohne Link auf eine amtliche Quelle des Werkzeugs`);
      // Die Wege aus dem Kasten (Übersicht; bei den Werkzeugen der Datenseite auch diese) — im Browser und im Klartext dieselben.
      const wege = WZ.werkzeugWege(k, sp);
      ok(wege[0]?.pfad === WZ.WERKZEUGE_UEBERSICHT[sp] && wege.length === (WZ.werkzeugMitDaten(k) ? 2 : 1) && (!WZ.werkzeugMitDaten(k) || wege[1].pfad === GF.GF_PFAD[sp]), `${pfad}: Wege aus dem Kasten unvollständig`);
      ok(JSON.stringify(text.links ?? []) === JSON.stringify(wege), `${pfad}: werkzeugAlsText liefert die Wege aus dem Kasten nicht als links`);
      ok(/Grundlage: |Based on: /.test(z.grundlage) && !/\b([2-9]|1[0-2]) (weitere|other)\b/.test(z.grundlage) && !/Stellen|bodies/.test(z.grundlage), `${pfad}: Grundlage mit Ziffer oder „Stellen“ statt „Quellen“ („${z.grundlage}“)`);
      // Im Vorab-HTML (Vorrenderer, fremder Eigentümer): fester Anker am Abschnitt und die Wege neben der Tabelle.
      offen(html.includes(`<section id="${WZ.WERKZEUG_ANKER[sp]}">`), "fester Anker <section id=\"werkzeug|tool\"> am Werkzeug-Abschnitt (SeoAbschnitt.anker)", `${pfad}: Vorab-HTML ohne festen Anker <section id="${WZ.WERKZEUG_ANKER[sp]}">`);
      offen(wege.every((x) => html.includes(`href="${x.pfad}"`)), "Wege aus dem Kasten (links) neben der Ergebnistabelle", `${pfad}: Vorab-HTML ohne Link aus dem Kasten auf ${wege.map((x) => x.pfad).join(" und ")}`);
      // Mandat-Karte unter Werkzeug und Kasten.
      const iW = s.bloecke.findIndex((x) => x.typ === "werkzeug");
      const iM = s.bloecke.map((x, i) => (x.typ === "paket" || x.typ === "pakete" ? i : -1)).filter((i) => i >= 0);
      ok(iM.length > 0, `${pfad}: Mandat-Karte (Baustein „paket“) fehlt — sie bleibt`);
      ok(iM.every((i) => i > iW), `${pfad}: Mandat-Karte steht über dem Werkzeug`);
      ok(html.indexOf(esc(z.satz)) > 0 && iM.every((i) => { const h2 = (s.bloecke[i] as { h2?: string }).h2; return !h2 || html.indexOf(`<h2>${esc(h2)}</h2>`) < 0 || html.indexOf(`<h2>${esc(h2)}</h2>`) > html.indexOf(esc(z.satz)); }), `${pfad}: Mandat-Karte steht im Vorab-HTML vor dem Zitier-Kasten`);
      // llms-full.txt: derselbe Satz.
    }
  }
  const voll = llmsFullTxt();
  for (const k of keys) for (const sp of ["de", "en"] as const) {
    const pfad = sp === "en" ? GLOBAL_EN_PFADE[heimat[k]] : heimat[k];
    const b = werkzeugBloecke(REG.globalSeite(pfad)!)[0];
    ok(voll.includes(`- ${WZ.werkzeugZitat(b, sp)!.satz}`), `/llms-full.txt: Zitier-Kasten von ${pfad} fehlt`);
  }
  // /llms.txt: je Werkzeug und Sprache genau eine Zeile mit der zitierfähigen Adresse; die Übersicht obenan.
  const llms = llmsTxt();
  for (const sp of ["de", "en"] as const) {
    ok(llms.includes(`${SEO_BASIS}${WZ.WERKZEUGE_UEBERSICHT[sp]}`), `/llms.txt (${sp}): Übersicht der Werkzeuge fehlt`);
    for (const k of keys) {
      const pfad = sp === "en" ? GLOBAL_EN_PFADE[heimat[k]] : heimat[k];
      const b = werkzeugBloecke(REG.globalSeite(pfad)!)[0];
      const z = WZ.werkzeugZitat(b, sp)!;
      const zeilen = llms.split("\n").filter((l) => l.startsWith(`- [${b.name}](${z.url})`));
      ok(zeilen.length === 1 && zeilen[0].includes(b.beschreibung) && zeilen[0].includes(z.standText), `/llms.txt (${sp}): ${zeilen.length} Zeilen für ${k} (erwartet eine, mit Kurzsatz und Stand)`);
    }
  }
  // Browser: Anker am Kasten, Kasten aus werkzeugZitat, vor dem Fuß des Werkzeugs; Sprung zum Anker nach dem ersten Bild.
  const tsx = fs.readFileSync(path.join(WURZEL, "client/src/components/site/global-seite/Werkzeug.tsx"), "utf8");
  ok(/className="fd-werkzeug" id=\{WERKZEUG_ANKER\[sp\]\}/.test(tsx), "Werkzeug.tsx: Anker #werkzeug/#tool fehlt am Kasten");
  ok(tsx.includes("werkzeugZitat(b, sp)") && tsx.includes("{zitat.zitat}") && tsx.includes("{zitat.grundlage} {zitat.hinweis}"), "Werkzeug.tsx: Zitier-Kasten liest nicht werkzeugZitat");
  ok(tsx.indexOf("{zitat.titel}") > tsx.indexOf("fd-werkzeug-ergebnis") && tsx.indexOf("{zitat.titel}") < tsx.indexOf('className="fd-werkzeug-fuss"'), "Werkzeug.tsx: Zitier-Kasten steht nicht zwischen Ergebnis und Fuß");
  ok(tsx.includes("navigator.clipboard.writeText(zitat.zitat)") && tsx.includes("werkzeugWege(b.rechner, sp)") && tsx.includes("wege.map("), "Werkzeug.tsx: Kopieren oder die Wege aus dem Kasten (Übersicht, Datenseite) fehlen");
  // Die Wege sehen aus wie Links: Der Tailwind-Grundstil nimmt Farbe und Unterstrich, die Klasse fd-begriff wirkt nur in .fd-p.
  const kastenTsx = tsx.slice(tsx.indexOf("{zitat && ("), tsx.indexOf('className="fd-werkzeug-fuss"'));
  ok(/<a key=\{x\.pfad\} href=\{x\.pfad\} style=\{\{ color: "var\(--navy\)", textDecoration: "underline"/.test(kastenTsx) && !kastenTsx.includes("fd-begriff"), "Werkzeug.tsx: Wege im Kasten nicht als Link erkennbar (Farbe/Unterstrich)");
  ok(tsx.includes('setKopiert("markiert")') && tsx.includes("ZW[kopiert]"), "Werkzeug.tsx: ohne Zwischenablage keine Ansage „Zeile markiert“");
  ok(!kastenTsx.includes("<cite"), "Werkzeug.tsx: <cite> um die ganze Zitierzeile (cite steht für den Titel eines Werks)");
  ok(!/>[^<{}]*[A-Za-zÄÖÜäöü]{4,}[^<{}]*</.test(tsx.slice(tsx.indexOf("{zitat && ("), tsx.indexOf('className="fd-werkzeug-fuss"'))), "Werkzeug.tsx: getippter Text im Zitier-Kasten (Wörter gehören in WERKZEUG_ZITAT_WORTE)");
  // E-629: Die Zahl der Werkzeuge kommt aus der Liste der Heimat-Seiten — sie muss zu den Werkzeugen im Register passen.
  ok(Object.keys(WZ.WERKZEUG_HEIMAT).length === HEIMAT_DE.length, "WERKZEUGE_ZAHL: Heimat-Liste und Register nennen verschieden viele Werkzeuge");
  const seiteTsx = fs.readFileSync(path.join(WURZEL, "client/src/pages/site/global-seite.tsx"), "utf8");
  // Seit E-542 springt die Vorlage über ankerAnsteuern (anker.ts) — auch, wenn Stilblatt, Schrift oder Kalender erst danach kommen.
  ok(seiteTsx.includes("ankerAnsteuern(window.location.hash)"), "global-seite.tsx: Sprung zum Anker nach dem ersten Bild fehlt (#werkzeug liefe ins Leere)");
  const kastenSatz = (k: string, sp: Sp) => { const pf = sp === "en" ? GLOBAL_EN_PFADE[heimat[k]] : heimat[k]; return WZ.werkzeugZitat(werkzeugBloecke(REG.globalSeite(pf)!)[0], sp)!.satz; };
  wortregeln(keys.map((k) => kastenSatz(k, "de")), "de", "Zitier-Kasten DE");
  wortregeln(keys.map((k) => kastenSatz(k, "en")), "en", "Zitier-Kasten EN");
  console.log(`  ${keys.length} Werkzeuge, je DE und EN: Heimat, Kasten, Vorab-HTML, Mandat-Karte, /llms.txt, /llms-full.txt`);
}
ende();

// ═══ 2: ÜBERSICHT /business/werkzeuge ══════════════════════════════════════════════════════════
const seitenPruefen = (s: Seite, sp: Sp) => {
  const e = seoSeite(s.pfad);
  ok(!!e, `${s.pfad}: fehlt in der SEO-Tabelle`);
  ok(seoIndexierbar().some((x) => x.pfad === s.pfad), `${s.pfad}: nicht in der Sitemap`);
  ok(s.seo.titel.length <= 60 && titelPixel(s.seo.titel) <= TITEL_MAX_PX && / — FIAON Global$/.test(s.seo.titel), `${s.pfad}: Titel ${s.seo.titel.length} Zeichen / ${titelPixel(s.seo.titel)} px`);
  ok(s.seo.beschreibung.length >= 110 && s.seo.beschreibung.length <= 155 && beschreibungPixel(s.seo.beschreibung) <= BESCHREIBUNG_MAX_PX, `${s.pfad}: Beschreibung ${s.seo.beschreibung.length} Zeichen / ${beschreibungPixel(s.seo.beschreibung)} px`);
  const schwester = sp === "en" ? s.schwester : GLOBAL_EN_PFADE[s.pfad];
  ok(!!schwester && (sp === "en" ? GLOBAL_EN_PFADE[schwester] === s.pfad : !!REG.globalSeite(schwester)), `${s.pfad}: Sprachpaar fehlt`);
  const html = seitenHtml(s.pfad) ?? "";
  ok(html.includes(`<link rel="canonical" href="${SEO_BASIS}${s.pfad}"`) && !/<meta name="robots" content="[^"]*noindex/.test(html), `${s.pfad}: Vorab-HTML ohne canonical oder mit noindex`);
  ok(html.includes(`hreflang="${sp === "en" ? "de" : "en"}"`), `${s.pfad}: Vorab-HTML ohne hreflang auf die Schwester`);
  ok(html.includes(`<h1>${esc(`${s.h1}${s.h1b ? ` ${s.h1b}` : ""}`)}</h1>`), `${s.pfad}: Vorab-HTML ohne H1`);
  const ld = ldVon(html);
  ok(ld.length > 0 && !ld.some((x) => JSON.stringify(x).includes('"offers"') || /"price"\s*:/.test(JSON.stringify(x))), `${s.pfad}: Datenblock fehlt oder trägt ein Angebot/einen Preis`);
  ok(!!OG_BUSINESS[s.pfad] && fs.existsSync(path.join(WURZEL, `client/public/og/business/${OG_BUSINESS[s.pfad].datei}.jpg`)), `${s.pfad}: kein eigenes Vorschaubild (og-business-bilder.ts --ergaenzen)`);
  ok(html.includes(`/og/business/${OG_BUSINESS[s.pfad]?.datei}.jpg`), `${s.pfad}: og:image ist nicht das eigene Bild`);
  wortregeln(texteVon({ ...s, quellen: undefined }), sp, s.pfad);
  return html;
};

abschnitt("2 · Übersicht aller Werkzeuge /business/werkzeuge + /en/business/tools");
{
  const de = E530_A2.find((s) => s.pfad === WZ.WERKZEUGE_UEBERSICHT.de);
  const en = E530_A2_EN.find((s) => s.pfad === WZ.WERKZEUGE_UEBERSICHT.en);
  ok(!!de && !!en && REG.globalSeite(WZ.WERKZEUGE_UEBERSICHT.de) === de && REG.globalSeite(WZ.WERKZEUGE_UEBERSICHT.en) === en, "Übersicht fehlt im Register (DE oder EN)");
  for (const [s, sp] of [[de, "de"], [en, "en"]] as const) {
    if (!s) continue;
    const html = seitenPruefen(s, sp);
    const v = s.bloecke.find((b): b is Extract<Block, { typ: "verzeichnis" }> => b.typ === "verzeichnis");
    const erwartet = WZ.werkzeugKeys().map((k) => (sp === "en" ? GLOBAL_EN_PFADE[(WZ.WERKZEUG_HEIMAT as Record<string, string>)[k]] : (WZ.WERKZEUG_HEIMAT as Record<string, string>)[k]));
    ok(!!v && v.eintraege.length === WZ.werkzeugKeys().length && erwartet.every((x) => v.eintraege.some((e) => e.pfad === x)), `${s.pfad}: Verzeichnis nennt nicht alle ${WZ.werkzeugKeys().length} Werkzeuge`);
    for (const e of v?.eintraege ?? []) {
      const b = werkzeugBloecke(REG.globalSeite(e.pfad)!)[0];
      ok(!!b && e.titel === b.name && e.text === b.beschreibung, `${s.pfad}: Eintrag ${e.pfad} — Name/Kurzsatz nicht aus dem Baustein`);
      ok(html.includes(`href="${e.pfad}"`), `${s.pfad}: Vorab-HTML ohne Link auf ${e.pfad}`);
    }
    ok(s.bloecke.some((b) => b.typ === "karten" && b.karten.some((k) => k.pfad === GF.GF_PFAD[sp])), `${s.pfad}: Link auf die Datenseite fehlt`);
    // Die Zahl der Werkzeuge zählt nie von Hand: Beschreibung und „Kurz beantwortet“ nennen das Zahlwort der Liste.
    const zahl = WZ.werkzeugZahlwort(WZ.werkzeugKeys().length, sp);
    ok(s.seo.beschreibung.startsWith(zahl.charAt(0).toUpperCase() + zahl.slice(1) + " ") && s.kurz.includes(` ${zahl} `), `${s.pfad}: Zahl der Werkzeuge in Beschreibung oder Kurz ≠ ${zahl}`);
    // Die Verlinkung im Fließtext zerlegt keinen Namen: kein Link direkt vor einem Bindestrich oder vor dem nächsten Link.
    const kurzHtml = html.slice(html.indexOf("<section><h2>"), html.indexOf("</section>", html.indexOf("<section><h2>")));
    ok(!/<\/a>-/.test(kurzHtml) && !/<\/a> <a /.test(kurzHtml), `${s.pfad}: „Kurz beantwortet“ zerlegt einen Werkzeugnamen in Links`);
    // Der Klartext trägt den Kurzsatz schon (links[].zusatz) — der Vorrenderer muss ihn nur hinter den Link schreiben.
    const vText = v ? REG.blockAlsText(v, (x) => x, sp) : null;
    ok(!!vText?.links && vText.links.length === (v?.eintraege.length ?? -1) && vText.links.every((l, i) => l.text === v!.eintraege[i].titel && l.zusatz === v!.eintraege[i].text), `${s.pfad}: blockAlsText(verzeichnis) ohne Kurzsatz je Werkzeug (links[].zusatz)`);
    for (const e of v?.eintraege ?? []) offen(!!e.text && html.includes(esc(e.text)), "Kurzsatz je Werkzeug im Verzeichnis der Übersicht (links[].zusatz)", `${s.pfad}: Vorab-HTML ohne den Kurzsatz von ${e.pfad}`);
    ok(s.weiter.includes(GF.GF_PFAD[sp]), `${s.pfad}: Datenseite nicht im Weiterlesen`);
    ok(!s.bloecke.some((b) => b.typ === "paket" || b.typ === "pakete"), `${s.pfad}: Übersicht trägt eine Mandat-Karte (neutrale Stelle für Redaktionen)`);
  }
}
ende();

// ═══ 3: DATENSEITE GEBÜHREN UND FRISTEN 2027 ═══════════════════════════════════════════════════
abschnitt("3 · Datenseite „US-Gebühren und Fristen 2027 je Bundesstaat“ + CSV + Dataset");
{
  const csvDatei = path.join(WURZEL, "client/public", GF.GF_CSV_PFAD);
  if (process.argv.includes("--csv-schreiben")) { fs.mkdirSync(path.dirname(csvDatei), { recursive: true }); fs.writeFileSync(csvDatei, GF.gfCsv()); console.log(`  geschrieben: ${path.relative(WURZEL, csvDatei)}`); }
  ok(GF.GF_FEHLER.length === 0, `Aufbau meldet: ${GF.GF_FEHLER.join(" · ")}`);
  const Z = GF.GEBUEHREN_FRISTEN;
  ok(Z.length >= 15, `nur ${Z.length} Zeilen`);
  // Reihenfolge: Delaware, Florida, Wyoming zuerst, dann der Bund.
  const folge = Z.map((z) => z.staat).filter((x, i, a) => a.indexOf(x) === i);
  ok(JSON.stringify(folge) === JSON.stringify(["delaware", "florida", "wyoming", "bund"]), `Reihenfolge der Staaten ${folge.join(" → ")}`);
  // Jede Quelle steht in einem Werkzeug-Modul — keine neue Quelle, keine neue Zahl.
  const modulQuellen = new Set(WZ.werkzeugKeys().flatMap((k) => WZ.WERKZEUGE[k].quellen.map((q) => q.url)));
  const ids = new Set<string>();
  for (const z of Z) {
    ok(!ids.has(z.id) && /^[a-z0-9-]+$/.test(z.id), `Zeile ${z.id}: id doppelt oder ungültig`); ids.add(z.id);
    ok(z.quellen.length > 0 && z.quellen.every((q) => /^https:\/\//.test(q) && modulQuellen.has(q)), `Zeile ${z.id}: Quelle fehlt oder steht in keinem Werkzeug-Modul (${z.quellen.join(", ")})`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(z.stand) && z.stand <= HEUTE, `Zeile ${z.id}: Stand „${z.stand}“`);
    ok(z.datum === null || (/^2027-\d{2}-\d{2}$/.test(z.datum)), `Zeile ${z.id}: Datum ${z.datum} liegt nicht in 2027`);
    ok([z.min, z.max].every((x) => x === null || Number.isFinite(x)) && (z.min === null || z.max === null || z.min <= z.max), `Zeile ${z.id}: Betrag min/max ungültig`);
    const t = [z.posten.de, z.posten.en, z.betrag.de, z.betrag.en, z.faellig.de, z.faellig.en];
    ok(t.every((x) => !!x.trim() && !/NaN|undefined|Infinity|\[object/.test(x)), `Zeile ${z.id}: Text mit NaN/undefined oder leer`);
    wortregeln([z.posten.de, z.betrag.de, z.faellig.de], "de", `Zeile ${z.id}`);
    wortregeln([z.posten.en, z.betrag.en, z.faellig.en], "en", `Zeile ${z.id}`);
  }
  // Stichproben gegen die Rechenbausteine der Module und die Seiten FG · 58 (Delaware) und FG · 65 (Jahreskosten).
  const zeile = (id: string) => Z.find((z) => z.id === id);
  const LZ = LJK.LJK_ZAHLEN;
  const proben: [string, number | null | undefined, number][] = [
    ["de-llc-gruendung", zeile("de-llc-gruendung")?.min, LZ.deGruendung.wert],
    ["de-llc-jahressteuer", zeile("de-llc-jahressteuer")?.min, DFT.llcSteuer(2026)],
    ["de-llc-jahressteuer (Jahreskosten)", zeile("de-llc-jahressteuer")?.min, LZ.deSteuerNeu.wert],
    ["de-corp-bericht", zeile("de-corp-bericht")?.min, DFT.WERKZEUG.zahlen.bericht.wert],
    ["de-corp-mindest", zeile("de-corp-mindest")?.min, DFT.steuerNachAktien(1)],
    ["de-corp-hoechst", zeile("de-corp-hoechst")?.min, DFT.steuerNachAktien(10_000_000_000)],
    ["fl-llc-gruendung", zeile("fl-llc-gruendung")?.min, LZ.flArticles.wert + LZ.flAgent.wert],
    ["fl-llc-bericht", zeile("fl-llc-bericht")?.min, LJK.flBericht()],
    ["fl-corp-bericht", zeile("fl-corp-bericht")?.min, FP.floridaBericht(true)],
    ["fl-zuschlag", zeile("fl-zuschlag")?.min, LZ.flZuschlag.wert],
    ["wy-llc-gruendung", zeile("wy-llc-gruendung")?.min, LZ.wyGruendung.wert],
    ["wy-bericht", zeile("wy-bericht")?.min, LJK.wySteuer(0)],
  ];
  for (const [was, ist, soll] of proben) ok(ist === soll, `Stichprobe ${was}: ${ist} ≠ Modul ${soll}`);
  ok(zeile("de-llc-jahressteuer")?.datum === "2027-06-01" && zeile("de-corp-bericht")?.datum === "2027-03-01" && zeile("fl-llc-bericht")?.datum === "2027-05-01" && zeile("irs-5472")?.datum === "2027-04-15",
    "Stichprobe Fälligkeiten (1. Juni, 1. März, 1. Mai, 15. April 2027) weicht ab");
  // Das Gesetz hinter der alten und der neuen Jahressteuer der LLC steht an der Zeile (Quelle, CSV), nicht nur in der Fußnote.
  const hb400 = FP.WERKZEUG.zahlen.deLlcAlt.quelle;
  ok(!!hb400 && !!zeile("de-llc-jahressteuer")?.quellen.includes(hb400) && FP.WERKZEUG.zahlen.deLlcNeuAb.quelle === hb400, `Zeile de-llc-jahressteuer ohne die Quelle von House Bill 400 (${hb400})`);
  // Maschinenwerte der CSV einheitlich: Fristen ohne eigenen Betrag; nur ein kleinster Betrag = nach oben offen (nie nur ein größter).
  for (const z of Z) {
    ok(z.art !== "frist" || (z.min === null && z.max === null), `Zeile ${z.id}: Frist mit Betrag in min/max (Spaltenregel der Seite)`);
    ok(z.min !== null || z.max === null, `Zeile ${z.id}: nur ein größter Betrag ohne kleinsten`);
  }
  // Die Quellen der Kennzahlen (Kopf, Kurz, Fragen, Fußnoten) stehen in gfQuellen — auch wenn eine Kennzahl in keiner Zeile steht.
  const gq = new Set(GF.gfQuellen().map((q) => q.url));
  ok(GF.GF_KENNZAHLEN_QUELLEN.length >= 5 && GF.GF_KENNZAHLEN_QUELLEN.every((u) => gq.has(u)), `Quellen der Kennzahlen fehlen unter „Quellen“: ${GF.GF_KENNZAHLEN_QUELLEN.filter((u) => !gq.has(u)).join(", ")}`);
  // Titel: Trägt eine Adresse in zwei Modulen verschiedene Titel, gilt der des Fristen-Planers.
  for (const q of GF.gfQuellen()) { const t = FP.WERKZEUG.quellen.find((x) => x.url === q.url)?.titel; ok(!t || t === q.titel, `Quelle ${q.url}: Titel „${q.titel}“ statt „${t}“ (Fristen-Planer)`); }
  const fg = (pfad: string) => JSON.stringify(REG.globalSeite(pfad) ?? {});
  for (const [pfad, werte] of [["/business/wissen/delaware-franchise-tax", ["400 $", "50 $", "175 $", "200.000 $"]], ["/business/wissen/us-llc-laufende-kosten", ["110 $", "138,75 $", "60 $", "100 $"]]] as const) {
    for (const w of werte) ok(fg(pfad).includes(w) && Z.some((z) => z.betrag.de.includes(w)), `Abgleich ${pfad}: „${w}“ steht nicht auf der Seite und in der Datentabelle`);
  }
  // Die beiden Seiten.
  const de = E530_A2.find((s) => s.pfad === GF.GF_PFAD.de);
  const en = E530_A2_EN.find((s) => s.pfad === GF.GF_PFAD.en);
  ok(!!de && !!en && REG.globalSeite(GF.GF_PFAD.de) === de && REG.globalSeite(GF.GF_PFAD.en) === en, "Datenseite fehlt im Register (DE oder EN)");
  for (const [s, sp] of [[de, "de"], [en, "en"]] as const) {
    if (!s) continue;
    const html = seitenPruefen(s, sp);
    const tabellen = s.bloecke.filter((b): b is Extract<Block, { typ: "tabelle" }> => b.typ === "tabelle");
    ok(JSON.stringify(tabellen.map((t) => t.id)) === JSON.stringify(GF.GF_STAATEN), `${s.pfad}: Tabellen ${tabellen.map((t) => t.id).join(", ")}`);
    for (const t of tabellen) {
      ok(t.zeilen.length === Z.filter((z) => z.staat === t.id).length && t.zeilen.every((r) => r.length === t.kopf.length && !!r[4]), `${s.pfad} [${t.id}]: Zeilen oder Quelle je Zeile fehlen`);
      ok((t.fuss ?? []).some((x) => x.startsWith(sp === "en" ? "As of " : "Stand: ")), `${s.pfad} [${t.id}]: Stand fehlt in der Fußnote`);
      ok(t.zeilen.flat().every((c) => html.includes(esc(c))), `${s.pfad} [${t.id}]: Vorab-HTML zeigt die Tabelle nicht vollständig`);
    }
    ok(s.quellen?.[0]?.url === GF.GF_CSV_URL && html.includes(`href="${GF.GF_CSV_URL}"`), `${s.pfad}: CSV-Datei nicht als erste Quelle / nicht verlinkt`);
    ok(JSON.stringify((s.quellen ?? []).slice(1).map((q) => q.url)) === JSON.stringify(GF.gfQuellen().map((q) => q.url)), `${s.pfad}: Quellen ≠ Quellen der Zeilen`);
    ok(s.weiter.includes(WZ.WERKZEUGE_UEBERSICHT[sp]), `${s.pfad}: Übersicht der Werkzeuge nicht im Weiterlesen`);
    // Jeder Dollar-Betrag in Kopf, Kurz, Fragen und Fußnoten, der eine Zahl eines Moduls ist, hat deren Quelle unter „Quellen“.
    const seitenQuellen = new Set((s.quellen ?? []).map((q) => q.url));
    const modulZahlen = [FP.WERKZEUG, DFT.WERKZEUG, LJK.WERKZEUG].flatMap((w) => Object.values(w.zahlen));
    const texte = [s.kurz, ...s.ziffern.map((x) => `${x.wert} ${x.label}`), ...s.fragen.map((x) => `${x.f} ${x.a}`), ...tabellen.flatMap((t) => t.fuss ?? [])];
    const betraege = texte.flatMap((t) => [...t.matchAll(sp === "en" ? /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(?!\d)/g : /(?<![\d.,])(\d{1,3}(?:\.\d{3})*(?:,\d{2})?) \$/g)]
      .map((m) => Number(sp === "en" ? m[1].replace(/,/g, "") : m[1].replace(/\./g, "").replace(",", "."))));
    let belegt = 0;
    for (const b of new Set(betraege)) {
      const kandidaten = modulZahlen.filter((z) => z.wert === b);
      // Belegt: eine Zahl eines Moduls mit diesem Wert hat ihre Quelle unter „Quellen“ — oder eine Zeile mit diesem Betrag
      // (Summe wie Annual Report mit Zusatzgebühr) trägt nur Quellen, die dort stehen.
      const ueberZeile = Z.some((z) => (z.min === b || z.max === b) && z.quellen.every((q) => seitenQuellen.has(q)));
      if (!kandidaten.length && !ueberZeile) continue; // reine Rechnung ohne eigene Zahl — ihre Teile tragen die Zeilen.
      belegt++;
      ok(kandidaten.some((z) => seitenQuellen.has(z.quelle)) || ueberZeile, `${s.pfad}: Betrag ${b} $ ohne seine Modul-Quelle unter „Quellen“ (${kandidaten.map((z) => z.quelle).join(" oder ")})`);
    }
    ok(belegt >= 4, `${s.pfad}: nur ${belegt} Beträge gegen die Module abgeglichen`);
    ok(!texte.some((t) => t.includes("House Bill 400")) || seitenQuellen.has(hb400), `${s.pfad}: nennt House Bill 400 ohne das Gesetz unter „Quellen“`);
    // Keine Frage, die eine andere Seite wortgleich stellt (die Fragen-Seite nähme nur eine, zwei Antworten verwirrten).
    for (const q of [...s.fragen, ...E530_A2.concat(E530_A2_EN).filter((x) => x.pfad === WZ.WERKZEUGE_UEBERSICHT[sp]).flatMap((x) => x.fragen)]) {
      const doppelt = alleSeiten.filter((x) => x.fragen.some((y) => y.f === q.f));
      ok(doppelt.length === 1, `Frage „${q.f}“ steht auf ${doppelt.map((x) => x.pfad).join(", ")}`);
    }
    // Dataset: fertig gebaut, ohne Preis; Name = Name der Zitierzeile; eingebaut in den Vorrenderer (fremder Eigentümer).
    const ds = GF.gfDatensatz(sp, { beschreibung: s.seo.beschreibung, erschienen: s.erschienen });
    const dsText = JSON.stringify(ds);
    ok(ds["@type"] === "Dataset" && (ds.distribution as any[])?.[0]?.contentUrl === GF.GF_CSV_URL && (ds.distribution as any[])?.[0]?.encodingFormat === "text/csv"
      && String(ds.description).length >= 50 && !dsText.includes('"offers"') && !/"price"/.test(dsText) && !/free/i.test(dsText), `${s.pfad}: Dataset unvollständig oder mit Preis/„free“`);
    const zitierText = JSON.stringify(s.bloecke.find((b) => b.id === "zitieren") ?? {});
    ok(ds.name === GF.GF_TITEL[sp] && s.seo.titel.startsWith(GF.GF_TITEL[sp]) && zitierText.includes(sp === "en" ? `“${GF.GF_TITEL.en}”` : `„${GF.GF_TITEL.de}“`), `${s.pfad}: Dataset-Name „${ds.name}“ ≠ Name der Zitierzeile`);
    ok(ds.usageInfo === `${SEO_BASIS}${s.pfad}#zitieren` && s.bloecke.some((b) => b.id === "zitieren") && ds.datePublished === s.erschienen && ds.dateModified === GF.gfStand(), `${s.pfad}: Dataset usageInfo/datePublished/dateModified`);
    offen(ldVon(html).some((x) => x?.["@type"] === "Dataset"), "Dataset im Datenblock der Datenseite (gfDatensatz)", `${s.pfad}: Dataset steht noch nicht im Vorab-HTML (gfDatensatz)`);
  }
  // CSV-Datei: bytegleich mit der Quelle, jede Zeile vollständig.
  ok(fs.existsSync(csvDatei), `${GF.GF_CSV_PFAD} fehlt — mit --csv-schreiben erzeugen`);
  if (fs.existsSync(csvDatei)) {
    const datei = fs.readFileSync(csvDatei, "utf8");
    ok(datei === GF.gfCsv(), `${GF.GF_CSV_PFAD}: veraltet — mit --csv-schreiben neu schreiben`);
    const zeilen = datei.replace(/^﻿/, "").split("\r\n").filter(Boolean);
    const spalten = (l: string) => { let n = 1; let q = false; for (const c of l) { if (c === '"') q = !q; else if (c === "," && !q) n++; } return n; };
    ok(zeilen.length === Z.length + 1 && zeilen.every((l) => spalten(l) === 16), `${GF.GF_CSV_PFAD}: ${zeilen.length - 1} Zeilen, Spalten ${[...new Set(zeilen.map(spalten))].join("/")} (erwartet ${Z.length} × 16)`);
    ok(zeilen.slice(1).every((l) => /https:\/\//.test(l) && /,2026-\d{2}-\d{2}$/.test(l)), `${GF.GF_CSV_PFAD}: Zeile ohne Quelle oder ohne Stand`);
  }
  const robots = fs.readFileSync(path.join(WURZEL, "client/public/robots.txt"), "utf8");
  const sperren = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map((m) => m[1]);
  ok(!sperren.some((x) => GF.GF_CSV_PFAD.startsWith(x.replace(/\$$/, ""))), `robots.txt sperrt ${GF.GF_CSV_PFAD}`);
  ok(!GF.GF_CSV_PFAD.startsWith("/business/"), "CSV liegt unter /business (dort bekommt jede unbekannte Adresse 404 vor den Dateien)");
}
ende();

console.log(`\n── Ergebnis ─────────────────────────────────────────────────────────────────`);
for (const h of hinweise) console.log(`  Hinweis: ${h}`);
for (const [art, liste] of offeneArten) console.log(`  Hinweis (${liste.length}×, Einbau in server/lib/fiaon-seiten-seo.ts, mit --streng ein Fehler): ${art} — z. B. ${liste[0]}`);
console.log(`  ${gesamtP} Prüfungen, ${gesamtF} Fehler.`);
process.exit(gesamtF ? 1 : 0);
