// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DER LADEBILDSCHIRM DER LEISTUNGSSEITEN IN NACHTBLAU (E-645, 25.12.2026)
//
// Die Leistungsseiten beginnen dunkel; seit E-645 tut das auch ihr Ladebildschirm (shared/fiaon-startbuehne-nacht.ts). Der Server tauscht dafür
// ein Stück im fertigen HTML. Rein — keine Datenbank, kein Netz, kein Browser. Prüft:
//   1  GLAS      jedes Farbpaar trifft im hellen Motiv genau einmal, Bewegung und Dauer sind unverändert
//   2  ADRESSEN  alle Leistungs-Adressen (DE + EN) tragen das Nacht-Motiv genau einmal und das helle nicht mehr; sonst ist ihr HTML gleich
//   3  ALLE ANDEREN  jede weitere Adresse des Registers, dazu /start, die Startseiten und die Nicht-gefunden-Seite: Zeichen für Zeichen das helle Motiv
//   4  BROWSER   App.tsx nimmt beim Seitenwechsel dasselbe Motiv; die Eröffnung der Bühne und das Cookie-Fenster warten, bis der Ladebildschirm geht
//
//   sh 10_Nacharbeit/werkzeuge/pruef-mit-sperre.sh <arbeitskopie> scripts/pruef-startbuehne-nacht.ts     (Exit 1 bei ROT)
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { buehneKopf, motivHtml, startbuehneHtml } from "../shared/fiaon-startbuehne";
import { MOTIV_BUSINESS } from "../shared/fiaon-startbuehne-motive";
import { NACHT_GLAS, nachtMotiv, startbuehneInNacht } from "../shared/fiaon-startbuehne-nacht";
import { feldPfade } from "../shared/fiaon-felder/pfade";

const W = path.resolve(import.meta.dirname, ".."); const lies = (p: string) => fs.readFileSync(path.join(W, p), "utf8");
let gut = 0; const rot: string[] = []; const ok = (b: boolean, t: string) => { if (b) gut++; else rot.push(t); };
const zahl = (t: string, was: string) => t.split(was).length - 1;

