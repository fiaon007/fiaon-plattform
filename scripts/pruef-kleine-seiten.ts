// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DIE KLEINEN SEITEN DES SERVERS (E-699, 02.01.2027)
//
// Abmelden aus der Mail, neue E-Mail-Adresse, Erinnerungen beenden, Auskunft beauftragen, Kalender-Abo, „Ich rufe selbst an“: Sie kommen
// fertig vom Server und stehen in EINEM Rahmen (server/lib/fiaon-kleine-seite.ts). Der Prüfstand hält fest:
//   1. Der Rahmen: genau eine Überschrift, nicht in Suchmaschinen, kein fremder Server, kein Skript, fremde Angaben werden gesichert.
//   2. Jede Seite nutzt ihn; keine trägt wieder ein eigenes Kästchen. Die Bilder gibt es wirklich.
//   3. Ein GET ändert nichts, wo ein Klick nötig ist: Dort steht ein Formular mit POST.
//   4. Zustimmungen und Widerrufsbelehrung stehen Zeichen für Zeichen da (nie durch `feinerStrich`).
// Ohne Datenbank, ohne Netz: node_modules/.bin/tsx scripts/pruef-kleine-seiten.ts
// ═══════════════════════════════════════════════════════════════════════════
process.env.DATABASE_URL ||= "postgresql://keine-datenbank.invalid/pruefstand";
process.env.CRONS = "aus";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const WURZEL = join(import.meta.dirname, "..");
const lies = (p: string) => readFileSync(join(WURZEL, p), "utf8");
let gut = 0, rot = 0;
const ok = (b: unknown, was: string, zusatz?: unknown) => { if (b) gut++; else { rot++; console.log(`✗ ${was}`, zusatz ?? ""); } };

const { kleineSeite, sicherText, feinerStrich } = await import("../server/lib/fiaon-kleine-seite");
const { kalenderSeiteHtml, kalenderUnbekanntHtml } = await import("../server/lib/fiaon-kalender-seite");

// ── 1 Der Rahmen ──
const BOESE = `<img src=x onerror=alert(1)>"'&`;
const seiten: Record<string, string> = {
  hinweis: kleineSeite({ titel: "Sie sind abgemeldet", text: "Danke — bis bald. Ihre E-Mail ist gespeichert." }),
  global: kleineSeite({ titel: "Keine Erinnerungen mehr?", text: "Ihre Prüfung bleibt geöffnet.", marke: "global", inhalt: '<form method="post"><button type="submit">Erinnerungen beenden</button></form>' }),
  boese: kleineSeite({ titel: BOESE, text: BOESE, fuss: BOESE }),
  lang: kleineSeite({ titel: "Auftrag", breit: true, bild: "belege", inhalt: "<h2>Ihr Auftrag</h2>" }),
  kalender: kalenderSeiteHtml({ umfang: "eigene", aktiv: true, zuletztAbgerufenAm: new Date().toISOString(), client: "apple", links: { webcal: "webcal://x.invalid/k.ics", google: "https://calendar.google.com/x", ics: `https://x.invalid/k.ics?a="><script>` } } as any),
  kalenderAlt: kalenderUnbekanntHtml(),
};
for (const [n, h] of Object.entries(seiten)) {
  ok((h.match(/<h1[ >]/g) ?? []).length === 1, `${n}: genau eine Überschrift`);
  ok(/<html lang="de">/.test(h) && /<meta name="viewport"/.test(h) && /<title>[^<]+<\/title>/.test(h), `${n}: Sprache, Ansicht und Titel`);
  ok(/<meta name="robots" content="noindex,nofollow">/.test(h) && /<meta name="referrer" content="no-referrer">/.test(h), `${n}: nicht in Suchmaschinen, kein Verweis nach außen (der Token steht in der Adresse)`);
  const fremd = Array.from(h.matchAll(/(?:src|srcset|href)="(https?:)?\/\/([^"/]+)/g)).map((m) => m[2]).filter((x) => !/^(calendar\.google\.com)$/.test(x));
  ok(!fremd.length && !/fonts\.g|@import/.test(h), `${n}: lädt nichts von fremden Servern`, fremd);
  ok(n === "kalender" ? (h.match(/<script/g) ?? []).length === 1 : !/<script/.test(h), `${n}: ${n === "kalender" ? "nur das eine Skript „Link kopieren“" : "ohne Skript"}`);
  ok(/href="\/impressum/.test(h) && /href="\/datenschutz/.test(h), `${n}: Impressum und Datenschutz`);
  ok(!/—/.test(h.replace(/<style>.*?<\/style>/s, "")), `${n}: kein langer Strich in unseren Hinweisen`);
}
ok(!/<img src=x/.test(seiten.boese) && seiten.boese.includes("&lt;img src=x onerror=alert(1)&gt;&quot;&#39;&amp;"), "fremde Angaben werden gesichert (Titel, Text, Fuß)");
ok(/href="\/business"/.test(seiten.global) && /\/impressum\?bereich=business/.test(seiten.global) && /aria-label="FIAON Global"/.test(seiten.global), "FIAON Global: eigene Wortmarke, eigener Rahmen für Impressum und Datenschutz");
ok(feinerStrich("Danke — ja") === "Danke\u00a0– ja" && feinerStrich("per E-Mail") === "per E-\u2060Mail" && sicherText(null) === "", "kurzer Strich mit festem Leerzeichen, „E-Mail“ bleibt zusammen");
const stil = seiten.hinweis.match(/<style>(.*?)<\/style>/s)?.[1] ?? "";
ok(!/(?:font-weight|font):\s*(?:600|650|700|800|bold)/.test(stil) && !/text-transform:\s*uppercase/.test(stil) && !/backdrop-filter/.test(stil), "Stil: nichts fetter als 500, keine Versalien, kein Milchglas");
ok(/prefers-reduced-motion/.test(stil) && /focus-visible/.test(stil), "Stil: ruhige Fassung und sichtbarer Fokus");

