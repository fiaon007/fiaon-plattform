// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND: SAGT DIE STARTSEITE DASSELBE WIE IHRE QUELLEN? (E-698 Teil 4, 01.01.2027)
//
//   npx tsx scripts/pruef-startseite-saetze.ts
//
// Die feine Startseite setzt viele Sätze der gemeinsamen Quellen ruhiger (i18n/startseite-haus.ts). Das ist nur in Ordnung, solange
//   1  jeder Schlüssel noch in einer Quelle steht (sonst wäre die Regel tot, und niemand merkte es),
//   2  Deutsch und Englisch dieselben Stellen ändern (Ausnahmen stehen unten, jede mit ihrem Grund),
//   3  kein Betrag, keine Frist und keine andere Zahl dazukommt oder verloren geht, ohne dass es hier steht,
//   4  Rechtssätze und Bedingungen wortgleich bleiben,
//   5  die Wortverbote auch für die neuen Sätze gelten und kein langer Strich stehen bleibt.
// ═══════════════════════════════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { haussatz, roh } from "../client/src/components/site/global/haussatz";
import { HAUS_SAETZE } from "../client/src/i18n/startseite-haus";
import { feinstrich } from "../client/src/lib/feinstrich";
import { GLOBAL_WOERTER, GLOBAL_GESPRAECH_WOERTER, GLOBAL_FUSS_WOERTER, GLOBAL_BUEHNE_WOERTER, GLOBAL_START_WOERTER } from "../client/src/i18n/global";
import { SOZIAL_WOERTER } from "../client/src/i18n/sozial";
import { VERKAUF_TEXTE } from "../shared/fiaon-global-verkauf";
import { BELEGE, FESTE_SAETZE, GELD_ZURUECK, SCHRITTE_KOPF, WEITERE_SAETZE, sechsSchritte } from "../shared/fiaon-global-saetze";
import { GLOBAL_GELD_ZURUECK, GLOBAL_JAHRESBETREUUNG, GLOBAL_PFLICHTHINWEIS, GLOBAL_ROLLEN } from "../shared/fiaon-global";
import { WORTE } from "../shared/fiaon-felder/worte";
import { verzeichnisIn } from "../shared/fiaon-felder/register-en";
import { GLOBAL_SCHAERFER } from "../shared/fiaon-global-wortregeln";
import { wandPruefen } from "../shared/fiaon-wortverbote";

type Sprache = "de" | "en";
const SPRACHEN: readonly Sprache[] = ["de", "en"];
let geprueft = 0, fehler = 0;
const pruefe = (ok: boolean, was: string) => { geprueft++; if (!ok) { fehler++; console.log(`FEHLER  ${was}`); } };

/** Jeder Text eines Datenstücks mit seinem Ort. Bausteine, die Beträge einsetzen, laufen mit Mustern. */
function sammle(wert: unknown, ort: string, aus: Map<string, string>): Map<string, string> {
  if (typeof wert === "string") aus.set(ort, wert);
  else if (typeof wert === "function") { try { sammle((wert as (...a: unknown[]) => unknown)("Muster", "Muster"), `${ort}()`, aus); } catch { /* braucht echte Angaben */ } }
  else if (Array.isArray(wert)) wert.forEach((x, i) => sammle(x, `${ort}[${i}]`, aus));
  else if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) sammle(v, `${ort}.${k}`, aus);
  return aus;
}
/** Die zwei Sätze der Presse stehen im Baustein selbst. */
const presse = (s: Sprache): string[] => {
  const t = readFileSync("client/src/components/site/global/GlobalPresse.tsx", "utf8");
  return Array.from(t.matchAll(/satz: "([^"]+)"/g), (m) => m[1]).slice(s === "de" ? 0 : 1, s === "de" ? 1 : 2);
};
/** Alles, was die Startseite durch die Satzregel schickt (pages/site/business.tsx und die Bausteine mit useHaussatz). */
const quellen = (s: Sprache): Map<string, string> => {
  const aus = new Map<string, string>();
  sammle(GLOBAL_WOERTER[s], "seite", aus); sammle(GLOBAL_GESPRAECH_WOERTER[s], "gespraech", aus); sammle(GLOBAL_BUEHNE_WOERTER[s], "buehne", aus);
  sammle(GLOBAL_START_WOERTER[s], "start", aus); sammle(GLOBAL_FUSS_WOERTER[s], "fuss", aus); sammle(SOZIAL_WOERTER[s], "sozial", aus);
  sammle(VERKAUF_TEXTE[s], "verkauf", aus); sammle(SCHRITTE_KOPF[s], "schrittkopf", aus); sammle(sechsSchritte(s, "DE"), "schritte", aus);
  sammle(GLOBAL_JAHRESBETREUUNG[s], "jahr", aus); sammle(WORTE[s].banner, "tafel", aus); sammle(verzeichnisIn(s), "verzeichnis", aus); sammle(presse(s), "presse", aus);
  return aus;
};
const Q = { de: quellen("de"), en: quellen("en") };
const ROH = { de: Array.from(Q.de.values(), roh), en: Array.from(Q.en.values(), roh) };

