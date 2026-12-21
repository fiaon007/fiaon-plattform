// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSTAND — das Angebot über Justins eigenes WhatsApp (E-615). Rein, ohne Datenbank und ohne Netz.
//   node_modules/.bin/tsx scripts/pruef-angebot-whatsapp.ts
// ═══════════════════════════════════════════════════════════════════════════
import fs from "node:fs";
import { angebotWhatsappText, whatsappGruss, whatsappTag, whatsappZiel, type AngebotWhatsapp } from "../shared/fiaon-angebot-whatsapp";
import { platzhalterWache } from "../shared/fiaon-global-lead-texte";
import { globalWortPruefen } from "../shared/fiaon-global-wortregeln";
import type { NachfassArt } from "../shared/fiaon-chef-global-lage";

let gut = 0, schlecht = 0;
const ok = (name: string, b: unknown, zusatz = "") => { if (b) { gut++; return; } schlecht++; console.error(`  ✗ ${name}${zusatz ? ` — ${zusatz}` : ""}`); };
const LINK = "https://fiaon.com/business/angebot/FIAON-IA-CPRUEF01.1795000000000.abcdef0123456789";
const K = { anrede: "Herr", nachname: "Beispiel" };
const basis: AngebotWhatsapp = { art: "ungelesen", kunde: K, stunde: 14, link: LINK, gueltigBis: "2027-01-08", pruefung: true, gespraech: null };

ok("Gruß morgens", whatsappGruss(K, 8) === "Guten Morgen Herr Beispiel");
ok("Gruß tagsüber", whatsappGruss(K, 11) === "Guten Tag Herr Beispiel" && whatsappGruss(K, 17) === "Guten Tag Herr Beispiel");
ok("Gruß abends und nachts", whatsappGruss(K, 18) === "Guten Abend Herr Beispiel" && whatsappGruss(K, 2) === "Guten Abend Herr Beispiel");
ok("Ohne Anrede oder Namen kein halber Gruß", whatsappGruss({ nachname: "Beispiel" }, 12) === "Guten Tag" && whatsappGruss({ anrede: "Herr" }, 12) === "Guten Tag" && whatsappGruss(null, 12) === "Guten Tag");
ok("Tag ohne Jahr", whatsappTag("2027-01-08") === "8. Januar" && whatsappTag("2026-12-31") === "31. Dezember");
ok("Kaputter Tag bleibt leer", whatsappTag("2027-13-08") === "" && whatsappTag(null) === "" && whatsappTag("morgen") === "");

