// ═══════════════════════════════════════════════════════════════════════════
// DIE KLEINE SEITE (E-699, 02.01.2027): ein Rahmen für alles, was der Server selbst zeichnet
//
// Abmelden aus einer Mail, neue E-Mail-Adresse bestätigen, Erinnerungen beenden, Auskunft beauftragen, Kalender-Abo, „Ich rufe selbst an“:
// Diese Seiten kommen fertig vom Server, ohne App und ohne Skript. Das muss so bleiben, denn sie öffnen sich auch in alten Postfächern und
// müssen immer gehen. Vorher trug jede ihr eigenes graues Kästchen, sechs Fassungen derselben Seite.
//
// Jetzt stehen sie im selben Kleid wie jede Anmeldung (client/src/styles/eingang.css): links der Text offen auf hellem Grund, rechts ein
// gerechnetes Modell aus client/public, am Telefon liegt das Bild oben. Der Rahmen kennt keine Logik; Worte und Wege gehören der Seite.
//
// Regeln: kein fremder Server (der Token steht in der Adresse, deshalb auch „no-referrer“), nicht in Suchmaschinen, jede Angabe von außen
// durch `sicherText`. Rechtstexte und Zustimmungen kommen Zeichen für Zeichen hinein; `feinerStrich` ist nur für unsere eigenen Hinweise.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { markeSvg } from "@shared/fiaon-marke";

export const sicherText = (s: unknown): string => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Der kurze Gedankenstrich mit festem Leerzeichen davor; „E-Mail“ bleibt in einer Zeile. Wie auf der Website (client/src/lib/feinstrich.ts), nie für Rechtstexte. */
export const feinerStrich = (s: string): string => s.replace(/[ \u00a0]—(?= )/g, "\u00a0–").replace(/—/g, "–").replace(/\bE-(?=Mail)/g, "E-\u2060");

/** Unsere Schrift liegt im fertigen Bau unter einem Namen mit Prüfsumme; er steht in der index.html. Ohne Bau bleibt die Schrift des Geräts. */
let schrift: string | null | undefined;
function schriftWeg(): string | null {
  if (schrift !== undefined) return schrift;
  schrift = null;
  for (const ort of [path.resolve(import.meta.dirname, "public"), path.resolve(process.cwd(), "dist", "public")]) {
    try {
      const fund = fs.readFileSync(path.join(ort, "index.html"), "utf8").match(/\/assets\/inter-var-latin-[\w-]+\.woff2/);
      if (fund) { schrift = fund[0]; break; }
    } catch { /* nächster Ort */ }
  }
  return schrift;
}