// ── 1  Jeder Schlüssel lebt, keiner steht doppelt, der längere Teil vor dem kürzeren ───────────────────────────────────────────────
for (const s of SPRACHEN) {
  const { ganz, teil } = HAUS_SAETZE[s];
  for (const [q] of ganz) pruefe(ROH[s].includes(roh(q)), `${s} · ganz: Diesen Satz gibt es in keiner Quelle mehr: „${q}“`);
  for (const [q] of teil) pruefe(ROH[s].some((t) => t.includes(roh(q))), `${s} · teil: Diesen Satzteil gibt es in keiner Quelle mehr: „${q}“`);
  for (const [name, liste] of [["ganz", ganz], ["teil", teil]] as const) pruefe(new Set(liste.map(([q]) => roh(q))).size === liste.length, `${s} · ${name}: Ein Schlüssel steht doppelt`);
  teil.forEach(([a], i) => teil.slice(i + 1).forEach(([b]) => pruefe(!roh(b).includes(roh(a)), `${s} · teil: „${a}“ steht vor dem längeren „${b}“ und verdeckt ihn`)));
}

// ── 2  Beide Sprachen ändern dieselben Stellen ─────────────────────────────────────────────────────────────────────────────────────
/** Nur die Wörter und Zahlen eines Satzes: Ein Komma statt eines langen Strichs ist keine Änderung der Aussage. */
const worte = (t: string): string => roh(t).replace(/[—–,:;.()]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
const anders = (t: string): boolean => worte(haussatz(t)) !== worte(feinstrich(t));
const NUR_EINE_SPRACHE: Record<string, string> = {
  "start.miami.kapitalWert": "Deutsch schreibt „US-Dollar“ statt „US-$“; Englisch schreibt überall US$",
  "verkauf.konfig.blatt.kurs()": "Deutsch schreibt „US-Dollar“ statt „US-$“; Englisch schreibt überall US$",
  "schritte.schritte[4].entscheidet": "die Zeile „Ihre Wahl“ zeigt die feine Startseite nicht",
  "start.ehrlichText": "Englisch: „covers the steps after — from EIN“ braucht ohne den Strich ein Zeitwort („the steps that follow“)",
  "jahr.titel": "Englisch hieß hier „Annual care plan“, überall sonst auf der Seite „annual administration“",
};
for (const [a, b] of [["de", "en"], ["en", "de"]] as const) for (const [ort, text] of Q[a]) {
  if (!anders(text)) continue;
  const gegen = Q[b].get(ort);
  pruefe(ort in NUR_EINE_SPRACHE || (gegen !== undefined && anders(gegen)), `${a} ändert „${ort}“, ${b} nicht: „${haussatz(text).slice(0, 90)}“`);
}

// ── 3  Keine Zahl kommt dazu ───────────────────────────────────────────────────────────────────────────────────────────────────────
const ZAHLWORT = { de: /\b(?:ein(?:en|em|er|es|e)? (?:Mandat|Vertrag|Haus)|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|vierzehn|achtzehn\w*|dreißig|dreiundzwanzig)\b/gi, en: /\b(?:two|three|four|five|six|seven|eight|nine|ten|fourteen|eighteen\w*|thirty|twenty-three)\b/gi };
const zahlen = (t: string, s: Sprache): string[] => [...(roh(t).match(/\d[\d.,]*/g) ?? []).map((z) => z.replace(/[.,]+$/, "")), ...(t.match(ZAHLWORT[s]) ?? []).map((z) => z.toLowerCase())];
/** „acht Bereiche“ steht im Vorspann des Mandats; die Quelle sagt es in der Überschrift darüber. Gezählt wird unten nach. */
const ZAHL_ERLAUBT = { de: ["acht"], en: ["eight"] };
for (const s of SPRACHEN) for (const [alt, neu] of [...HAUS_SAETZE[s].ganz, ...HAUS_SAETZE[s].teil]) {
  const da = zahlen(alt, s);
  for (const z of zahlen(neu, s)) pruefe(da.includes(z) || ZAHL_ERLAUBT[s].includes(z), `${s}: „${z}“ steht nicht in der Quelle dieses Satzes: „${neu}“`);
}
for (const s of SPRACHEN) {
  pruefe(VERKAUF_TEXTE[s].produkt.bereiche.length === 8, `${s}: Das Mandat hat nicht mehr acht Bereiche`);
  pruefe(sechsSchritte(s, "DE").schritte.length === 6, `${s}: Es sind nicht mehr sechs Schritte`);
}

// ── 4  Rechtssätze und Bedingungen bleiben wortgleich ──────────────────────────────────────────────────────────────────────────────
const ERLAUBT: Record<string, string> = {
  "weiter.POSITIONIERUNG": "der Nachsatz „in einem Mandat, mit klar benannten Zuständigkeiten“ fällt weg, die Überschrift sagt es",
  "beleg.eigentum": "„gehört allein Ihnen“ steht im ersten Bild und über dem Mandat; hier bleibt „FIAON erwirbt keine Anteile“",
};
for (const s of SPRACHEN) {
  const fest = new Map<string, string>();
  for (const [nr, x] of Object.entries(FESTE_SAETZE)) sammle((x as unknown as Record<string, unknown>)[s], `fest.${nr}`, fest);
  for (const [nr, x] of Object.entries(WEITERE_SAETZE)) sammle((x as unknown as Record<string, unknown>)[s], `weiter.${nr}`, fest);
  for (const [nr, x] of Object.entries(BELEGE)) sammle((x as unknown as Record<string, unknown>)[s], `beleg.${nr}`, fest);
  sammle(GELD_ZURUECK[s], "erstattung", fest); sammle(GLOBAL_GELD_ZURUECK[s], "erstattungVertrag", fest); sammle(GLOBAL_PFLICHTHINWEIS[s], "pflicht", fest); sammle(GLOBAL_ROLLEN[s], "rollen", fest);
  for (const [ort, t] of fest) pruefe(!anders(t) || ort in ERLAUBT, `${s}: Ein Rechtssatz lautet auf der Startseite anders (${ort}): „${haussatz(t)}“`);
  // Der Verweis auf die Erstattung nennt dieselbe Ziffer wie der Wortlaut.
  const ziffer = s === "de" ? /Ziffer (\d+) Ihres Vertrags/ : /clause (\d+) of your agreement/;
  const nr = ziffer.exec(roh(HAUS_SAETZE[s].worte.garantieVerweis))?.[1];
  const quelle = ROH[s].map((t) => ziffer.exec(t)?.[1]).filter(Boolean);
  pruefe(!!nr && quelle.includes(nr), `${s}: Die Ziffer im Verweis auf die Erstattung (${nr}) steht in keiner Quelle`);
  pruefe(sechsSchritte(s, "DE").schritte.filter((x) => Object.values(x).some((w) => typeof w === "string" && roh(w) === roh(HAUS_SAETZE[s].worte.ihrTeil.quelle))).length === 2, `${s}: „Ihr Teil“ bei Konten und Karten lautet in der Quelle anders`);
}

// ── 5  Wortverbote, Striche, Satzzeichen ───────────────────────────────────────────────────────────────────────────────────────────
const VERBOTEN: Record<Sprache, RegExp> = {
  de: /\b(?:bis zu|kostenlos\w*|günstig\w*|Preis\w*|Paket\w*|sofort|blitzschnell|garantiert\w*|unverbindlich|ehrlich|transparent|maßgeschneidert|nahtlos|ganzheitlich|Anlaufstelle(?!n))\b/i,
  en: /\b(?:up to|mandate|order|dealer|obtain\w*|subscription|tier|advice|price\w*|free|book|buy|journey|seamless\w*|tailored|holistic|guarantee\w*)\b/i,
};
const neueTexte = (s: Sprache): [string, string][] => [...HAUS_SAETZE[s].ganz.map(([q, n]): [string, string] => [`ganz „${q.slice(0, 40)}“`, n]), ...HAUS_SAETZE[s].teil.map(([q, n]): [string, string] => [`teil „${q.slice(0, 40)}“`, n]), ...sammle(HAUS_SAETZE[s].worte, "worte", new Map()).entries()];
for (const s of SPRACHEN) for (const [ort, t] of neueTexte(s)) {
  if (ort === "worte.ihrTeil.quelle") continue;
  const frei = t.replace(/Geld-zurück-Garantie/g, "");
  pruefe(!VERBOTEN[s].test(frei), `${s} · ${ort}: verbotenes Wort „${VERBOTEN[s].exec(frei)?.[0]}“`);
  pruefe(!t.includes("—") && !/ {2}|\s[,.;]|\.\.|,,/.test(t), `${s} · ${ort}: langer Strich, doppeltes Leerzeichen oder falsches Satzzeichen: „${t}“`);
  if (s === "de") {
    for (const f of wandPruefen(frei, ["aufgabe_an_betreuer"])) pruefe(false, `${s} · ${ort}: Wortwand „${f.treffer}“ (${f.hinweis})`);
    for (const r of GLOBAL_SCHAERFER) pruefe(!r.muster.test(frei), `${s} · ${ort}: ${r.grund}`);
  }
}
// Was die Seite am Ende zeigt: nirgends ein langer Strich, nirgends ein Rest eines ersetzten Satzes.
for (const s of SPRACHEN) for (const [ort, t] of Q[s]) {
  const h = haussatz(t);
  pruefe(!h.includes("—"), `${s} · ${ort}: langer Strich auf der Startseite: „${h.slice(0, 90)}“`);
  if (anders(t)) pruefe(!/ {2}|\s[,.;]|\.\.|,,|, ,/.test(h.replace(/\u00a0/g, " ")), `${s} · ${ort}: Satzzeichen nach dem Setzen: „${h.slice(0, 120)}“`);
}

console.log(`Startseite, Sätze: ${geprueft} Punkte an ${Q.de.size + Q.en.size} Texten geprüft, ${fehler} Fehler.`);
if (fehler) process.exitCode = 1;
