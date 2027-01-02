// ═══════════════════════════════════════════════════════════════════════════
// DIE EINRICHTUNGSSEITE /kalender/<token> (29.09.2026, E-263)
//
// Warum eine Seite zwischen Mail und Kalender: Ein webcal://-Link in einer
// Mail ist unsicher — Gmail macht ihn nicht klickbar, und Brevos Klick-
// verfolgung schreibt Links um. Die Mail trägt deshalb https://…/kalender/
// <token>, und HIER stehen die drei Wege: iPhone/Mac (webcal://), Google
// („per URL hinzufügen") und „Link kopieren" für Outlook und alles andere.
// Dazu der Zustand („aktiv — zuletzt abgerufen vor 12 Min. von Apple") — ein
// zweiter Klick auf „Alle Termine" landet hier und sagt: Du musst nichts tun.
//
// Server-HTML ohne Login, ohne fremde Schriften oder Skripte (der Token steht
// in der Adresse — nichts soll ihn als Referer mitnehmen), noindex. Seit E-699
// (02.01.2027) im gemeinsamen Rahmen der Server-Seiten (fiaon-kleine-seite.ts).
// ═══════════════════════════════════════════════════════════════════════════
import {
  KALENDER_TEXT, kalenderZustandSatz, type KalenderAboSicht,
} from "../../shared/fiaon-kalender-abo";
import { feinerStrich, kleineSeite, sicherText } from "./fiaon-kleine-seite";

const fein = (s: string) => sicherText(feinerStrich(s));
const FUSS = "Diese Seite ist nur für dich. Sie steht in keiner Suchmaschine.";

/** „Link kopieren“: das einzige Skript dieser Seite. Geht das Kopieren nicht, ist die Adresse markiert. */
const KOPIEREN = `(function(){var k=document.getElementById("kopieren"),f=document.getElementById("link"),m=document.getElementById("kopiert");if(!k||!f)return;
k.addEventListener("click",function(){var fertig=function(ok){m.textContent=ok?"Kopiert. In Outlook: Kalender hinzufügen → Aus dem Internet → Adresse einfügen.":"Bitte die Adresse oben markieren und kopieren.";};
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(f.value).then(function(){fertig(true);},function(){f.select();fertig(false);});
else{f.select();try{fertig(document.execCommand("copy"));}catch(e){fertig(false);}}});})();`;

/** Die Seite für ein gültiges Abo. */
export function kalenderSeiteHtml(s: KalenderAboSicht, jetzt: Date = new Date()): string {
  const team = s.umfang === "team";
  const gutZuWissen = [
    KALENDER_TEXT.tempo, KALENDER_TEXT.nichtDoppelt, KALENDER_TEXT.apple, KALENDER_TEXT.googleWecker, KALENDER_TEXT.ohne,
    `${KALENDER_TEXT.persoenlich} ${team ? "Neu erzeugen: Chefbüro → Mara → Termine → „Termine in deinem Kalender“." : "Neu erzeugen: Portal → Calendar → „In meinen Kalender“."}`,
  ];
  return kleineSeite({
    titel: "Kalender-Abo", bild: "zettel", breit: true, fuss: FUSS, skript: KOPIEREN,
    ueberschrift: team ? "Die Termine des Teams in deinem Kalender" : "Deine FIAON-Termine in deinem Kalender",
    text: "Einmal abonnieren. Danach kommen neue Termine von selbst, verschobene ändern sich, abgesagte verschwinden. Nichts steht doppelt.",
    inhalt: `${team ? `<p>Hier stehen die Termine der Mitarbeiter, ohne deine eigenen. Die kommen über „Meine Termine“. ${fein(KALENDER_TEXT.chefBeide)}</p>` : ""}
<p class="meldung${s.aktiv ? " gut" : ""}" data-zustand="${s.aktiv ? "aktiv" : s.zuletztAbgerufenAm ? "still" : "neu"}">${fein(kalenderZustandSatz(s, jetzt))}</p>
<div class="wege">
  <a class="knopf" href="${sicherText(s.links.webcal)}">Auf iPhone oder Mac abonnieren</a>
  <a class="knopf zweit" href="${sicherText(s.links.google)}" target="_blank" rel="noreferrer noopener">Google: per URL hinzufügen</a>
</div>
<p class="leise">${fein(KALENDER_TEXT.googleHandy)}</p>
<h2>Outlook und alle anderen</h2>
<p>Kopiere die Adresse und füge sie in deiner Kalender-App als Abo ein.</p>
<div class="wege"><input class="feld" id="link" readonly value="${sicherText(s.links.ics)}" aria-label="Abo-Adresse"><button type="button" class="zweit" id="kopieren">Link kopieren</button></div>
<p class="leise" id="kopiert" role="status"></p>
<h2>Gut zu wissen</h2>
<ul class="zeilen">${gutZuWissen.map((x) => `<li>${fein(x)}</li>`).join("")}</ul>`,
  });
}

/**
 * Dieselbe Seite für unbekannt, widerrufen, gesperrt oder falsch — verrät nicht, ob es den Link je gab.
 * Nennt beide Wege zum neuen Link: Das Team-Abo gibt es nur im Chefbüro (Gegenprüfung 29.09.2026).
 */
export function kalenderUnbekanntHtml(): string {
  return kleineSeite({
    titel: "Kalender-Link", bild: "zettel", fuss: FUSS,
    ueberschrift: "Dieser Link gilt nicht (mehr)",
    text: "Vielleicht wurde ein neuer Link erzeugt. Dann hört der alte sofort auf. Den aktuellen findest du im Portal unter Calendar → „In meinen Kalender“ · als Chef: Chefbüro → Mara → Termine → „Termine in deinem Kalender“.",
    inhalt: "<p>Hattest du den alten Link abonniert, zeigt dieser Kalender keine Termine mehr. Lösch ihn in deiner Kalender-App.</p>",
  });
}