const STIL = `
*,*::before,*::after{box-sizing:border-box}
:root{--s:"FIAON Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--tinte:#0c1a2e;--text:#3b4658;--leise:#5b6576;--blau:#1d4ed8;--linie:rgb(18 40 74/.14);--fest:rgb(18 40 74/.46);--rot:#a61b12;--gut:#0b6b49;--achse:24px;--aus:cubic-bezier(.22,1,.36,1)}
html{-webkit-text-size-adjust:100%;background:#edf3fd}
body{position:relative;display:flex;flex-direction:column;min-height:100vh;min-height:100dvh;margin:0;background:#edf3fd;color:var(--text);font:400 1rem/1.6 var(--s);-webkit-font-smoothing:antialiased;text-align:left}
h1,h2,p,ul,ol,dl,dd{margin:0;padding:0}ul,ol{list-style:none}
b,strong{font-weight:500;color:var(--tinte)}
a{color:var(--blau);text-decoration:none}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid var(--blau);outline-offset:3px;border-radius:6px}
.kopf{position:absolute;z-index:2;inset:0 0 auto;display:flex;align-items:center;height:72px;padding:0 var(--achse);color:#fff}
.kopf a{display:inline-flex;align-items:center;min-height:44px;color:inherit}
.bild{position:relative;flex:none;height:212px;height:clamp(212px,31svh,300px);overflow:hidden;background:#071226}
.bild picture,.bild img{display:block;width:100%;height:100%}.bild img{max-width:none;object-fit:cover;object-position:50% 54%;animation:blende .7s ease both}
main{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;margin-top:-24px;padding:32px var(--achse) 40px;border-radius:24px 24px 0 0;background:linear-gradient(180deg,#f6f9ff,#edf3fd)}
.blatt{width:100%;max-width:480px;margin:0 auto;animation:schritt .32s var(--aus) both}
h1{font:250 min(2.3125rem,.225rem + 8.57vw)/1.12 var(--s);letter-spacing:-.022em;text-wrap:balance;color:var(--tinte);overflow-wrap:break-word}
h2{margin-top:44px;font:300 1.375rem/1.42 var(--s);letter-spacing:-.008em;text-wrap:balance;color:var(--tinte)}
.blatt p{text-wrap:pretty}.blatt h1+p,.blatt p+p{margin-top:12px}.blatt p+p.leise{margin-top:10px}
.blatt h1+.unter{margin-top:10px}.unter,.leise{font:400 .8125rem/1.55 var(--s);color:var(--leise)}
.zeilen,.folge{margin-top:28px;border-top:1px solid var(--linie);font:400 .9375rem/1.55 var(--s)}
.zeilen li,.folge li{padding:13px 0;border-bottom:1px solid var(--linie);text-wrap:pretty}
.folge{counter-reset:n}.folge li{counter-increment:n;display:grid;grid-template-columns:24px minmax(0,1fr)}.folge li::before{content:counter(n);color:var(--leise)}
h2+.zeilen,h2+.folge,h2+p{margin-top:12px}.wege+.leise,form+.leise,.zeilen+.leise,.folge+.leise{margin-top:16px}
form{margin-top:28px}
button,.knopf{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:12px 28px;border:0;border-radius:999px;background:var(--blau);color:#fff;font:500 1.0625rem/1.3 var(--s);text-align:center;cursor:pointer;transition:background-color .16s,box-shadow .16s}
button:focus-visible,.knopf:focus-visible{border-radius:999px}button:active,.knopf:active{background:#173da8}
button:disabled{background:#c7d3ec;color:#44536f;cursor:default}
.knopf{margin-top:28px}.knopf.zweit,button.zweit{background:none;box-shadow:inset 0 0 0 1px var(--fest);color:var(--tinte)}
.wege{display:grid;gap:12px;margin-top:28px}.wege .knopf{margin:0}
.wahl{display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:start;margin:0 0 18px;font:400 .9375rem/1.55 var(--s);cursor:pointer}
.wahl input{appearance:none;-webkit-appearance:none;display:grid;place-items:center;width:24px;height:24px;margin:0;border:0;border-radius:6px;background:#fff;box-shadow:inset 0 0 0 1px var(--fest);cursor:pointer}
.wahl input:checked{background:var(--blau);box-shadow:inset 0 0 0 1px var(--blau)}.wahl input:checked::after{content:"";width:11px;height:6px;border:solid #fff;border-width:0 0 2px 2px;transform:translateY(-1.5px) rotate(-45deg)}
.wahl input:focus-visible{outline:2px solid var(--blau);outline-offset:3px}.wahl+.leise{margin:-10px 0 20px 36px}
.preis{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px;margin-top:28px}.preis b{font:300 1.375rem/1.42 var(--s);white-space:nowrap}.preis+.leise{margin-top:6px}
.meldung{margin-top:24px;padding:2px 0 2px 16px;box-shadow:inset 2px 0 0 var(--fest);font:400 .9375rem/1.55 var(--s);color:var(--tinte)}.meldung.gut{box-shadow:inset 2px 0 0 var(--gut)}
.feld{width:100%;min-height:54px;padding:14px 16px;border:0;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 1px var(--fest);font:400 .9375rem/1.5 var(--s);color:var(--tinte);outline:0;appearance:none;-webkit-appearance:none;text-overflow:ellipsis}.feld:focus{box-shadow:inset 0 0 0 2px var(--blau)}
details{margin-top:24px;border-top:1px solid var(--linie);border-bottom:1px solid var(--linie)}
summary{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:52px;font:400 .9375rem/1.55 var(--s);color:var(--blau);cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}
summary::after{content:"";flex:none;width:8px;height:8px;margin:0 4px 4px 0;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}details[open] summary::after{margin-bottom:-4px;transform:rotate(225deg)}
details p{margin:0 0 8px;font:400 .8125rem/1.6 var(--s);color:var(--text)}details p+p{margin-top:0}details p.h{margin-top:16px;color:var(--tinte)}details p:last-child{margin-bottom:20px}
.fuss{position:relative;z-index:1;display:grid;gap:4px;padding:0 var(--achse) calc(20px + env(safe-area-inset-bottom));font:400 .8125rem/1.55 var(--s);color:var(--leise)}
.fuss .recht{display:flex;flex-wrap:wrap;gap:0 20px}.fuss .recht a{display:inline-flex;align-items:center;min-height:40px;color:var(--leise)}
.breit .bild{height:128px}.breit .bild img{object-position:50% 42%}.breit .blatt{max-width:760px}
.breit [data-bild="zettel"] img{width:134%}
@media (hover:hover) and (pointer:fine){button:not(:disabled,.zweit):hover,.knopf:not(.zweit):hover{background:#1a45c2}.knopf.zweit:hover,button.zweit:hover{box-shadow:inset 0 0 0 1px var(--blau);color:var(--blau)}.blatt p a:hover,.fuss .recht a:hover{color:var(--blau);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}}
@media (min-width:561px){:root{--achse:40px}.bild{height:clamp(260px,36svh,400px)}main{padding-top:48px}.breit .bild{height:128px}}
@media (min-width:720px){.breit .knopf,.breit button{width:auto;min-width:18rem}.breit .wege{display:flex;flex-wrap:wrap}}
@media (min-width:961px){
:root{--achse:clamp(40px,7.4vw,152px);--b:clamp(480px,53vw,1180px)}
body{padding-right:calc(var(--b) + 16px);background:linear-gradient(180deg,#f6f9ff,#edf3fd)}
h1{font:300 clamp(1.875rem,1.25rem + 1.4vw,2.5rem)/1.18 var(--s)}h2,.preis b{font-size:clamp(1.25rem,1.5vw,1.625rem)}
.kopf{position:relative;height:92px;color:#12284a}
.bild{position:fixed;z-index:1;top:16px;right:16px;bottom:16px;width:var(--b);height:auto;border-radius:28px}.bild img{object-position:50% 0}
main{justify-content:center;margin:0;padding:24px 40px 40px var(--achse);border-radius:0;background:none}.blatt{max-width:424px;margin:0}
.fuss{padding:0 40px 28px var(--achse)}
.breit{--b:clamp(200px,23vw,440px)}.breit .bild{height:auto}.breit .bild img,.breit [data-bild="zettel"] img{width:100%;object-position:50% 0}.breit main{justify-content:flex-start;padding-top:40px;padding-bottom:72px}}
@media (min-width:1500px){.blatt{max-width:448px}}
@keyframes blende{from{opacity:0}}@keyframes schritt{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media print{body{padding:0;background:none}.bild{display:none}.kopf{position:static;color:#12284a}main{margin:0}}
`.replace(/\n/g, "");

