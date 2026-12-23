/** E-634: Karte und Daten zum Verwenden — Bild aktuell, Tabelle vollständig, Code sauber. npx tsx scripts/pruef-einbetten.ts */
import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { STAATEN_KURZ, STAATEN_UEBERSICHT, fuenfJahre } from "../shared/fiaon-global-seiten/us-staaten/liste";
import { EINBETTEN_BILD, EINBETTEN_CSV, EINBETTEN_MASS, EINBETTEN_WORTE, einbettenCode, staatenDatensatz } from "../shared/fiaon-global-seiten/us-staaten/einbetten";
import { globalSeite } from "../shared/fiaon-global-seiten/alle";
import { kartenAbdruck } from "./us-staaten-karte-bild";
let n = 0, rot = 0;
const ok = (b: boolean, t: string) => { n++; if (!b) { rot++; console.log(`ROT ${t}`); } };
ok(JSON.parse(readFileSync("client/public/daten/karte-abdruck.json", "utf8")).werte === kartenAbdruck(), "Kartenbild veraltet → npx tsx scripts/us-staaten-karte-bild.ts");
const csv = readFileSync(`client/public${EINBETTEN_CSV}`, "utf8").replace(/^\ufeff/, "").trim().split("\r\n");
ok(csv.length === 52, `CSV hat ${csv.length - 1} Zeilen statt 51`);
for (const s of STAATEN_KURZ) {
  const z = csv.find((x) => x.startsWith(`${s.code},`))?.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((x) => x.replace(/,$/, "")) ?? [];
  ok(Number(z[3]) === s.gruendung && Number(z[7]) === Math.round(fuenfJahre(s) * 100) / 100, `CSV ${s.code}: Beträge weichen ab`);
  ok(/^https:\/\//.test(z[17] ?? "") && /^https:\/\//.test(z[18] ?? ""), `CSV ${s.code}: Quelle fehlt`);
}
for (const sp of ["de", "en"] as const) {
  const datei = `client/public${EINBETTEN_BILD[sp]}`; ok(existsSync(datei), `${datei} fehlt`);
  const m = await sharp(datei).metadata(); ok(m.width === EINBETTEN_MASS.breit && m.height === EINBETTEN_MASS.hoch, `${datei}: Maße ${m.width}×${m.height}`);
  ok(readFileSync(datei).length < 400_000, `${datei} über 400 KB`);
  const code = einbettenCode(sp), linktexte = [...code.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((x) => x[1]);
  ok(linktexte.length === 1 && linktexte[0] === "FIAON Global", "Der Link im Code heißt nur „FIAON Global“ (kein Suchwort)");
  ok(!/display:\s*none|visibility|font-size:\s*0|<script|<iframe/i.test(code), "Der Code enthält nichts Verstecktes");
  ok(code.includes(`https://fiaon.com${STAATEN_UEBERSICHT[sp]}"`), "Der Code führt auf die Übersicht");
  ok(!!globalSeite(STAATEN_UEBERSICHT[sp])?.bloecke.some((b) => b.typ === "einbetten" && b.id === "verwenden"), `${sp}: Abschnitt fehlt`);
  ok(!/free|kostenlos|gratis/i.test(JSON.stringify([EINBETTEN_WORTE[sp], staatenDatensatz(sp, { beschreibung: "", erschienen: "2026-12-23" })])), `${sp}: Wortregel`);
}
console.log(`${n - rot}/${n} grün`); process.exit(rot ? 1 : 0);
