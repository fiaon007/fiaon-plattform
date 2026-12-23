// ═══════════════════════════════════════════════════════════════════════════
// CHECKLISTEN ALS PDF (23.12.2026, E-629) — baut client/public/downloads/*.pdf aus shared/fiaon-global-checklisten.ts.
//
//   npx tsx scripts/checklisten-pdf.ts [--ziel <ordner>] [--bilder <ordner>]
//
// A4, Schrift Newsreader/Inter aus dem Repo (falls vorhanden) sonst Systemschrift, Bildmarke aus shared/fiaon-marke.ts.
// --bilder legt je Seite ein PNG daneben (zum Ansehen). Neben den PDFs entsteht downloads/checklisten.json mit dem
// Fingerabdruck des Textes — scripts/pruef-checklisten.ts erkennt daran, wenn der Text neuer ist als das PDF.
// ═══════════════════════════════════════════════════════════════════════════
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { chromium } from "playwright";
import { CHECKLISTEN, checklistenFuss, type Checkliste, type ListenTeil } from "../shared/fiaon-global-checklisten";
import { markeSvg } from "../shared/fiaon-marke";

const arg = (n: string) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const ZIEL = arg("--ziel") || join(process.cwd(), "client/public/downloads");
const BILDER = arg("--bilder");
export const checklistenFingerabdruck = (c: Checkliste): string => createHash("sha256").update(JSON.stringify(c)).digest("hex").slice(0, 16);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const KASTEN = `<svg class="kasten" viewBox="0 0 16 16" aria-hidden="true"><rect x=".75" y=".75" width="14.5" height="14.5" rx="3.2" fill="#fff" stroke="#1d4ed8" stroke-width="1.1"/></svg>`;

function teilHtml(t: ListenTeil): string {
  const kopf = `<h2>${esc(t.titel)}</h2>${t.einleitung ? `<p class="ein">${esc(t.einleitung)}</p>` : ""}`;
  if (t.art === "haken") return `<section><div class="kopf">${kopf}</div><ul class="haken${t.spalten === 2 ? " zwei" : ""}">${t.punkte.map((p) => `<li>${KASTEN}<div><b>${esc(p.t)}</b>${p.d ? `<span>${esc(p.d)}</span>` : ""}</div></li>`).join("")}</ul></section>`;
  if (t.art === "felder") return `<section class="fest"><div class="kopf">${kopf}</div><div class="felder">${t.felder.map((f) => `<div><span>${esc(f)}</span><i></i></div>`).join("")}</div></section>`;
  const spalten = t.breiten ? `<colgroup>${t.breiten.map((b) => `<col style="width:${b}%">`).join("")}</colgroup>` : "";
  return `<section class="fest"><div class="kopf">${kopf}</div><table class="${t.leer ? "leer" : ""}">${spalten}<thead><tr>${t.kopf.map((k) => `<th>${esc(k)}</th>`).join("")}</tr></thead><tbody>${t.zeilen.map((z) => `<tr>${z.map((x, i) => `<td>${x ? esc(x) : !t.leer && i === z.length - 1 ? KASTEN : "&nbsp;"}</td>`).join("")}</tr>`).join("")}</tbody></table></section>`;
}