export type KleineSeite = {
  /** Steht im Reiter des Browsers und, wenn `ueberschrift` fehlt, über dem Text. */
  titel: string;
  ueberschrift?: string;
  /** Ein Hinweis in eigenen Worten; er wird gesichert und bekommt den kurzen Strich. */
  text?: string;
  /** Fertiges HTML der Seite (Formular, Liste); jede Angabe von außen vorher durch `sicherText`. */
  inhalt?: string;
  marke?: "fiaon" | "global";
  /** Das Modell: ein Name aus client/public/felder oder ein Weg wie „/licht/telefon“ (quer und „-h“). */
  bild?: string;
  /** Lange Blätter: Das Bild tritt zurück, der Text bekommt den Platz. */
  breit?: boolean;
  /** Ein Satz ganz unten, vor Impressum und Datenschutz. */
  fuss?: string;
  /** Ein kleines eigenes Skript (nur die Kalenderseite: Adresse kopieren). */
  skript?: string;
};

/** Die ganze Seite als HTML. */
export function kleineSeite(o: KleineSeite): string {
  const global = o.marke === "global";
  const name = global ? "FIAON Global" : "FIAON";
  const bild = o.bild ?? "briefkasten";
  const ort = bild.startsWith("/") ? bild : `/felder/${bild}`;
  const weg = schriftWeg();
  const business = global ? "?bereich=business" : "";
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">`
    + `<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#071226">`
    + `<title>${sicherText(feinerStrich(o.titel))} · ${name}</title><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3"><link rel="icon" href="/favicon.ico?v=3" sizes="48x48">`
    + `<style>${weg ? `@font-face{font-family:"FIAON Inter";src:url("${weg}") format("woff2");font-weight:200 500;font-style:normal;font-display:swap}` : ""}${STIL}</style></head>`
    + `<body${o.breit ? ' class="breit"' : ""}>`
    + `<header class="kopf"><a href="${global ? "/business" : "/"}">${markeSvg(global ? "global" : "fiaon", "currentColor", "21px")}</a></header>`
    + `<div class="bild" data-bild="${sicherText(bild)}"><picture><source media="(max-width: 960px)" srcset="${ort}.webp"><img src="${ort}-h.webp" alt="" width="1080" height="1540"></picture></div>`
    + `<main><section class="blatt"><h1>${sicherText(feinerStrich(o.ueberschrift ?? o.titel))}</h1>${o.text ? `<p>${sicherText(feinerStrich(o.text))}</p>` : ""}${o.inhalt ?? ""}</section></main>`
    + `<footer class="fuss">${o.fuss ? `<p>${sicherText(feinerStrich(o.fuss))}</p>` : ""}<p class="recht"><a href="/impressum${business}">Impressum</a><a href="/datenschutz${business}">Datenschutz</a></p></footer>`
    + `${o.skript ? `<script>${o.skript}</script>` : ""}</body></html>`;
}
