/**
 * DIE STARTBÜHNE DER LEISTUNGSSEITEN (E-645, 25.12.2026) — Justins „Flüssiges Glas“ (E-461) in Nachtblau.
 *
 * Die Leistungsseiten beginnen dunkel, der Ladebildschirm von FIAON Global ist hell: Beim ersten Besuch stand das Fenster 1,7 Sekunden weiß
 * und sprang dann auf Nachtblau. Form, Bewegung und Dauer sind dieselben wie im hellen Motiv; hier stehen nur andere Farben und Lichtwerte.
 *
 * Ausgang: erst das Glas (0,22 s), dann der Grund. Das erste Wort der Überschrift steigt nach 0,2 s auf (felder.css) und trifft die Pille nie.
 *
 * Nur die 64 Leistungs-Adressen bekommen es: Der Server tauscht im fertigen HTML das eine Stück (startbuehneInNacht, seitenHtml in
 * server/lib/fiaon-seiten-seo.ts); beim Seitenwechsel im Browser nimmt App.tsx (SeiteLaedt) dasselbe Motiv. Der Stil reist im Motiv mit.
 * index.html und jede andere Seite, auch /start, bleiben Zeichen für Zeichen, wie sie sind.
 */
import { MOTIV_BUSINESS, type BuehnenMotiv } from "./fiaon-startbuehne-motive";
import { motivHtml } from "./fiaon-startbuehne";

/** Lichtwerte des Glases (SVG-Filter #lw-a-gl): links hell, rechts Nacht. scripts/pruef-startbuehne-nacht.ts prüft, dass jedes Paar genau einmal trifft. */
export const NACHT_GLAS: ReadonlyArray<readonly [string, string]> = [
  // Körper: statt Milchglas ein klares, blaues Glas, durch das der dunkle Grund scheint
  [`<feFuncR type="discrete" tableValues=".965"/><feFuncG type="discrete" tableValues=".978"/><feFuncB type="discrete" tableValues="1"/><feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0 0 .9 .7 .54 .44 .38 .35 .34 .33 .33 .33 .33"/>`,
    `<feFuncR type="discrete" tableValues=".36"/><feFuncG type="discrete" tableValues=".6"/><feFuncB type="discrete" tableValues="1"/><feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0 0 .6 .44 .33 .26 .21 .18 .16 .15 .15 .15 .15"/>`],
  // Rand: Blau, das nach innen ausläuft, auf Dunkel heller
  [`<feFuncR type="discrete" tableValues=".16"/><feFuncG type="discrete" tableValues=".42"/><feFuncB type="discrete" tableValues=".95"/>`,
    `<feFuncR type="discrete" tableValues=".5"/><feFuncG type="discrete" tableValues=".74"/><feFuncB type="discrete" tableValues="1"/>`],
  // Schatten unter dem Glas: tiefer als der Grund
  [`<feFuncR type="discrete" tableValues=".07"/><feFuncG type="discrete" tableValues=".16"/><feFuncB type="discrete" tableValues=".29"/><feFuncA type="linear" slope=".2"/>`,
    `<feFuncR type="discrete" tableValues=".01"/><feFuncG type="discrete" tableValues=".02"/><feFuncB type="discrete" tableValues=".07"/><feFuncA type="linear" slope=".55"/>`],
  // Glanz oben links: ruhiger, sonst überstrahlt er auf Dunkel
  [`<feFuncA type="gamma" amplitude="2" exponent="2.4"/>`, `<feFuncA type="gamma" amplitude="1.15" exponent="2.6"/>`],
];

const STIL = `.lw-n .lw-a-bg{background:radial-gradient(120% 80% at 50% 42%,#13294e,#0e2145 28%,#0a1835 55%,#071226 84%)}
.lw-n .lw-a-am{background:radial-gradient(closest-side,#4c9cff42,#3a8bff2e 24%,#3a8bff1a 48%,#3a8bff09 72%,#3a8bff00)}
.lw-n .lw-a-sw{background:radial-gradient(closest-side,#a9d0ff70,#5aa5ff33 50%,#3a8bff00)}
.lw-n .lw-a-ka{background:radial-gradient(closest-side,#7fb8ff8c,#3a8bff30 50%,#3a8bff00)}
.lw-n .lw-a-lg{fill:#fff;animation-name:lw-n-lg}
@keyframes lw-n-lg{0%,45%{opacity:0;filter:blur(8px);transform:scale(1.08);fill:#8fc1ff}80%,100%{opacity:1;filter:blur(0);transform:none;fill:#fff}}
@media (prefers-reduced-motion:no-preference){.lw-n.weg .lw-a-r{animation:lw-a-rw .22s both}
.lw-n.weg .lw-a-rl{animation:lw-a-rx .22s cubic-bezier(.2,.6,.3,1) both}
.lw-n.weg .lw-a-am{animation:lw-a-ha .22s cubic-bezier(.2,.7,.3,1) both}
.lw-n.weg .lw-a-bg{animation:lw-a-vf .4s cubic-bezier(.4,0,.2,1) .08s both}}
@media (prefers-reduced-motion:reduce){.lw-n .lw-a-r,.lw-n .lw-a-am{transition:opacity .16s}.lw-n.weg .lw-a-r,.lw-n.weg .lw-a-am{opacity:0}
.lw-n.weg{animation-delay:.1s}}`;

const INNEN = `<style>${STIL}</style>${NACHT_GLAS.reduce((h, [hell, nacht]) => h.replace(hell, () => nacht), MOTIV_BUSINESS.innen)}`;

/** Das Motiv für eine Leistungsseite, mit dem Hinweis für Vorleseprogramme in der Sprache der Seite. */
export function nachtMotiv(sprache: "de" | "en"): BuehnenMotiv {
  return { ...MOTIV_BUSINESS, quelle: "runde2-fluessiges-glas-nacht", klasse: `${MOTIV_BUSINESS.klasse} lw-n`, aria: sprache === "en" ? "FIAON Global is loading" : MOTIV_BUSINESS.aria, innen: INNEN };
}

/** Setzt im fertigen HTML einer Leistungsseite das Nacht-Motiv an die Stelle des hellen. Findet es das helle nicht, bleibt alles, wie es ist. */
export function startbuehneInNacht(html: string, sprache: "de" | "en"): string {
  return html.replace(motivHtml(MOTIV_BUSINESS, "business"), () => motivHtml(nachtMotiv(sprache), "business"));
}
