/**
 * PRÜFSTAND: EIGENES VORSCHAUBILD JE BUSINESS-ADRESSE (27.10.2026, E-439)
 *
 *   npx tsx scripts/pruef-og-business.ts
 *
 * Prüft ohne Datenbank und ohne Netz:
 *   1. jede Register-Seite (DE + EN), beide Übersichten und jede Landingpage steht in shared/fiaon-og-business.ts,
 *   2. die Datei liegt in client/public/og/business, ist ein JPEG mit 1200×630 und unter 300 KB (WhatsApp lädt größere nicht),
 *   3. das Redaktionsbild (DE/EN) für neue Redaktionsartikel ist da,
 *   4. das ausgelieferte Vorab-HTML trägt dieses Bild samt Maßen und eigenem Alternativtext — nie das Bonitäts-Bild,
 *   5. keine Datei im Ordner ist verwaist (Seite gelöscht, Bild geblieben),
 *   6. das Bild ist nicht veraltet: Alternativtext = H1 + h1b der Register-Seite (E-530, 25.11.2026).
 */
process.env.DATABASE_URL ||= "postgres://pruefstand:ohne@127.0.0.1:1/keine-datenbank";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const { GLOBAL_SEITEN, GLOBAL_SEITEN_EN } = await import("../shared/fiaon-global-seiten/alle");
const { LANDINGPAGES } = await import("../shared/fiaon-global-seiten/landingpages");
const { OG_BUSINESS } = await import("../shared/fiaon-og-business");
const { ogBusinessBild, ogDateiName, OG_BUSINESS_REDAKTION } = await import("../shared/fiaon-og-business-regeln");
const { seitenHtml } = await import("../server/lib/fiaon-seiten-seo");

let pruefungen = 0;
const fehler: string[] = [];
const ok = (bed: boolean, text: string) => { pruefungen++; if (!bed) fehler.push(text); };
const ORDNER = join(process.cwd(), "client/public/og/business");

/** Breite und Höhe aus dem SOF-Segment eines JPEG — ohne Bildbibliothek. */
function jpegMasse(datei: string): { b: number; h: number } | null {
  const d = readFileSync(datei);
  if (d[0] !== 0xff || d[1] !== 0xd8) return null;
  let i = 2;
  while (i < d.length) {
    if (d[i] !== 0xff) return null;
    const m = d[i + 1];
    const laenge = d.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: d.readUInt16BE(i + 5), b: d.readUInt16BE(i + 7) };
    i += 2 + laenge;
  }
  return null;
}

