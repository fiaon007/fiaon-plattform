// ═══════════════════════════════════════════════════════════════════════════
// IM KOPF DER SEITE STEHT, WAS SIE GLEICH BRAUCHT (01.01.2027, E-699/E-700)
//
// Die Liste je Weg schreibt der Bau (shared/fiaon-vorladen-bau.ts). Hier wird daraus je Adresse eine Handvoll Zeilen für den Kopf:
// Stilblätter als preload, Skripte als modulepreload. Der Browser holt sie zusammen mit dem Haupt-Skript statt in drei Runden danach.
// /start steht nicht in der Liste (die Seite ist fest im Haupt-Skript und bleibt, wie sie ist). Ohne Liste ändert sich nichts.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";
import { feldAusPfad } from "../../shared/fiaon-felder/pfade";
import { staatAusPfad } from "../../shared/fiaon-global-seiten/us-staaten/liste";
import { wegPasst } from "../../shared/fiaon-weg-muster";
import { NACH_DER_TUER, type VorladenListe } from "../../shared/fiaon-vorladen-bau";

let liste: VorladenListe | null | undefined;
function holen(): VorladenListe | null {
  if (liste !== undefined) return liste;
  liste = null;
  for (const ort of [path.resolve(import.meta.dirname, "public"), path.resolve(process.cwd(), "dist", "public")]) {
    try { liste = JSON.parse(fs.readFileSync(path.join(ort, ".vite", "fiaon-vorladen.json"), "utf8")) as VorladenListe; break; } catch { /* nächster Ort, sonst ohne Liste */ }
  }
  return liste;
}

/** Die Dateien zu einer Adresse, doppelte nur einmal. Leer: nichts bekannt. */
export function dateienZu(pfad: string, l: VorladenListe | null = holen()): { js: string[]; css: string[] } {
  const js = new Set<string>(), css = new Set<string>(); const aus = () => ({ js: Array.from(js), css: Array.from(css) });
  if (!l) return aus();
  const p = (pfad.split(/[?#]/)[0].replace(/\/+$/, "") || "/");
  const feld = feldAusPfad(p);
  const vorlagen = feld ? ["pages/site/feld-seite"] : l.wege.find(([w]) => wegPasst(w, p))?.[1];
  if (!vorlagen) return aus();
  const staat = feld ? null : staatAusPfad(p);
  const texte = feld ? [`feld:${feld.sprache === "en" ? "en/" : ""}${feld.slug}`] : staat ? [`staat:${staat.staat.code.toLowerCase()}`, "staat"] : [`seite:${p.slice(1).replace(/[^a-z0-9]+/gi, "-")}`];
  // Mit Auftragsnummer öffnet die Tür gleich das Kundenportal: Es lädt mit ihr zusammen, nicht erst nach den Daten.
  // Die Zahlungsseite gibt es in zwei Kleidern: ?bereich=business (jeder Link aus Auftrag und Mail) lädt das helle der Firmen, sonst das private.
  const zahlung = /^\/zahlung\/[^/]+(\/danke)?$/i.exec(p), firma = /[?&]bereich=business(&|#|$)/.test(pfad);
  const danach = /^\/(en\/)?business\/auftrag\/[^/]+$/i.test(p) ? [NACH_DER_TUER.portal]
    : zahlung ? [zahlung[1] ? (firma ? NACH_DER_TUER.dankeFirma : NACH_DER_TUER.dankePrivat) : (firma ? NACH_DER_TUER.zahlungFirma : NACH_DER_TUER.zahlungPrivat)] : [];
  for (const v of [...vorlagen, ...danach]) { const t = l.teile[v]; t?.css.forEach((x) => css.add(x)); t?.js.forEach((x) => js.add(x)); }
  for (const t of texte) l.inhalt[t]?.forEach((x) => js.add(x));
  return aus();
}

/** Setzt die Zeilen gleich hinter das Haupt-Stilblatt, damit der Browser sie so früh wie möglich liest. */
export function vorladen(html: string, pfad: string, l: VorladenListe | null = holen()): string {
  const d = dateienZu(pfad, l); if (!d.js.length && !d.css.length) return html;
  const zeilen = [...d.css.map((x) => `<link rel="preload" as="style" crossorigin href="/${x}">`), ...d.js.map((x) => `<link rel="modulepreload" crossorigin href="/${x}">`)].join("\n    ");
  const anker = /<link rel="stylesheet"[^>]*data-fiaon-stil>/;
  return anker.test(html) ? html.replace(anker, (m) => `${m}\n    ${zeilen}`) : html.replace("</head>", () => `    ${zeilen}\n  </head>`);
}