// ── 2 Jede Seite nutzt den Rahmen ──
const ORTE = ["server/routes/fiaon-abmelden.ts", "server/routes/fiaon-angaben.ts", "server/routes/fiaon-lead-motor.ts", "server/routes/fiaon-global-angebot.ts", "server/routes/fiaon-auskunft-kauf.ts", "server/lib/fiaon-kalender-seite.ts"];
const bilder = new Set<string>(["briefkasten"]);
for (const o of ORTE) {
  const q = lies(o);
  ok(/kleineSeite\(/.test(q) && !/<!doctype html>/i.test(q), `${o}: im gemeinsamen Rahmen, kein eigenes Kästchen`);
  for (const m of q.matchAll(/\bbild(?:: | = |: o\.bild \?\? )"([a-z/-]+)"/g)) bilder.add(m[1]);
  for (const m of q.matchAll(/"bestaetigt" \? "([a-z]+)" : undefined/g)) bilder.add(m[1]);
}
ok(bilder.size >= 6, "die Seiten haben eigene Bilder", [...bilder]);
for (const b of bilder) for (const art of ["", "-h"]) ok(existsSync(join(WURZEL, "client/public", `${b.startsWith("/") ? b : `/felder/${b}`}${art}.webp`)), `Bild ${b}${art}.webp ist da`);

// ── 3 Erst der Klick ändert etwas ──
const angaben = lies(ORTE[1]), angebot = lies(ORTE[3]), motor = lies(ORTE[2]), kauf = lies(ORTE[4]);
ok(/<form method="post"><button type="submit">\$\{sicherText\(knopf\)\}/.test(angaben), "E-Mail-Adresse: Knopf als Formular (POST)");
ok(/pruef-erinnerung\/aus[\s\S]{0,700}<form method="post"><button type="submit">Erinnerungen beenden/.test(angebot), "Erinnerungen beenden: Knopf als Formular (POST)");
ok(/<form method="post" action="\$\{sicherText\(knopf\.aktion\)\}"/.test(motor), "„Ich rufe selbst an“: Knopf als Formular (POST)");

// ── 4 Rechtstexte Zeichen für Zeichen ──
ok(/<span>\$\{esc\(SOFORT_BEGINN_SATZ\)\}<\/span>/.test(kauf) && /<span>\$\{esc\(datenkopie \? AUSKUNFT_DATENKOPIE_AUFTRAG_TEXT\(art\) : AUSKUNFT_BESCHAFFUNGSAUFTRAG_TEXT\(art\)\)\}<\/span>/.test(kauf), "Zustimmungen ungeändert (ohne feinerStrich)");
const belehrung = kauf.slice(kauf.indexOf("function widerrufHtml()"), kauf.indexOf("const esc = sicherText"));
ok(belehrung.length > 200 && !/feinerStrich/.test(belehrung) && /w\.gilt/.test(belehrung) && /w\.erloeschen\.text/.test(belehrung) && /w\.formular\.zeilen/.test(belehrung), "Widerrufsbelehrung vollständig und ungeändert");
ok(/Zahlungspflichtig beauftragen/.test(kauf) && /PREIS_STEUER/.test(kauf) && /Ohne diesen Haken beginnen wir nach Ablauf der Widerrufsfrist\./.test(kauf), "Kaufseite: zahlungspflichtiger Knopf, Endpreis, Satz ohne Haken");

console.log(`\n${gut} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