const registerSeite = new Map([...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((s) => [s.pfad, s] as const));
const pflicht = [
  ...GLOBAL_SEITEN.map((s) => s.pfad), ...GLOBAL_SEITEN_EN.map((s) => s.pfad), "/business", "/en/business",
  ...LANDINGPAGES.map((l) => l.pfad), OG_BUSINESS_REDAKTION.de, OG_BUSINESS_REDAKTION.en,
];

for (const pfad of pflicht) {
  const e = OG_BUSINESS[pfad];
  // E-629/E-631 (23.12.2026): Eine Seite aus dem Register darf ohne fertiges Bild sein — dann malt der Server es aus ihrem Titel;
  // ob das stimmt, prüft der Abschnitt „ausgeliefertes HTML“ weiter unten. Startseite, Landingpages und Redaktion brauchen eins.
  ok(!!e || !!registerSeite.get(pfad), `${pfad}: kein eigenes Vorschaubild — npx tsx scripts/og-business-bilder.ts laufen lassen`);
  if (!e) continue;
  ok(e.datei === ogDateiName(pfad), `${pfad}: Dateiname ${e.datei} ≠ Regel ${ogDateiName(pfad)}`);
  ok(e.alt.length >= 12 && !/Betriebssystem für Bonität/.test(e.alt) && /FIAON Global/.test(e.alt), `${pfad}: Alternativtext fehlt, nennt FIAON Global nicht oder trägt den Bonitäts-Werbesatz („${e.alt}“)`);
  const datei = join(ORDNER, `${e.datei}.jpg`);
  ok(existsSync(datei), `${pfad}: Datei fehlt (${datei})`);
  if (!existsSync(datei)) continue;
  const m = jpegMasse(datei);
  ok(!!m && m.b === 1200 && m.h === 630, `${pfad}: kein 1200×630-JPEG (${m ? `${m.b}×${m.h}` : "unlesbar"})`);
  ok(statSync(datei).size < 300_000, `${pfad}: ${Math.round(statSync(datei).size / 1000)} KB — WhatsApp zeigt Bilder über 300 KB nicht`);
}

// 25.11.2026 (E-530 Korb A Teil 2): Ein fertiges Bild zeigt H1 und h1b der Seite, der Alternativtext ist genau diese Zeile. Ändert sich
// die H1, nimmt ogBusinessBild(pfad, ueberschrift) das Bild seit E-629 nicht mehr — die Seite bekommt das gemalte Bild mit heutigem Titel.
const { linkBildAus: gemaltesBild, bildTitel: titelImBild } = await import("../server/lib/fiaon-link-bild");
let fertig = 0, gemalt = 0;

// Das ausgelieferte HTML — für jede indexierbare Seite und die Übersichten.
// 29.10.2026 (E-461): Die Übersichten sind die Startseite (/ und /en) — /business und /en/business leiten per 301 dorthin.
for (const pfad of [...GLOBAL_SEITEN.map((s) => s.pfad), ...GLOBAL_SEITEN_EN.map((s) => s.pfad), "/", "/en"]) {
  const html = seitenHtml(pfad, { bereich: "business" }) ?? "";
  const reg = registerSeite.get(pfad);
  let bild = ogBusinessBild(pfad, reg ? `${reg.h1}${reg.h1b ? " " + reg.h1b : ""}` : undefined);
  if (bild) fertig++;
  else {
    const url = (html.match(/<meta property="og:image" content="([^"]*)"/) ?? [])[1] ?? "";
    const b = gemaltesBild(url.split("/").pop() ?? "");
    ok(b?.welt === "global" && b.titel === titelImBild(reg?.seo.titel ?? ""), `${pfad}: gemaltes Vorschaubild trägt nicht den Titel der Seite („${b?.titel}“)`);
    bild = { url, alt: reg?.seo.titel ?? "" }; gemalt++;
  }
  ok(html.includes(`<meta property="og:image" content="${bild.url}"`), `${pfad}: og:image im Vorab-HTML ist nicht das eigene Bild`);
  ok(html.includes(`<meta name="twitter:image" content="${bild.url}"`), `${pfad}: twitter:image fehlt`);
  ok(html.includes('<meta property="og:image:width" content="1200"') && html.includes('<meta property="og:image:height" content="630"'), `${pfad}: Bildmaße fehlen`);
  ok(!/<meta [^>]*content="[^"]*Betriebssystem für Bonität/.test(html), `${pfad}: der Bonitäts-Werbesatz steht noch in einem Meta-Tag`);
  ok(!/<meta name="keywords"/.test(html), `${pfad}: Stichwörter der Privatkunden im Kopf`);
  ok(html.includes('<meta property="og:site_name" content="FIAON Global"'), `${pfad}: og:site_name ist nicht „FIAON Global“`);
  ok(html.includes('<meta name="twitter:card" content="summary_large_image"'), `${pfad}: twitter:card nicht summary_large_image`);
}

