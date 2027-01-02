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
import { haussatz, roh, strichsatz } from "../client/src/components/site/global/haussatz";
import { readFileSync } from "node:fs";
import { HAUS_SAETZE } from "../client/src/i18n/startseite-haus";
import { feinstrich } from "../client/src/lib/feinstrich";
import { GLOBAL_WOERTER, GLOBAL_GESPRAECH_WOERTER, GLOBAL_FUSS_WOERTER, GLOBAL_BUEHNE_WOERTER, GLOBAL_START_WOERTER } from "../client/src/i18n/global";
import { PRESSE_BUEHNE } from "../client/src/i18n/presse-buehne";
import { SOZIAL_WOERTER } from "../client/src/i18n/sozial";
import { VERKAUF_TEXTE } from "../shared/fiaon-global-verkauf";
import { BELEGE, FESTE_SAETZE, GELD_ZURUECK, SCHRITTE_KOPF, WEITERE_SAETZE, sechsSchritte, vertrauensBand } from "../shared/fiaon-global-saetze";
import { GLOBAL_GELD_ZURUECK, GLOBAL_JAHRESBETREUUNG, GLOBAL_PFLICHTHINWEIS, GLOBAL_ROLLEN } from "../shared/fiaon-global";
import { BUNDESSTAATEN } from "../shared/fiaon-global-bundesstaaten";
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
/** Alles, was die Startseite durch die Satzregel schickt (pages/site/business.tsx und die Bausteine mit useHaussatz). */
const quellen = (s: Sprache): Map<string, string> => {
  const aus = new Map<string, string>();
  sammle(GLOBAL_WOERTER[s], "seite", aus); sammle(GLOBAL_GESPRAECH_WOERTER[s], "gespraech", aus); sammle(GLOBAL_BUEHNE_WOERTER[s], "buehne", aus);
  sammle(GLOBAL_START_WOERTER[s], "start", aus); sammle(GLOBAL_FUSS_WOERTER[s], "fuss", aus); sammle(SOZIAL_WOERTER[s], "sozial", aus);
  sammle(VERKAUF_TEXTE[s], "verkauf", aus); sammle(SCHRITTE_KOPF[s], "schrittkopf", aus); sammle(sechsSchritte(s, "DE"), "schritte", aus);
  sammle(GLOBAL_JAHRESBETREUUNG[s], "jahr", aus); sammle(WORTE[s].banner, "tafel", aus); sammle(verzeichnisIn(s), "verzeichnis", aus); sammle(PRESSE_BUEHNE[s], "presse", aus); sammle(vertrauensBand(s), "band", aus);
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
  // Nur Deutsch (Teil 5): Das Englische sagt es schon so.
  "seite.fragen[5].f": "„Do credit cards cost extra?“ ist schon ein gesprochener Satz", "seite.fragen[5].a": "Englisch: „which you bear“, ohne Strichpunkt",
  "verkauf.ablauf.schritte[3].text": "Englisch: „which you bear“, ohne Strichpunkt", "schritte.schritte[3].bedingung": "Englisch: „which you bear“, ohne Strichpunkt",
  "verkauf.produkt.preisSatz": "„aktive Betreuung“ stand im Deutschen zweimal im selben Kasten", "verkauf.konfig.blatt.heuteText": "„aktive Betreuung“ stand im Deutschen zweimal im selben Kasten",
  "schrittkopf.teile.ihrTeil": "„Ihre Aufgabe“ ist gebräuchlicher als „Ihr Teil“; „Your part“ ist gutes Englisch",
  // Nur Englisch (Teil 5): Die Übersetzung folgte dem deutschen Satzbau; der Inhalt ist derselbe.
  "gespraech.zuerstText": "„will then get in touch“ statt der deutschen Gegenwartsform", "start.jbLead": "„look after“ statt „keep your company running“",
  "jahr.lead": "„look after“ statt „keep your company running“", "jahr.bedingungen": "„year of care“ klang nach Pflege",
  "verkauf.blick.punkte[1].frage": "die englische Frage brach nach „and when?“ ab", "verkauf.blick.punkte[1].antwort": "„Alle Beträge sind Endpreise“ fehlte im Englischen",
  "verkauf.blick.punkte[2].frage": "„What do I do myself?“ war wörtlich übersetzt", "verkauf.ablauf.schritte[2].text": "„You alone operate your account“ sagt, was das Deutsche sagt",
  "schritte.schritte[2].satz": "„prepare the opening of your accounts“ war wörtlich übersetzt", "schritte.schritte[2].bedingung": "„You alone operate your account“ sagt, was das Deutsche sagt",
  "seite.fragen[1].a": "„nothing is added“ steht für „Endpreise“",
  "band[2].text": "Der Vertrag ist deutsch; das muss nur die englische Seite sagen",
  "start.miami.ticket.fuer": "„Process / in your initial call“ ergab keinen Sinn", "kopf.auge": "„Process“ steht nur auf der Bordkarte; diese Zeile zeigt die feine Startseite nicht", "schrittkopf.auge": "zeigt die feine Startseite nicht", "verkauf.ablauf.auge": "zeigt die feine Startseite nicht",
  "verzeichnis.felder[3].kurz": "„Other countries“ statt „Further countries“", "verzeichnis.alle[3].kurz": "„Other countries“ statt „Further countries“",
  "verzeichnis.felder[17].verb": "„take on your finance lead“ heißt: jemanden einstellen", "verzeichnis.alle[17].verb": "„take on your finance lead“ heißt: jemanden einstellen",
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

// Die Jahreslinie nennt dieselben Tage wie das Verzeichnis der Bundesstaaten; der Strich steht im selben Monat (components/site/global/Jahreslinie.tsx).
const linie = readFileSync(new URL("../client/src/components/site/global/Jahreslinie.tsx", import.meta.url), "utf8");
for (const s of SPRACHEN) {
  const j = HAUS_SAETZE[s].worte.jahr;
  pruefe(BUNDESSTAATEN.delaware.jahr.frist[s] === j.staaten.delaware[0] && BUNDESSTAATEN.florida.jahr.frist[s].endsWith(j.staaten.florida[0]), `${s}: Die Jahreslinie nennt andere Tage als shared/fiaon-global-bundesstaaten.ts`);
  pruefe(ROH[s].some((t) => t.includes("Form 5472")) && j.bund[0] === (s === "de" ? "15. April" : "15 April"), `${s}: Die US-Meldung steht nicht am 15. April`);
}
pruefe(/bund: 3 \+ 14 \/ 30, delaware: 5, florida: 4, wyoming: null/.test(linie), "Die Striche der Jahreslinie stehen nicht bei 15. April, 1. Juni und 1. Mai");
// ── /business/start trägt das feine Kleid für jeden Besucher, sagt aber Wort für Wort dasselbe wie die Quelle ──────────────────
const worteNur = (t: string): string => t.replace(/[\s\u00a0\u2060—–,.:;()]/g, "");
for (const s of SPRACHEN) for (const [ort, t] of sammle(VERKAUF_TEXTE[s], "verkauf", new Map())) {
  const h = strichsatz(t);
  pruefe(worteNur(h) === worteNur(t) && !h.includes("—"), `${s} · ${ort}: Auf /business/start steht ein anderer Satz als in der Quelle: „${h.slice(0, 110)}“`);
}
const lies = (pfad: string): string => readFileSync(new URL(`../client/src/${pfad}`, import.meta.url), "utf8");
const pruefungsseite = lies("pages/site/global-konfigurator.tsx"), rechner = lies("components/site/global/VerkaufKonfigurator.tsx");
pruefe(/<HausWorte\.Provider value=\{false\}>/.test(pruefungsseite) && !/haussatz\(/.test(pruefungsseite), "/business/start stellt die eigenen Sätze der Startseite ab (HausWorte)");
pruefe(!/href="#geld-zurueck"/.test(rechner.replace(/eigen \? [^\n]*/g, "")), "Der Rechner springt nur auf der Startseite zu #geld-zurueck; auf /business/start gibt es das Ziel nicht");
pruefe((rechner.match(/\bhaus\b/g) ?? []).length <= 3, "Im Rechner hängt an `haus` nur das Aussehen. Was den Inhalt ändert, hängt an `eigen` (sonst ändert sich /business/start für alle mit)");
pruefe(/#haus#haus:has\(\.fg-schluss\) :where\(\.gf-tun\)/.test(lies("styles/startseite-haus.css")), "Die zwei Knöpfe im Fuß entfallen nur dort, wo das Schlussbild sie trägt");

console.log(`Startseite, Sätze: ${geprueft} Punkte an ${Q.de.size + Q.en.size} Texten geprüft, ${fehler} Fehler.`);
if (fehler) process.exitCode = 1;
