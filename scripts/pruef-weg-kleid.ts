// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: DAS FEINE KLEID DES PRÜFUNGS- UND ANGEBOTSWEGS (E-699, 02.01.2027)
//
//   npx tsx scripts/pruef-weg-kleid.ts
//
//   1  der Schalter steht so, wie Justin es entschieden hat, und die Stile kommen nur mit dem feinen Kleid
//   2  jede Regel in client/src/styles/weg/ gilt nur unter #weg: Ohne das Kleid ändert sich auf keiner Seite etwas
//   3  das Maß der Website: acht Schriftgrößen, dünne Schrift, keine Verlaufsschrift, keine gesperrten Großbuchstaben, nichts läuft endlos
//   4  was Browser nicht vertragen: keine benannte Linie im Seitenwechsel (Chrome stürzt ab), kein :has(), Felder ab 16 px (iPhone zoomt sonst)
//   5  der Prüflauf wartet auf den Seitenwechsel: Sonst überholt ihn eine schnelle Antwort, und die Prüfung bleibt bei 30 Prozent stehen
// ═══════════════════════════════════════════════════════════════════════════
import { readdirSync, readFileSync } from "node:fs";
import { hausSchrift, istOeffentlich } from "../shared/fiaon-oeffentlich";

let geprueft = 0, fehler = 0;
const ok = (gut: boolean, was: string) => { geprueft++; if (!gut) { fehler++; console.log(`FEHLER  ${was}`); } };
const lies = (d: string) => readFileSync(d, "utf8");

