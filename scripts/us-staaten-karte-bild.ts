/**
 * E-634 (23.12.2026): baut die beiden Kartenbilder zum Einbauen (client/public/daten/*.png) aus der Liste der 51 Staaten.
 *   PLAYWRIGHT_BROWSERS_PATH=~/Developer/fiaon-plattform/.playwright npx tsx scripts/us-staaten-karte-bild.ts
 * Schreibt daneben karte-abdruck.json (Prüfsumme der Werte): Ändert sich eine Gebühr, meldet scripts/pruef-einbetten.ts das alte Bild.
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { markeSvg } from "../shared/fiaon-marke";
import { STAATEN_GEPRUEFT, STAATEN_KURZ, STAATEN_UEBERSICHT, jahresSchnitt, usd, type StaatKurz, type StaatSprache } from "../shared/fiaon-global-seiten/us-staaten/liste";
import { STAAT_KACHEL } from "../shared/fiaon-global-seiten/us-staaten/karte";
import { EINBETTEN_BILD, EINBETTEN_MASS } from "../shared/fiaon-global-seiten/us-staaten/einbetten";

export const kartenAbdruck = (): string => createHash("sha256").update(JSON.stringify([STAATEN_GEPRUEFT, STAATEN_KURZ.map((s) => [s.code, s.gruendung, jahresSchnitt(s)])])).digest("hex").slice(0, 16);

const stufe = (s: StaatKurz) => { const j = jahresSchnitt(s); return j === 0 ? 0 : j < 50 ? 1 : j < 150 ? 2 : 3; };
const WORT = {
  de: { h: "Was eine LLC in jedem US-Bundesstaat kostet", u: "Betrag: Gebühr des Staats für die Gründung. Farbe: Gebühr im Jahresschnitt.", skala: ["0 $ im Jahr", "unter 50 $", "50 bis 149 $", "ab 150 $"], fuss: `Ohne Registered Agent und Steuererklärungen · Stand ${STAATEN_GEPRUEFT.de}`, quelle: "Quelle: FIAON Global" },
  en: { h: "What an LLC costs in every US state", u: "Amount: state fee for formation. Colour: average annual fee.", skala: ["$0 a year", "under $50", "$50 to $149", "$150 or more"], fuss: `Without registered agent and tax returns · as at ${STAATEN_GEPRUEFT.en}`, quelle: "Source: FIAON Global" },
} as const;

function html(sp: StaatSprache): string {
  const w = WORT[sp];
  return `<!doctype html><html lang="${sp}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:opsz,wght@6..72,300;6..72,400&display=block" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1600px;height:1240px;overflow:hidden}
body{position:relative;padding:60px 70px;font-family:Inter,sans-serif;color:#33445f;background:radial-gradient(900px 620px at 90% 0%,rgba(40,141,250,.16),transparent 62%),radial-gradient(700px 500px at 0% 100%,rgba(29,78,216,.07),transparent 60%),#f7f9fc}
h1{font:300 64px/1.08 Newsreader,Georgia,serif;letter-spacing:-.022em;color:#0c1a2e}
.u{margin-top:14px;font-size:24px}
.k{display:grid;grid-template-columns:repeat(11,1fr);grid-template-rows:repeat(8,100px);gap:10px;margin-top:26px}
.t{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;border-radius:15px;border:1px solid rgba(18,40,74,.1);color:#12284a}
.t b{font-weight:600;font-size:30px;line-height:1;letter-spacing:.01em}.t span{font-size:20px;line-height:1;font-variant-numeric:tabular-nums}
.s0{background:#fff}.s1{background:#d3e5fe}.s2{background:#9ac6fd}.s3{background:#1d4ed8;color:#fff!important}
.skala{position:absolute;left:600px;top:228px;display:flex;gap:26px;font-size:20px}
.skala i{display:inline-block;width:22px;height:22px;border-radius:6px;border:1px solid rgba(18,40,74,.16);vertical-align:-4px;margin-right:9px}
.f{position:absolute;left:70px;right:70px;bottom:46px;display:flex;align-items:center;justify-content:space-between;gap:30px;padding-top:22px;border-top:1px solid rgba(18,40,74,.14);font-size:20px}
.f div:last-child{display:flex;align-items:center;gap:18px;text-align:right;line-height:1.35;color:#12284a;white-space:nowrap}
.f b{font-weight:600}
</style></head><body>
<h1>${w.h}</h1><p class="u">${w.u}</p>
<div class="k">${STAATEN_KURZ.map((s) => { const [x, y] = STAAT_KACHEL[s.code]; return `<div class="t s${stufe(s)}" style="grid-column:${x + 1};grid-row:${y + 1}"><b>${s.code}</b><span>${usd(s.gruendung, sp)}</span></div>`; }).join("")}</div>
<div class="skala">${w.skala.map((t, i) => `<span><i class="s${i}"></i>${t}</span>`).join("")}</div>
<div class="f"><div>${w.fuss}</div><div>${markeSvg("global", "#0c1a2e", "30px")}<span><b>${w.quelle}</b><br>fiaon.com${STAATEN_UEBERSICHT[sp]}</span></div></div>
</body></html>`;
}

if (process.argv[1]?.endsWith("us-staaten-karte-bild.ts")) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: EINBETTEN_MASS.breit, height: EINBETTEN_MASS.hoch } });
  for (const sp of ["de", "en"] as const) {
    await p.setContent(html(sp), { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const eng = await p.evaluate(() => [...document.querySelectorAll<HTMLElement>(".t, h1, .u, .f, .skala")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > 1600 || e.getBoundingClientRect().bottom > 1240).map((e) => e.className + e.textContent));
    if (eng.length) { console.error("Passt nicht:", eng); process.exit(1); }
    await sharp(await p.screenshot()).png({ palette: true, quality: 92, compressionLevel: 9 }).toFile(`client/public${EINBETTEN_BILD[sp]}`);
    console.log(EINBETTEN_BILD[sp]);
  }
  await b.close();
  writeFileSync("client/public/daten/karte-abdruck.json", `${JSON.stringify({ werte: kartenAbdruck() })}\n`);
}