let faelle = 0;
for (const art of ["ungelesen", "still", "laeuft_ab", "abgelaufen"] as NachfassArt[]) for (const pruefung of [true, false]) for (const gespraech of ["heute", "gestern", null] as const) for (const gueltigBis of ["2027-01-08", null]) for (const kunde of [K, { anrede: "", nachname: "Beispiel" }]) {
  faelle++;
  const link = art === "abgelaufen" ? null : LINK; const t = angebotWhatsappText({ ...basis, art, pruefung, gespraech, gueltigBis, kunde, link });
  const n = `${art}/${pruefung ? "prüf" : "direkt"}/${gespraech ?? "–"}/${gueltigBis ?? "ohne Datum"}/${kunde.anrede || "ohne Anrede"}`;
  ok(`${n}: keine Lücke`, platzhalterWache(t).length === 0, platzhalterWache(t).join(", "));
  ok(`${n}: hält die Wortwand`, globalWortPruefen(t).length === 0, globalWortPruefen(t).map((f) => f.treffer).join(", "));
  ok(`${n}: Fließtext ohne Aufzählung`, !/^\s*([-–—•·*]|\d+[.)])\s/m.test(t));
  ok(`${n}: keine Emojis, kein Fettdruck`, !/\p{Extended_Pictographic}/u.test(t) && !/[*_~]/.test(t));
  ok(`${n}: Absätze mit Leerzeile`, t.split("\n\n").length >= 4 && !/\n{3,}/.test(t));
  ok(`${n}: Sie-Form`, /\bSie\b/.test(t) && !/\b(du|dein|deine|dir|dich)\b/i.test(t));
  ok(`${n}: Link genau dann, wenn er gilt, und allein in seinem Absatz`, link ? t.split("\n\n").includes(link) && t.split(LINK).length === 2 : !t.includes("https://"));
  ok(`${n}: kein doppeltes Leerzeichen, jeder Satz beginnt groß`, !/ {2}/.test(t) && !/[.!?] [a-zäöü]/.test(t) && t.split("\n\n").every((x) => /^[A-ZÄÖÜh]/.test(x)));
  ok(`${n}: Datum nur, wenn es eins gibt`, t.includes("8. Januar") === !!gueltigBis);
  ok(`${n}: Dank nur nach einem Gespräch`, t.includes("Gespräch") === !!gespraech && (!gespraech || t.includes(`Gespräch ${gespraech}.`)));
  ok(`${n}: verrät nichts über das Lesen`, !/geöffnet|gelesen|aufgerufen|angesehen/i.test(t));
  ok(`${n}: Prüfsatz nur bei „Prüfung starten“`, t.includes("starten die Prüfung") === (pruefung && (art === "ungelesen" || art === "laeuft_ab" || (art === "still" && gespraech === "heute"))));
  ok(`${n}: kurz genug für WhatsApp`, t.length < 1100, String(t.length));
}
ok("Nach dem Gespräch von heute kommt das Angebot, keine Nachfrage", angebotWhatsappText({ ...basis, art: "still", gespraech: "heute" }) === angebotWhatsappText({ ...basis, art: "ungelesen", gespraech: "heute" }));
const z = whatsappZiel("+4915112345678", "Guten Tag & „Grüße“\n\nzweiter Absatz");
ok("Ziel: Nummer ohne Plus", z.startsWith("https://wa.me/4915112345678?text="));
ok("Ziel: Text kommt unverändert an", new URL(z).searchParams.get("text") === "Guten Tag & „Grüße“\n\nzweiter Absatz");
ok("Ohne oder mit kaputter Nummer fragt WhatsApp nach dem Chat", whatsappZiel(null, "x").startsWith("https://wa.me/?text=") && whatsappZiel("0151 123", "x").startsWith("https://wa.me/?text="));

// Verdrahtung: nur der Inhaber, nichts sendet, die Sperre steht davor.
const route = fs.readFileSync(new URL("../server/routes/fiaon-chef-global-lage.ts", import.meta.url), "utf8");
const lib = fs.readFileSync(new URL("../server/lib/fiaon-chef-global-lage.ts", import.meta.url), "utf8");
const teil = lib.slice(lib.indexOf("PER WHATSAPP (E-615"));
ok("Beide Wege nur für den Inhaber", (route.match(/angebot\/:id\/whatsapp", requireChef\("inhaber"\)/g) ?? []).length === 2);
ok("Die Kontaktsperre wird vor dem Text geprüft", teil.indexOf("kontaktSperreFinden") > 0 && teil.indexOf("kontaktSperreFinden") < teil.indexOf("angebotWhatsappText({"));
ok("Nichts in diesem Teil sendet", !/waSenden|sendeWhatsapp|eigeneMailSenden|fiaon_whatsapp\b/.test(teil));
// Rotproben: Diese Fehler müssen auffallen.
ok("Rotprobe Aufzählung", /^\s*([-–—•·*]|\d+[.)])\s/m.test("Hallo\n– Punkt"));
ok("Rotprobe Emoji", /\p{Extended_Pictographic}/u.test("Danke 🙂"));
if (process.argv.includes("--zeigen")) for (const art of ["ungelesen", "still", "laeuft_ab", "abgelaufen"] as NachfassArt[]) console.log(`\n── ${art} ──\n${angebotWhatsappText({ ...basis, art, link: art === "abgelaufen" ? null : LINK, stunde: 18, gespraech: art === "ungelesen" ? "heute" : null })}`);
console.log(`pruef-angebot-whatsapp: ${gut} gut, ${schlecht} schlecht (${faelle} Fassungen)`); process.exit(schlecht ? 1 : 0);