function html(c: Checkliste): string {
  const de = c.sprache === "de";
  return `<!doctype html><html lang="${c.sprache}"><head><meta charset="utf-8"><title>${esc(c.titel)} — FIAON Global</title><style>
@page{size:A4;margin:14mm 17mm 20mm}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif;color:#0c1a2e;font-size:9.6pt;line-height:1.42}
.titel{border-bottom:.6pt solid #c9d4e6;padding-bottom:5mm;margin-bottom:5mm;position:relative}
.titel .auge{margin:7mm 0 2mm;font-size:7.6pt;letter-spacing:.14em;text-transform:uppercase;color:#1d4ed8;font-weight:600}
h1{font-family:"SF Pro Display",-apple-system,"Helvetica Neue",sans-serif;font-weight:300;font-size:25pt;line-height:1.08;letter-spacing:-.02em;margin:0 0 2mm;color:#12284a}
.unter{font-size:11.5pt;font-weight:300;color:#3b4d6b;margin:0 0 4mm}.lead{margin:0;max-width:150mm;color:#2a3a55}
.stand{position:absolute;right:0;top:0;font-size:7.8pt;color:#5a6b87;text-align:right}
section{margin:0 0 5mm}.kopf{break-after:avoid;break-inside:avoid}.fest{break-inside:avoid}
h2{font-size:12pt;font-weight:500;color:#12284a;margin:0 0 1.6mm;letter-spacing:-.005em}
.ein{margin:0 0 2.4mm;color:#4a5b78;font-size:8.8pt}
.haken{list-style:none;margin:0;padding:0;border-top:.5pt solid #dbe3f0}
.haken li{display:flex;gap:3.2mm;padding:1.65mm 0;border-bottom:.5pt solid #dbe3f0;break-inside:avoid}
.haken b{font-weight:500;display:block}.haken span{display:block;color:#4a5b78;font-size:8.7pt;margin-top:.3mm}
.haken.zwei{display:grid;grid-template-columns:1fr 1fr;column-gap:7mm}
.kasten{width:3.8mm;height:3.8mm;flex:none;margin-top:.5mm}
table{width:100%;border-collapse:collapse;table-layout:fixed}
th{font-size:7.6pt;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#3b4d6b;text-align:left;padding:1.8mm 2mm;border-bottom:.8pt solid #12284a;background:#f3f7fd}
td{padding:1.8mm 2mm;border-bottom:.5pt solid #dbe3f0;vertical-align:top;font-size:9pt}td:first-child{font-weight:500}
table.leer td{height:7.8mm;border-right:.5pt solid #dbe3f0;font-weight:400;color:#2a3a55}table.leer td:last-child{border-right:0}
.felder{display:grid;grid-template-columns:1fr 1fr;gap:3.4mm 7mm}.felder span{display:block;font-size:8.2pt;color:#3b4d6b}.felder i{display:block;height:7.4mm;border-bottom:.7pt solid #9fb0cb}
.ende{border-top:.6pt solid #c9d4e6;padding-top:4mm;break-inside:avoid}.ende h3{font-size:7.6pt;letter-spacing:.12em;text-transform:uppercase;color:#1d4ed8;margin:0 0 1.5mm}
.ende ol{margin:0 0 3mm;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:1.4mm 7mm;font-size:7.6pt;line-height:1.35;color:#4a5b78}.ende li{break-inside:avoid}.ende a{color:#1d4ed8;text-decoration:none;word-break:break-all}
.mehr{background:#f3f7fd;border:.5pt solid #d5e0f2;border-radius:3mm;padding:3.4mm 4.4mm;font-size:9.2pt}.mehr a{font-weight:500}
</style></head><body>
<header class="titel">${markeSvg("fiaon", "#0c1a2e", "5.6mm")}<p class="stand">FIAON Global<br>${de ? "Stand" : "As at"}: ${esc(c.stand)}</p><p class="auge">${de ? "Checkliste zum Ausdrucken" : "Printable checklist"}</p><h1>${esc(c.titel)}</h1><p class="unter">${esc(c.unterzeile)}</p><p class="lead">${esc(c.lead)}</p></header>
${c.teile.map(teilHtml).join("\n")}
<div class="ende"><h3>${de ? "Quellen" : "Sources"}</h3><ol>${c.quellen.map((q) => `<li>${esc(q.titel)}<br><a href="${esc(q.url)}">${esc(q.url)}</a></li>`).join("")}</ol>
<div class="mehr">${esc(c.mehr.text)}: <a href="https://fiaon.com${c.mehr.pfad}">fiaon.com${c.mehr.pfad}</a></div></div>
</body></html>`;
}

const fuss = (c: Checkliste) => `<div style="width:100%;padding:0 17mm;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;font-size:6.6pt;line-height:1.35;color:#5a6b87;display:flex;gap:8mm;justify-content:space-between"><span style="max-width:142mm">${esc(checklistenFuss(c.sprache))}</span><span style="white-space:nowrap">${c.sprache === "de" ? "Seite" : "Page"} <span class="pageNumber"></span> ${c.sprache === "de" ? "von" : "of"} <span class="totalPages"></span></span></div>`;

async function lauf() {
  mkdirSync(ZIEL, { recursive: true });
  if (BILDER) mkdirSync(BILDER, { recursive: true });
  const b = await chromium.launch();
  const verzeichnis: Record<string, string> = {};
  for (const c of CHECKLISTEN) {
    const p = await b.newPage();
    await p.setContent(html(c), { waitUntil: "load" });
    const pdf = await p.pdf({ path: join(ZIEL, c.datei), format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: fuss(c), preferCSSPageSize: true, tagged: true, outline: true });
    verzeichnis[c.datei] = checklistenFingerabdruck(c);
    console.log(`${c.datei}: ${Math.round(pdf.length / 1024)} KB`);
    await p.close();
  }
  await b.close();
  writeFileSync(join(ZIEL, "checklisten.json"), JSON.stringify(verzeichnis, null, 2) + "\n");
}
if (process.argv[1]?.endsWith("checklisten-pdf.ts")) lauf().catch((e) => { console.error(e); process.exit(1); });