// ── 1 GLAS ───────────────────────────────────────────────────────────────────
for (const [hell, nacht] of NACHT_GLAS) { ok(zahl(MOTIV_BUSINESS.innen, hell) === 1, `Lichtwert trifft ${zahl(MOTIV_BUSINESS.innen, hell)}-mal statt einmal: ${hell.slice(0, 60)}…`); ok(zahl(nachtMotiv("de").innen, nacht) === 1, `Nachtwert fehlt im Motiv: ${nacht.slice(0, 60)}…`); }
const ohneStil = (t: string) => t.replace(/^<style>[\s\S]*?<\/style>/, "");
ok(NACHT_GLAS.reduce((h, [hell, nacht]) => h.replace(nacht, () => hell), ohneStil(nachtMotiv("de").innen)) === MOTIV_BUSINESS.innen, "Außer den Lichtwerten weicht noch etwas vom hellen Motiv ab");
ok(nachtMotiv("de").mindestensMs === MOTIV_BUSINESS.mindestensMs && nachtMotiv("en").mindestensMs === MOTIV_BUSINESS.mindestensMs, "Die Standzeit weicht vom hellen Motiv ab");
ok(nachtMotiv("de").klasse === "lw-a lw-n" && nachtMotiv("de").aria !== nachtMotiv("en").aria && /loading/.test(nachtMotiv("en").aria), "Klasse oder Hinweis für Vorleseprogramme stimmt nicht");
const stil = /^<style>([\s\S]*?)<\/style>/.exec(nachtMotiv("de").innen)?.[1] ?? "";
// Der Stil reist im Motiv mit und gilt danach im ganzen Dokument: Jede Regel muss mit .lw-n beginnen, jede Bewegung lw-n-… heißen.
const regeln = stil.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, "").replace(/@media[^{]*\{/g, "");
const selektoren = [...regeln.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((m) => m[1].split(",")).map((x) => x.trim()).filter(Boolean); const fremd = selektoren.filter((x) => !/^\.lw-n[ .]/.test(x));
ok(selektoren.length >= 9 && !fremd.length, `Stilregel greift über das Nacht-Motiv hinaus: ${fremd.join(" · ") || `nur ${selektoren.length} Regeln gelesen`}`); ok(!/[<`]/.test(stil), "Im Stil steht ein Zeichen, das das HTML zerreißt");
ok([...stil.matchAll(/@keyframes ([\w-]+)/g)].every((m) => m[1].startsWith("lw-n-")), "Eine Bewegung überschreibt eine des hellen Motivs");

// ── 2 + 3 ADRESSEN ───────────────────────────────────────────────────────────
// Die Vorlage wie im echten Bau: vite.config.ts setzt Stil und Bühne an die zwei Platzhalter von client/index.html.
const roh = lies("client/index.html"); ok(roh.includes("<!--FIAON-BUEHNE-STIL-->") && roh.includes("<!--FIAON-STARTBUEHNE-->"), "client/index.html: Platzhalter der Startbühne fehlt");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "buehne-")); fs.mkdirSync(path.join(tmp, "dist/public"), { recursive: true });
fs.writeFileSync(path.join(tmp, "dist/public/index.html"), roh.replace("<!--FIAON-BUEHNE-STIL-->", () => buehneKopf()).replace("<!--FIAON-STARTBUEHNE-->", () => startbuehneHtml()));
const zurueck = process.cwd(); process.chdir(tmp);
const S = await import("../server/lib/fiaon-seiten-seo"); const { SEO_SEITEN } = await import("../shared/fiaon-seo-seiten");
const hell = motivHtml(MOTIV_BUSINESS, "business"); const nachtDe = motivHtml(nachtMotiv("de"), "business"), nachtEn = motivHtml(nachtMotiv("en"), "business");
const felder = [...feldPfade("de"), ...feldPfade("en")]; ok(felder.length >= 64, `nur ${felder.length} Leistungs-Adressen gefunden (mindestens 64)`);
for (const p of felder) { const h = S.seitenHtml(p) ?? ""; const nacht = p.startsWith("/en/") ? nachtEn : nachtDe;
  ok(zahl(h, nacht) === 1, `${p}: Nacht-Motiv ${zahl(h, nacht)}-mal statt einmal`); ok(zahl(h, hell) === 0 && zahl(h, "fi-motiv-business\"") === 1, `${p}: das helle Motiv steht noch da`);
  ok(zahl(h, "fi-motiv-privat\"") === 1 && zahl(h, "fi-motiv-office\"") === 1 && zahl(h, "<div id=\"fi-start\">") === 1, `${p}: die Hülle der Startbühne ist beschädigt`); }
const ist = new Set(felder); const andere = Array.from(new Set(["/", "/en", "/start", "/business", "/en/business", "/privat", "/privatkunden", ...Object.keys(SEO_SEITEN), ...Object.values(SEO_SEITEN).map((s) => s.pfad)])).filter((p) => !ist.has(p));
let gelesen = 0; for (const p of andere) { const h = S.seitenHtml(p); if (!h) continue; gelesen++; ok(zahl(h, hell) === 1 && !h.includes("lw-n"), `${p}: der Ladebildschirm ist nicht mehr der helle`); }
ok(gelesen > 300, `nur ${gelesen} andere Adressen gelesen`); ok(!!S.seitenHtml("/start"), "/start liefert kein HTML");
const weg = S.nichtGefundenHtml("/business/gibt-es-nicht") ?? ""; ok(zahl(weg, hell) === 1 && !weg.includes("lw-n"), "Nicht-gefunden-Seite: der Ladebildschirm ist nicht mehr der helle");
ok(startbuehneInNacht("<p>ohne Bühne</p>", "de") === "<p>ohne Bühne</p>", "Ohne helles Motiv verändert der Tausch den Text"); process.chdir(zurueck); fs.rmSync(tmp, { recursive: true, force: true });

// ── 4 BROWSER ────────────────────────────────────────────────────────────────
const app = lies("client/src/App.tsx"); const laedt = app.slice(app.indexOf("function SeiteLaedt("), app.indexOf("let startbuehneWeg"));
ok(/const feld = feldAusPfad\(pfad\);\s*const m = feld \? nachtMotiv\(feld\.sprache\) : buehnenMotiv\(/.test(laedt), "App.tsx (SeiteLaedt): beim Seitenwechsel zu einer Leistungsseite fehlt das Nacht-Motiv");
const felderCss = lies("client/src/styles/felder.css"), einw = lies("client/src/styles/felder-einwilligung.css");
ok(/\.ld-an \.fl-held :not\(img,video\)\{animation-play-state:paused!important\}/.test(felderCss), "felder.css: Die Eröffnung der Bühne wartet nicht auf den Ladebildschirm");
ok(/@keyframes held-an\{from\{scale:[\d.]+;opacity:\.0*1\}\}/.test(felderCss), "felder.css: Das Bild der Bühne beginnt ganz unsichtbar (Google zählt den Aufbau dann erst ab dem Ausgang)");
ok(/@keyframes sanft\{from\{[^}]*opacity:\.0*1[^}]*\}/.test(felderCss) && /\.fl-lead\{[^}]*animation:sanft /.test(felderCss), "felder.css: Der Vorspann beginnt ganz unsichtbar (Google zählt den größten Inhalt dann erst ab dem Ausgang)");
ok(/html\.ld-an\.fg-dokument:has\(\.fl\) \.ew-karte\{animation-play-state:paused\}/.test(einw), "felder-einwilligung.css: Das Cookie-Fenster wartet nicht auf den Ladebildschirm");
ok(/@keyframes ew-dock\{from\{opacity:0;visibility:hidden;/.test(einw), "felder-einwilligung.css: Das Cookie-Fenster ist vor seinem Auftritt nicht ganz unsichtbar (sein Kleiderwechsel hinter dem Ladebildschirm zählt dann als Sprung, CLS 0,27)");
// Ersatzschriften: gleiche Breite und Höhe wie Newsreader und Inter, sonst springt die Bühne beim Schriftwechsel um eine Zeile (CLS 0,117).
const gesicht = [...felderCss.matchAll(/@font-face\{font-family:"(FL [^"]+)"([^}]*)\}/g)]; ok(gesicht.length === 5 && gesicht.every((m) => /size-adjust:[\d.]+%;ascent-override:[\d.]+%;descent-override:[\d.]+%/.test(m[2]) && /unicode-range:/.test(m[2])), `felder.css: Ersatzschriften unvollständig (${gesicht.length} von 5)`);
ok(/--titel:Newsreader,"FL Titel Ersatz","FL Titel Ersatz Android"/.test(felderCss) && /--lauf:Inter,"FL Lauf Ersatz","FL Lauf Ersatz Android",system-ui/.test(felderCss) && /@media\(max-width:900px\)\{\.fl\{--titel:Newsreader,"FL Titel Ersatz klein"/.test(felderCss), "felder.css: Die Ersatzschriften stehen nicht in den Schriftlisten");

console.log(rot.length ? `ROT (${rot.length})\n${rot.slice(0, 40).map((x) => "  ✗ " + x).join("\n")}` : "GRÜN"); console.log(`${gut} geprüft, ${rot.length} rot · ${felder.length} Leistungs-Adressen, ${gelesen} andere`); process.exit(rot.length ? 1 : 0);