// 1 ── Schalter ───────────────────────────────────────────────────────────────
const FUER_ALLE = false; // Erst mit Justins Ja auf true, zusammen mit client/src/lib/weg-schalter.ts und hausSchrift (shared/fiaon-oeffentlich.ts).
const schalter = lies("client/src/lib/weg-schalter.ts"), kleid = lies("client/src/lib/weg-kleid.ts");
ok(schalter.includes(`export const FEINER_WEG_FUER_ALLE: boolean = ${FUER_ALLE};`), `der Schalter steht nicht auf ${FUER_ALLE}`);
ok(!/import[ (]/.test(schalter.replace(/^\s*\/\/.*$/gm, "")), "weg-schalter.ts steckt im Haupt-Skript und darf nichts nachziehen");
ok(hausSchrift("/business/angebot/x") === FUER_ALLE, "Kleid und Hausschrift gehören zusammen (shared/fiaon-oeffentlich.ts)");
ok(istOeffentlich("/business/angebot/x") && istOeffentlich("/business/pruefung/x"), "der Hintergrundfilm lädt auf dem Weg wieder mit, obwohl ihn niemand sieht");
ok(/WEG_FEIN \|\| !istWeg\(pfad\)/.test(lies("client/src/lib/zusatz-schriften.ts")), "das feine Kleid holt wieder Schriften bei Google");
ok(/WEG_FEIN \? import\("@\/styles\/weg\/weg\.css"\)/.test(kleid), "die Stile werden nicht erst mit dem feinen Kleid geladen");
const SEITEN = ["business-angebot", "business-pruefung", "business-pruefung-phasen", "business-bereit", "business-vorfuehrung", "business-bestehende-llc"];
for (const s of SEITEN) ok(!/styles\/weg\//.test(lies(`client/src/pages/${s}.tsx`)), `${s}.tsx lädt das feine Kleid fest mit`);
for (const s of SEITEN.filter((x) => x !== "business-pruefung-phasen")) ok(/useWegKleid\(\)/.test(lies(`client/src/pages/${s}.tsx`)), `${s}.tsx zieht das Kleid nicht an`);

// 2 bis 4 ── die Stile ────────────────────────────────────────────────────────
const ordner = "client/src/styles/weg";
const dateien = readdirSync(ordner).filter((d) => d.endsWith(".css"));
ok(dateien.includes("weg.css"), "weg.css fehlt");
const eingang = lies(`${ordner}/weg.css`);
for (const d of dateien.filter((x) => x !== "weg.css")) ok(eingang.includes(`@import "./${d}";`), `${d} wird von weg.css nicht geladen`);
const GROESSEN = new Set([72, 60, 48, 40, 37, 28, 26, 22, 20, 18, 17, 16, 15, 13]);

/** Zerlegt eine Datei in Regeln: [Wähler, Inhalt]. Bedingungen (@media) werden aufgeklappt, @keyframes und @property bleiben draußen. */
function regeln(css: string): [string, string][] {
  const aus: [string, string][] = []; const t = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import[^;]+;/g, "");
  let i = 0;
  while (i < t.length) {
    const auf = t.indexOf("{", i); if (auf < 0) break;
    const kopf = t.slice(i, auf).trim(); let tiefe = 1, j = auf + 1;
    while (j < t.length && tiefe) { if (t[j] === "{") tiefe++; else if (t[j] === "}") tiefe--; j++; }
    const innen = t.slice(auf + 1, j - 1);
    if (/^@(media|supports)/.test(kopf)) aus.push(...regeln(innen)); else if (!kopf.startsWith("@")) aus.push([kopf, innen]);
    i = j;
  }
  return aus;
}
/** Trennt an Kommas, aber nicht innerhalb von Klammern. */
const teile = (w: string): string[] => { const a: string[] = []; let k = 0, s = ""; for (const z of w) { if (z === "(") k++; if (z === ")") k--; if (z === "," && !k) { a.push(s.trim()); s = ""; } else s += z; } a.push(s.trim()); return a.filter(Boolean); };

let zahl = 0;
for (const d of dateien) {
  const css = lies(`${ordner}/${d}`), ohne = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [w, inhalt] of regeln(css)) {
    zahl++;
    for (const x of teile(w)) ok(x.startsWith("#weg#weg"), `${d}: „${x.slice(0, 70)}“ gilt auch ohne das feine Kleid`);
    for (const m of inhalt.matchAll(/(?:^|[;\s{])(?:font-size|font|--h-(?:zahl|\d)|--f-[a-z0-9]+)\s*:\s*([^;]+)/g)) for (const px of m[1].replace(/\/\s*[\d.]+(?:px)?/g, "").matchAll(/(\d+(?:\.\d+)?)px/g)) ok(GROESSEN.has(Number(px[1])), `${d}: Schriftgröße ${px[1]} px steht nicht im Maß („${w.slice(0, 50)}“)`);
    for (const m of inhalt.matchAll(/font-weight\s*:\s*(\d+)/g)) ok(Number(m[1]) <= 500, `${d}: Schriftstärke ${m[1]} („${w.slice(0, 50)}“)`);
    for (const m of inhalt.matchAll(/letter-spacing\s*:\s*(-?[\d.]+)em/g)) ok(Number(m[1]) <= 0.02 || /ph-code|code input/.test(w), `${d}: gesperrte Schrift ${m[1]}em („${w.slice(0, 50)}“)`);
    for (const m of inhalt.matchAll(/animation(?:-iteration-count)?\s*:[^;]*infinite/g)) ok(/weg-wartet/.test(m[0]), `${d}: läuft endlos („${w.slice(0, 50)}“)`);
  }
  ok(!/text-transform\s*:\s*uppercase/.test(ohne), `${d}: Großbuchstaben als Schmuck`);
  ok(!/background-clip\s*:\s*text/.test(ohne), `${d}: Schrift mit Verlauf`);
  ok(!/view-transition-name\s*:\s*ph-bogen/.test(ohne), `${d}: die Linie hat wieder einen Übergangs-Namen, daran stürzt Chrome ab`);
  ok(!/:has\(/.test(ohne), `${d}: :has() kennen ältere iPhones nicht`);
  ok(!/!important/.test(ohne) || /prefers-reduced-motion/.test(css), `${d}: !important außerhalb der ruhigen Bewegung`);
}
ok(zahl > 200, `nur ${zahl} Regeln gefunden, der Zerleger liest nicht richtig`);

// 5 ── Prüflauf ───────────────────────────────────────────────────────────────
const phasen = lies("client/src/pages/business-pruefung-phasen.tsx");
const laeufe = [...phasen.matchAll(/(.{0,24})seitenWechsel\("vor", \(\) => setLauf\(\{ art: "(\w+)"/g)];
ok(laeufe.length === 3, `${laeufe.length} statt 3 Prüfläufe gefunden`);
for (const l of laeufe) ok(/const gewechselt = $/.test(l[1]), `Prüflauf „${l[2]}“ wartet nicht auf den Seitenwechsel`);
ok((phasen.match(/await gewechselt;/g) ?? []).length >= 4, "nach einer Server-Antwort fehlt „await gewechselt“");
ok(/Promise<void>/.test(lies("client/src/lib/seiten-wechsel.ts")), "seitenWechsel() sagt nicht mehr Bescheid, wann gewechselt ist");

console.log(`${geprueft - fehler} von ${geprueft} Prüfungen gut, ${zahl} Regeln in ${dateien.length} Dateien`);
if (fehler) process.exit(1);
