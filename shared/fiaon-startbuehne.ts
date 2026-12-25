/**
 * DIE STARTBÜHNE (E-287, 05./06.10.2026) — der Ladebildschirm ab dem ersten Byte.
 *
 * Justin, 05.10.2026 (mit Bildschirmfoto): „wenn man unsere Seite öffnet schaut das die ersten Sekunden
 * so komisch kacke aus … das soll nie passieren — lieber eine coole, moderne, spannende Ladeanimation".
 * Gemeint war der Vorab-Korpus für Suchmaschinen (server/lib/fiaon-seiten-seo.ts): Bis React startet,
 * stand er als Textseite im Fenster.
 *
 * 06.10.2026: Zwei Welten, zwei Motive — Justin wählte aus zwölf Entwürfen (Werkbank scratchpad/lader,
 * Jury + Schliff) „Riffelglas“ für Privat und „Fassade“ für FIAON Global (Business-Adressen; seit 29.10.2026, E-461,
 * „Flüssiges Glas“ — auch auf der Startseite fiaon.com/). Die Motive
 * stehen in shared/fiaon-startbuehne-motive.ts (erzeugt). Beide liegen in index.html; ein Skript im Kopf
 * entscheidet VOR dem ersten Bild per Adresse, welches sichtbar ist. Dasselbe Motiv ist der Lader beim
 * Seitenwechsel (App.tsx, SeiteLaedt). Die Bühne geht erst, wenn die erste Seite wirklich steht
 * (App.tsx, StartbuehneWeg): Die Wurzel des Motivs bekommt „weg“ (Ausgang des Motivs), danach wird
 * die Hülle entfernt.
 *
 * Suchmaschinen: Der Korpus bleibt unverändert im HTML (kein display:none, kein anderer Inhalt für Bots);
 * die Bühne ist ein Ladebildschirm darüber. Ohne JavaScript blendet <noscript> sie aus, und spätestens
 * nach 9 Sekunden geht sie von selbst (CSS), falls das Skript nie startet.
 */
import { MOTIV_PRIVAT, MOTIV_BUSINESS, type BuehnenMotiv } from "./fiaon-startbuehne-motive";
import { MOTIV_OFFICE } from "./fiaon-startbuehne-office";
import { BUSINESS_EIGENE_PFADE, istBusinessPfad } from "./fiaon-business-grenze";

/** Business-Adressen (FIAON Global) bekommen das Business-Motiv. */
export const BUSINESS_BUEHNE = /^\/(en\/)?business(\/|$)/;

/** E-567: Das Office (Mitarbeiter, /agent und /akte) bekommt sein eigenes, neutrales Motiv. */
export const OFFICE_BUEHNE = /^\/(agent|akte)(\/|$)/;

/** Welches Motiv gilt für diese Adresse? `suche` = location.search (für ?bereich=business). */
export function buehnenMotiv(pfad: string, suche = ""): BuehnenMotiv {
  // 29.10.2026 (E-459): dieselbe Grenze wie Kopf und Fuß (shared/fiaon-business-grenze.ts) — auch die Vertrauensseite.
  if (OFFICE_BUEHNE.test((pfad.replace(/\/+$/, "") || "/").toLowerCase())) return MOTIV_OFFICE;
  return istBusinessPfad(pfad) || /[?&]bereich=business(&|$)/.test(suche) ? MOTIV_BUSINESS : MOTIV_PRIVAT;
}

/** Kleinste Standzeit ab Aufruf (ms) — je Motiv, damit der Auftakt nicht abreißt. */
export function buehneMindestensMs(motiv: BuehnenMotiv): number {
  return motiv.mindestensMs;
}

/** Skript für den Kopf von index.html: Welt wählen und Scrollen sperren, bevor irgendetwas gezeichnet wird. */
function kopfSkript(): string {
  // Das Skript im Kopf kann nichts laden — die eigenen Business-Adressen stehen darum als Liste darin (aus derselben Quelle).
  const eigene = JSON.stringify(Array.from(BUSINESS_EIGENE_PFADE));
  return `<script>(function(){var d=document.documentElement,p=(location.pathname.replace(/\\/+$/,"")||"/").toLowerCase();if(${OFFICE_BUEHNE.toString()}.test(p))d.className+=" ld-office";else if(${BUSINESS_BUEHNE.toString()}.test(p)||${eigene}.indexOf(p)>-1||/[?&]bereich=business(&|$)/.test(location.search))d.className+=" ld-business";d.className+=" ld-an";setTimeout(function(){d.classList.remove("ld-an")},9000)})()</script>`;
}

/** Ein Motiv in seiner Hülle, wie es in index.html steht (auch für fiaon-startbuehne-nacht.ts: Der Server tauscht genau dieses Stück). */
export function motivHtml(m: BuehnenMotiv, welt: string): string {
  return `<div class="${m.klasse} lader fi-motiv-${welt}" role="status" aria-label="${m.aria}">${m.innen}</div>`;
}

/** Die Startbühne für den Körper von index.html — vor #root, beide Motive in einer Hülle. */
export function startbuehneHtml(): string {
  return `<div id="fi-start">${motivHtml(MOTIV_PRIVAT, "privat")}${motivHtml(MOTIV_BUSINESS, "business")}${motivHtml(MOTIV_OFFICE, "office")}</div>
    <noscript><style>#fi-start{display:none}</style></noscript>`;
}

/** Stil der Bühne — inline im Kopf von index.html, gilt für Start- und Seitenwechsel-Bühne. */
export const BUEHNE_STIL = `
#fi-start{position:fixed;inset:0;z-index:2147483000;animation:ldNotaus .5s ease 9s forwards}
html:not(.ld-business) #fi-start .fi-motiv-business,html.ld-business #fi-start .fi-motiv-privat{display:none}
html:not(.ld-office) #fi-start .fi-motiv-office,html.ld-office #fi-start .fi-motiv-privat,html.ld-office #fi-start .fi-motiv-business{display:none}
#fi-start.zu{pointer-events:none}
html.ld-an,html.ld-an body{overflow:hidden}
@keyframes ldNotaus{to{opacity:0;visibility:hidden}}
${MOTIV_PRIVAT.stil}
${MOTIV_BUSINESS.stil}
${MOTIV_OFFICE.stil}
`.trim();

/** Kopf-Einsatz (Stil + Weltwahl-Skript) für vite.config.ts. */
export function buehneKopf(): string {
  return `<style id="fi-buehne-stil">${BUEHNE_STIL}</style>${kopfSkript()}`;
}