// 08.12.2026 (E-557, Justin: „da soll nie wieder stehen ‚Betriebssystem für Bonität‘“): Persönliche Links tragen den Kopf von
// FIAON Global — geprüft über DIESELBE Weiche wie server/routes.ts (vorrendernErlaubt + seiteUnbekannt), mit echten Token-Formen
// (zwei Punkte: ref.ablauf.signatur). Erfundene Token. Gegenprüfung 08.12.: Die erste Fassung prüfte nur seitenHtml und übersah,
// dass routes.ts Pfade mit Punkt vorher weitergab.
{
  // E-631 (23.12.2026): Persönliche Links und gemeinsame Seiten tragen nicht mehr das Bild der Startseite, sondern eins mit ihrem eigenen
  // Titel (server/lib/fiaon-link-bild.ts). Geprüft wird: helle Global-Welt und derselbe Titel im Bild.
  const { linkBildAus, bildTitel } = await import("../server/lib/fiaon-link-bild");
  const bildIn = (kopf: string) => linkBildAus((kopf.match(/<meta property="og:image" content="([^"]*)"/) ?? [])[1]?.split("/").pop() ?? "");
  const { businessLinkSeite, vorrendernErlaubt, seiteUnbekannt, nichtGefundenHtml, globalStartBild, organisationLd } = await import("../server/lib/fiaon-seiten-seo");
  const start = globalStartBild(false), startEn = globalStartBild(true);
  ok(!!start && !!startEn, "Vorschaubild der Startseite (DE/EN) fehlt in shared/fiaon-og-business.ts");
  const TOKEN = "FIAON-IA-TEST000.1797976799000.0123456789abcdef0123456789abcdef";
  const kopfVon = (html: string) => html.split("</head>")[0];
  const pruefKopf = (pfad: string, html: string, bild: string | undefined, titel: RegExp) => {
    const kopf = kopfVon(html);
    ok(html.length > 0, `${pfad}: kein eigener Kopf — der Server liefert index.html mit dem Privatkunden-Werbesatz`);
    ok(!(kopf.match(/<(meta|title)[^>]*>[^<]*/g) ?? []).some((m) => /Betriebssystem für Bonität|Bonitätsauskunft|Girokonto|Kreditkarte/.test(m)), `${pfad}: Privatkunden-Satz in Titel oder Meta-Tag`);
    const b = bildIn(kopf), titelIm = (kopf.match(/<meta property="og:title" content="([^"]*)"/) ?? [])[1] ?? "";
    ok(b?.titel === bildTitel(titelIm) && b?.welt === (bild ?? "global"), `${pfad}: og:image trägt nicht den Titel der Seite („${b?.titel}“ / „${titelIm}“, Welt ${b?.welt})`);
    ok(!kopf.includes("og-fiaon.jpg"), `${pfad}: das Privatkunden-Bild steht noch im Kopf (auch JSON-LD)`);
    ok(titel.test((kopf.match(/<meta property="og:title" content="([^"]*)"/) ?? [])[1] ?? ""), `${pfad}: og:title passt nicht (${titel})`);
    ok(kopf.includes('<meta property="og:site_name" content="FIAON Global"'), `${pfad}: og:site_name ist nicht „FIAON Global“`);
    ok(/<meta name="robots" content="noindex,nofollow"/.test(kopf), `${pfad}: robots ist nicht noindex,nofollow`);
  };
  // Seiten, die routes.ts über den Fang-alles-Handler ausliefert (GET, bekannte Adresse).
  const links: [string, string | undefined, RegExp][] = [
    [`/business/angebot/${TOKEN}`, "global", /^Ihr persönliches Angebot — FIAON Global$/],
    [`/business/angebot/${TOKEN}/`, "global", /^Ihr persönliches Angebot — FIAON Global$/],
    [`/business/angebot/${TOKEN}/bestehende-gesellschaft`, "global", /^Ihr persönliches Angebot — FIAON Global$/],
    ["/business/gruendung/16-n0n5np4w-0123456789abcdef0123456789abcdef", "global", /^Gründung Ihrer US-Gesellschaft — FIAON Global$/],
    ["/business/gruendung/16-n0n5np4w-0123456789abcdef0123456789abcdef/m/7-mxmk6ygw-0123456789abcdef0123456789abcdef", "global", /^Gründung Ihrer US-Gesellschaft — FIAON Global$/],
    ["/partner/FIAON-IA-KTEST00.1.0123456789abcdef0123456789abcdef", "fiaon", /^Ihr Partnerbereich — FIAON$/],
    ["/business/login", "global", /^Anmelden — FIAON Global$/], ["/business/zugang", "global", /^Ihren Zugang einrichten — FIAON Global$/],
    ["/business/konto", "global", /^Ihr Kundenportal — FIAON Global$/], ["/business/passwort-vergessen", "global", /^Passwort zurücksetzen — FIAON Global$/],
    ["/en/business/login", "global", /^Sign in — FIAON Global$/], ["/en/business/access", "global", /^Set up your access — FIAON Global$/],
  ];
  for (const [pfad, bild, titel] of links) {
    const unbekannt = seiteUnbekannt(pfad);
    ok(!unbekannt, `${pfad}: gilt als unbekannte Adresse (404)`);
    ok(vorrendernErlaubt(pfad, "GET", unbekannt), `${pfad}: routes.ts gäbe die Adresse an den statischen Rückfall weiter (index.html)`);
    pruefKopf(pfad, seitenHtml(pfad) ?? "", bild, titel);
  }
  // Zahlungsseite aus Global-Mails: nur mit ?bereich=business (der Weg in routes.ts ruft seitenHtml mit bereich).
  const zahlung = seitenHtml("/zahlung/FIAON-TEST00", { bereich: "business" }) ?? "";
  pruefKopf("/zahlung/FIAON-TEST00?bereich=business", zahlung, "global", /^Ihre Zahlung — FIAON Global$/);
  ok(zahlung.includes('<meta property="og:url" content="https://fiaon.com/zahlung/FIAON-TEST00?bereich=business"'), "/zahlung: og:url ohne ?bereich=business — dort stünde der Privat-Kopf");
  ok(seitenHtml("/zahlung/FIAON-TEST00") === null, "/zahlung ohne bereich: soll unverändert bleiben (Privat-Weg)");
  // Was weiter wie bisher läuft: Dateien und Bot-Proben mit Punkt, andere Methoden, Adressen außerhalb.
  ok(!vorrendernErlaubt("/business/angebot/bild.png", "GET", seiteUnbekannt("/business/angebot/bild.png")), "/business/angebot/bild.png: darf nicht als Seite ausgeliefert werden");
  ok(!vorrendernErlaubt(`/business/angebot/${TOKEN}`, "HEAD", false), "HEAD auf eine Token-Seite: wie bisher weiter (next)");
  ok(vorrendernErlaubt("/business/wp-login.php", "GET", seiteUnbekannt("/business/wp-login.php")) && seiteUnbekannt("/business/wp-login.php"), "/business/wp-login.php: bleibt 404");
  ok(!vorrendernErlaubt("/assets/index-abc123.js", "GET", false), "Dateien mit Punkt: weiter an den statischen Rückfall");
  ok(businessLinkSeite("/start") === null && businessLinkSeite("/app") === null && businessLinkSeite("/businessplan") === null, "businessLinkSeite greift außerhalb von /business, /partner und /zahlung");
  ok(businessLinkSeite("/business/angebot/x$&y") === null, "businessLinkSeite: unsichere Zeichen (Ersatzmuster) müssen null ergeben");
  ok(businessLinkSeite(`/business/angebot/${TOKEN}/`)?.pfad === `/business/angebot/${TOKEN}`, "businessLinkSeite: Groß/klein oder Schrägstrich des Tokens verändert");
  // Gegenprüfung 2: Privat-Seiten bleiben, wie sie sind (Startgespräch /termin samt /en/book-a-call, AGB des Privat-Produkts).
  for (const pfad of ["/termin", "/en/book-a-call", "/agb"]) {
    const kopf = kopfVon(seitenHtml(pfad) ?? "");
    ok(!!kopf && !kopf.includes(start?.url ?? "#") && !kopf.includes(startEn?.url ?? "#"), `${pfad}: Privat-Seite trägt das Bild von FIAON Global`);
  }
  ok((seitenHtml("/termin/justin") ?? "").includes('<link rel="canonical" href="https://fiaon.com/justin"'), "/termin/justin: canonical soll /justin sein");
  // Ersatzmuster in einer Adresse („$&“, „$'“) zerlegen den Kopf nicht mehr (kopfEinsetzen mit Ersetzer-Funktion).
  for (const pfad of ["/business/x$&y", "/business/x$'y"]) {
    const h = nichtGefundenHtml(pfad) ?? "";
    ok(h.split("</head>").length === 2 && h.split("<title>").length === 2 && h.split('<div id="root">').length === 2, `${pfad} (404): Kopf durch Ersatzmuster zerlegt`);
  }
  ok(JSON.stringify(organisationLd("business")).includes("icon-512.png") && JSON.stringify(organisationLd("business", { portal: true })).includes("og-fiaon.jpg"), "organisationLd: Business = Logo, Kundenportal unverändert (E-510)");
  // 404 unter /business und der Organisations-Block: nie das Privatkunden-Bild.
  for (const pfad of ["/business/gibt-es-nicht", "/en/business/angebot/x"]) {
    const kopf = kopfVon(nichtGefundenHtml(pfad) ?? "");
    ok(!kopf.includes("og-fiaon.jpg") && !(kopf.match(/<(meta|title)[^>]*>[^<]*/g) ?? []).some((m) => /Betriebssystem für Bonität/.test(m)), `${pfad} (404): Privatkunden-Bild oder -Satz im Kopf`);
  }
  ok(!JSON.stringify(organisationLd("business")).includes("og-fiaon.jpg"), "organisationLd(business): Privatkunden-Bild im Datenblock");
  // Gemeinsame Seiten, die Global-Kunden geschickt bekommen (Terminseite, Kontakt, Recht): Bild der Startseite, kein Werbesatz.
  for (const pfad of ["/justin", "/termin/justin", "/kontakt", "/en/contact", "/impressum", "/datenschutz", "/privacy", "/cookie-einstellungen"]) {
    const kopf = kopfVon(seitenHtml(pfad) ?? ""), b = bildIn(kopf);
    ok(b?.welt === "global" && !!b.titel && (/justin/.test(pfad) ? b.foto === "justin" : true), `${pfad}: kein eigenes Vorschaubild in der Welt von FIAON Global`);
    ok(!(kopf.match(/<(meta|title)[^>]*>[^<]*/g) ?? []).some((m) => /Betriebssystem für Bonität/.test(m)), `${pfad}: Werbesatz in Titel oder Meta-Tag (auch og:image:alt)`);
  }
}

// Verwaiste Dateien.
if (existsSync(ORDNER)) {
  const bekannt = new Set(Object.values(OG_BUSINESS).map((e) => `${e.datei}.jpg`));
  for (const f of readdirSync(ORDNER)) ok(bekannt.has(f), `client/public/og/business/${f}: keine Seite dazu (verwaist — löschen oder Skript neu laufen lassen)`);
}

console.log(`\nVorschaubilder Business: ${Object.keys(OG_BUSINESS).length} in der Liste, ${pflicht.length} Pflichtadressen.`);
if (fehler.length) { console.log(fehler.map((f) => `  FEHLER  ${f}`).join("\n")); }
console.log(`${pruefungen} Prüfungen, ${fehler.length} Fehler.`);
process.exit(fehler.length ? 1 : 0);
