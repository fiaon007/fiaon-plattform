// Prüfstand E-643 (24.12.2026): Beiträge auf Englisch — KI-Hinweis, Facebook-Zeilen und die Sprache im Website-Feed.
// Rein offline: keine Datenbank, kein Meta.   node_modules/.bin/tsx scripts/pruef-e643.ts
import * as R from "../shared/fiaon-social-meta";
import { feedNachSprache, feedNachThema, feedSprache, FEED_SPRACHE_MIN } from "../shared/fiaon-social";
let gut = 0, schlecht = 0;
const ok = (b: unknown, was: string, extra = "") => { if (b) { gut++; console.log(`  ✓ ${was}`); } else { schlecht++; console.log(`  ✗ ${was}${extra ? ` — ${extra}` : ""}`); } };

console.log("── 1 · KI-Hinweis und Facebook-Zeilen");
const L = "https://fiaon.com/en/business/guides/ein-application?utm_source=facebook";
const en = "Two days.\n\nGuide: fiaon.com/en/business/guides/ein-application\n\nImages created with AI.\n\n#a";
const de = "Zwei Tage.\n\nBilder mit KI erstellt.\n\n#a";
const beide = "Das Telefon klingelt.\nThe telephone rings.\n\nFilm mit KI erstellt. Film created with AI.\n\n#a";
ok(R.istEnglischerText(en) && !R.istEnglischerText(de) && !R.istEnglischerText(beide) && !R.istEnglischerText(null), "Sprache am KI-Hinweis erkannt; zweisprachig zählt als deutsch");
const fbEn = R.captionFuerMeta(en, "facebook", L), fbDe = R.captionFuerMeta(de, "facebook", null), fbBeide = R.captionFuerMeta(beide, "facebook", null);
ok(fbEn.endsWith(R.FB_KI_SATZ_EN) && !fbEn.includes(R.FB_KI_SATZ), "Facebook englisch: englischer Schlusssatz, kein deutscher", fbEn);
ok(fbDe.endsWith(R.FB_KI_SATZ) && fbBeide.endsWith(R.FB_KI_SATZ), "Facebook deutsch und zweisprachig: deutscher Schlusssatz");
ok(fbEn.includes(`Guide: ${L}`), "Facebook englisch: kurze Adresse wird zum vollständigen Link");
const ohne = R.captionFuerMeta("Two days.\n\nImages created with AI.\n\n#a", "facebook", L);
ok(ohne.includes(`Read more: ${L}`) && !ohne.includes("Mehr dazu"), "ohne Adresse im Text: „Read more“ statt „Mehr dazu“", ohne);
ok(R.captionFuerMeta(fbEn, "facebook", L) === fbEn, "zweimal angewendet → derselbe Text");
ok(R.captionFuerMeta(`Images created with AI. ${"x".repeat(3000)}`, "facebook", L).length === 2200, "englisch höchstens 2.200 Zeichen");
ok(R.captionFuerMeta(en, "instagram", L) === en, "Instagram: Text unverändert");
ok(R.KI_HINWEIS_IM_BILD.test("Image created with AI") && R.KI_HINWEIS_IM_BILD.test("Film made with AI") && R.KI_HINWEIS_IM_BILD.test("Bild mit KI erstellt") && !R.KI_HINWEIS_IM_BILD.test("The AI answers."), "Hinweis im Bild: beide Sprachen, „The AI answers.“ allein genügt nicht");

console.log("── 2 · Sprache im Website-Feed");
type P = { id: number; themen: string[] };
const p = (id: number, ...themen: string[]): P => ({ id, themen });
const liste = Array.from({ length: 21 }, (_, i) => (i % 7 === 0 ? p(i, "zweisprachig", "global") : i % 7 < 4 ? p(i, "englisch", "global") : p(i, "global")));
const nurDe = feedNachSprache(liste, "de"), nurEn = feedNachSprache(liste, "en");
ok(nurDe.length === 12 && nurDe.every((x) => !x.themen.includes("englisch")), "deutsche Seite: kein englischer Beitrag, zweisprachige bleiben");
ok(nurEn.length === 12 && nurEn.every((x) => x.themen.includes("englisch") || x.themen.includes("zweisprachig")), "englische Seite: nur englische und zweisprachige, wenn genug da sind");
ok([nurDe, nurEn].every((l) => l.every((x, i) => i === 0 || x.id > l[i - 1].id)), "Reihenfolge bleibt");
const wenig = feedNachSprache([p(1), p(2, "englisch"), ...Array.from({ length: 20 }, (_, i) => p(i + 3))], "en");
ok(wenig.length === FEED_SPRACHE_MIN && wenig[0].id === 1 && wenig[1].id === 2, "zu wenige englische: mit den neuesten deutschen aufgefüllt, ohne Umsortieren");
ok(feedNachSprache([p(1), p(2)], "en").length === 2 && feedNachSprache([], "en").length === 0, "kleine und leere Liste");
ok(feedNachSprache(liste, null).length === liste.length && feedSprache("en") === "en" && feedSprache("fr") === null && feedSprache(["en"]) === null, "ohne oder mit fremder Sprache: alle");
ok(feedNachThema(nurDe, "global").length === nurDe.length, "Thema und Sprache lassen sich verbinden");
console.log(`\n${schlecht ? "ROT" : "GRÜN"} — ${gut} gut, ${schlecht} schlecht`);
process.exit(schlecht ? 1 : 0);
