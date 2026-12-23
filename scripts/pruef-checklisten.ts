// CHECKLISTEN (PDF) — Worte, Zahlen, Karte = Liste, PDF passt zum Text. (E-629, 23.12.2026)   npx tsx scripts/pruef-checklisten.ts
import { existsSync, readFileSync, statSync } from "node:fs";
import { CHECKLISTEN, checklistePfad, checkliste } from "../shared/fiaon-global-checklisten";
import { CHECKLISTEN_KARTEN } from "../shared/fiaon-global-checklisten-karte";
import { checklistenFingerabdruck } from "./checklisten-pdf";
import { globalWortPruefen, globalWortPruefenEn } from "../shared/fiaon-global-wortregeln";
import { STAAT } from "../shared/fiaon-global-seiten/fakten";
let ok = 0; const fehler: string[] = [];
const p = (gut: boolean, was: string) => { if (gut) ok++; else fehler.push(was); };
const texte = (c: (typeof CHECKLISTEN)[number]) => [c.titel, c.unterzeile, c.lead, c.mehr.text, ...c.teile.flatMap((t) => [t.titel, t.einleitung ?? "", ...(t.art === "haken" ? t.punkte.flatMap((x) => [x.t, x.d ?? ""]) : t.art === "felder" ? t.felder : [...t.kopf, ...t.zeilen.flat()])])].filter(Boolean);
const abdruecke = JSON.parse(readFileSync("client/public/downloads/checklisten.json", "utf8")) as Record<string, string>;
for (const c of CHECKLISTEN) {
  for (const t of texte(c)) { const b = (c.sprache === "de" ? globalWortPruefen : globalWortPruefenEn)(t); p(b.length === 0, `${c.datei}: „${t}“ → ${b.map((x) => JSON.stringify(x)).join(", ")}`); }
  const datei = `client/public${checklistePfad(c)}`;
  p(existsSync(datei) && statSync(datei).size < 400_000 && readFileSync(datei).subarray(0, 5).toString() === "%PDF-", `${datei}: PDF fehlt, ist zu groß oder keine PDF`);
  p(abdruecke[c.datei] === checklistenFingerabdruck(c), `${c.datei}: Text ist neuer als das PDF — npx tsx scripts/checklisten-pdf.ts`);
  p((readFileSync(datei, "latin1").match(/\/Type \/Page\b/g) ?? []).length === 2, `${c.datei}: nicht genau zwei Seiten`);
  const k = CHECKLISTEN_KARTEN[c.sprache][c.id];
  p(k.titel === c.titel && k.pfad === checklistePfad(c), `${c.id}/${c.sprache}: Karte und Liste verschieden`);
  p(c.quellen.length >= 3 && c.quellen.every((x) => x.url.startsWith("https://")), `${c.datei}: Quellen`);
}
for (const id of ["us-gruendung", "form-5472"] as const) { const [d, e] = [checkliste(id, "de"), checkliste(id, "en")]; p(JSON.stringify(d.teile.map((t) => [t.art, t.art === "haken" ? t.punkte.length : t.art === "felder" ? t.felder.length : t.zeilen.length])) === JSON.stringify(e.teile.map((t) => [t.art, t.art === "haken" ? t.punkte.length : t.art === "felder" ? t.felder.length : t.zeilen.length])), `${id}: DE und EN verschieden gebaut`); }
const en = texte(checkliste("us-gruendung", "en")).join(" ");
p(en.includes("Delaware $110") && en.includes("Florida $125") && en.includes("$138.75") && en.includes("$400; if late $200"), "EN: Beträge nicht umgerechnet geschrieben");
p(STAAT.wyoming.jahr.includes("60"), "Wyoming-Mindestbetrag geändert — EN-Zeile „at least $60“ nachziehen");
if (fehler.length) { console.log(fehler.join("\n")); console.log(`\n${fehler.length} Fehler, ${ok} gut`); process.exit(1); }
console.log(`Checklisten: ${ok} Prüfungen gut`);
