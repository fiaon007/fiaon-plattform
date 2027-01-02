// ═══════════════════════════════════════════════════════════════════════════
// DIE FEINE STARTSEITE ALS TEXT VOM SERVER (E-698 / E-700, 02.01.2027)
//
// Suchmaschinen, KI-Leser und Besucher ohne Skript bekommen „/“ und „/en“ als fertiges HTML. Gilt die feine Fassung für alle
// (shared/fiaon-startseite-ansicht.ts), steht hier derselbe Text wie auf der Seite: dieselben Überschriften in derselben Reihenfolge, dieselben
// Sätze, dieselben Links. Nichts ist abgeschrieben: Jeder Satz kommt aus der Quelle, die auch client/src/pages/site/business.tsx liest, und geht
// durch dieselbe Satzregel (haussatz.ts). Wer auf der Seite einen Abschnitt ergänzt oder streicht, tut es hier auch;
// scripts/pruef-startseite-vorab.ts vergleicht Überschriften, Links und Pflichtangaben.
//
// Nicht hier: die Beiträge von Instagram (sie wechseln täglich), die Formulare und die Beschriftungen der Zeichnungen.
// ═══════════════════════════════════════════════════════════════════════════
import { FEINE_STARTSEITE_FUER_ALLE } from "@shared/fiaon-startseite-ansicht";
import { BUSINESS_START } from "@shared/fiaon-business-grenze";
import { FELD_UEBERSICHT, feldPfad } from "@shared/fiaon-felder/pfade";
import { verzeichnisIn } from "@shared/fiaon-felder/register-en";
import { WORTE } from "@shared/fiaon-felder/worte";
import { GLOBAL_JAHRESBETREUUNG, GLOBAL_KAPITAL_FREI, GLOBAL_PFLICHTHINWEIS } from "@shared/fiaon-global";
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, presseZeile, sechsSchritte, vertrauensBand } from "@shared/fiaon-global-saetze";
import { GLOBAL_TEAM } from "@shared/fiaon-global-team";
import { VERKAUF_PREISE, VERKAUF_TEXTE, verkaufEur } from "@shared/fiaon-global-verkauf";
import { GRUENDER_KOPF, GRUENDER_PFAD } from "@shared/fiaon-gruender";
import { SOZIALE_PROFILE } from "@shared/fiaon-sozial";
import { haussatz } from "../../client/src/components/site/global/haussatz";
import { GLOBAL_GESPRAECH_WOERTER, GLOBAL_START_WOERTER, GLOBAL_WOERTER } from "../../client/src/i18n/global";
import { PRESSE_BUEHNE } from "../../client/src/i18n/presse-buehne";
import { SOZIAL_WOERTER } from "../../client/src/i18n/sozial";
import { HAUS_SAETZE } from "../../client/src/i18n/startseite-haus";

export type VorabSprache = "de" | "en";
export interface VorabLink { pfad: string; text: string; zusatz?: string }
/** Ein Abschnitt der Seite: Überschrift, Absätze, kleine Überschriften mit ihrem Text, Stichpunkte, Links. */
export interface VorabTeil { h2: string; h2Ziel?: string; absaetze?: (string | VorabLink[])[]; unter?: { h3: string; text: string; punkte?: readonly string[] }[]; punkte?: readonly string[]; links?: VorabLink[] }
export interface StartseiteVorab { vorzeile: string; h1: string; lead: string; teile: VorabTeil[]; schluss: string }

/** Eine Überschrift der Seite endet ohne Punkt; der unsichtbare Trennschutz der Seite gehört nicht in den Text für Leser ohne Skript. */
const klar = (t: string): string => t.replace(/\u2060/g, "");
const kopf = (...t: string[]): string => klar(t.join(" ")).trim().replace(/\.$/, "");

/** Der ganze Text der feinen Startseite in der Reihenfolge der Seite. */
export function startseiteVorab(s: VorabSprache): StartseiteVorab {
  const V = haussatz(VERKAUF_TEXTE[s]), t = haussatz(GLOBAL_WOERTER[s]), st = haussatz(GLOBAL_START_WOERTER[s]), g = haussatz(GLOBAL_GESPRAECH_WOERTER[s]);
  const tafel = haussatz(WORTE[s].banner), vz = haussatz(verzeichnisIn(s)), frei = haussatz(GLOBAL_KAPITAL_FREI[s]), jahr = haussatz(GLOBAL_JAHRESBETREUUNG[s]);
  const schrittKopf = haussatz(SCHRITTE_KOPF[s]), schritte = haussatz(sechsSchritte(s, "DE")).schritte, sozial = haussatz(SOZIAL_WOERTER[s]).kanzlei, band = haussatz(vertrauensBand(s));
  const eigen = HAUS_SAETZE[s].worte, B = SAETZE_BETRAEGE[s], presse = presseZeile(s), satzPresse = haussatz(PRESSE_BUEHNE[s]), person = GLOBAL_TEAM[0];
  const gruender = GRUENDER_KOPF[s].h1;
  const vertrag = band.find((z) => z.art === "vertrag");

  const teile: VorabTeil[] = [
    { // Die Tafel der Leistungen
      h2: kopf(tafel.h2a, tafel.h2b),
      absaetze: [`${tafel.label[1]}. ${tafel.satz}`],
      links: [...[...vz.felder, ...vz.felderVon("branchen")].map((f) => ({ pfad: feldPfad(f.slug, s), text: f.name, zusatz: f.zeile })), { pfad: feldPfad(FELD_UEBERSICHT, s), text: tafel.alle }],
    },
    { // Das Mandat: nie ein Betrag ohne die Zeile zum Erfolgshonorar
      h2: kopf(V.produkt.h2a, V.produkt.h2b),
      absaetze: [
        V.produkt.lead,
        `${V.produkt.preisLabel}: ${B.honorarAuftrag}. ${V.produkt.preisSatz} ${V.buehne.honorarZeile} ${V.konfig.blatt.endpreise}`,
        `${V.akt.fastTrack}: ${B.fastTrack}, ${V.akt.fastTrackWas}. ${V.akt.jahr}: ${B.jahresbetreuung} ${V.akt.jahrWas}.`,
      ],
      unter: V.produkt.bereiche.map((b) => ({ h3: b.titel, text: b.zeile, punkte: b.details })),
      links: vertrag?.adresse ? [{ pfad: vertrag.adresse, text: V.vertrag.linkName }] : [],
    },
    { // Auf einen Blick
      h2: kopf(V.blick.titel),
      unter: V.blick.punkte.map((p) => ({ h3: p.frage, text: p.antwort })),
      punkte: [
        `${V.buehne.kapitalTitel}: ${B.rahmen}. ${V.buehne.kapitalSatz} ${frei.kurz}: ${eigen.fussnoteRahmen} ${frei.steuer}`,
        `${eigen.ausDemTeam}: ${person.name}, ${person.rolle[s]}`,
        ...band.filter((z) => z.art !== "presse").map((z) => z.text),
      ],
    },
    { // Die Presse: genau einmal, im festen Wortlaut und mit ihrem Link; der Gründer mit Name, Aufgabe und seiner Seite
      h2: klar(presse.text), h2Ziel: presse.adresse,
      absaetze: [satzPresse.satz.startsWith(gruender) ? [{ pfad: GRUENDER_PFAD[s], text: gruender, zusatz: satzPresse.satz.slice(gruender.length) }] : satzPresse.satz],
    },
    { h2: kopf(st.miami.titel), absaetze: [st.miami.text] },
    { // Die sechs Schritte, jeder mit seiner Bedingung
      h2: kopf(schrittKopf.h2), absaetze: [schrittKopf.lead],
      unter: schritte.map((x) => ({
        h3: `${x.nr}. ${x.titel}`, text: x.satz,
        punkte: [`${x.nr <= 2 ? eigen.gutZuWissen : schrittKopf.teile.bedingung}: ${x.bedingung}`, `${schrittKopf.teile.ihrTeil}: ${x.ihrTeil === eigen.ihrTeil.quelle ? eigen.ihrTeil[x.nr] ?? x.ihrTeil : x.ihrTeil}`, `${schrittKopf.teile.ihrErgebnis}: ${x.ihrErgebnis}`],
      })),
    },
    { // Der Honorarrechner
      h2: kopf(V.konfig.h2a, V.konfig.h2b),
      absaetze: [V.konfig.leadA, `${V.konfig.schritt2}: ${B.rahmen}. ${V.konfig.rahmenInstitut} ${V.konfig.rahmenHinweis}`, `${V.konfig.blatt.endpreise} ${V.konfig.blatt.finanzierung} ${V.konfig.blatt.fastTrack(verkaufEur(VERKAUF_PREISE.fastTrackCents, s))}`, V.konfig.leadB],
    },
    { h2: kopf(V.garantie.h2), absaetze: [V.garantie.text], punkte: [...V.garantie.mittel, V.garantie.fein] },
    { h2: kopf(t.wissenTitel), punkte: haussatz(GLOBAL_PFLICHTHINWEIS[s]) },
    { h2: kopf(`${jahr.titel}: ${jahr.preisZeile}`), absaetze: [`${jahr.bandSatz} ${eigen.jahr.beginn} ${jahr.bandBedingung}`, st.jbLead], punkte: [...jahr.leistungen, `${eigen.jahr.bund[0]}: ${eigen.jahr.bund[1]}`, ...Object.values(eigen.jahr.staaten).map(([tag, was]) => `${tag}: ${was}`)] },
    { // Instagram
      h2: kopf(`${sozial.h2a.trim()} ${sozial.h2b}`), absaetze: [sozial.leadGlobal],
      links: SOZIALE_PROFILE.map((p) => ({ pfad: p.href, text: p.name, zusatz: p.handle })),
    },
    { // Ein Ansprechpartner statt acht Anlaufstellen
      h2: kopf(st.vsH2), punkte: st.sternKnoten.map((k) => `${k.name}: ${k.umfang ?? st.sternLegende[1]}`),
      absaetze: [st.ehrlichText], links: [{ pfad: st.vergleichPfad, text: st.ehrlichLink }],
    },
    { h2: kopf(V.rolle.h2), absaetze: [V.rolle.lead], unter: V.rolle.punkte.map((p) => ({ h3: p.titel, text: p.text })) },
    { h2: kopf(st.bogenH2a, st.bogenH2b), absaetze: [st.bogenLead], unter: st.bogenPunkte.filter((_, i) => i !== 1).map((p) => ({ h3: p.titel, text: p.text })) },
    { h2: kopf(t.gespraechH2), absaetze: [g.mitWemZusatz, `${kopf(g.zuerstTitel)}: ${g.zuerstText}`] },
    { // Die Fragen mit ihren Antworten, daneben die Hauptseiten zum Weiterlesen
      h2: kopf(t.fragenH2), unter: t.fragen.map((x) => ({ h3: x.f, text: x.a })),
      links: [{ pfad: s === "en" ? "/en/business/faq" : "/business/fragen", text: t.fragenAlle }, ...eigen.nachlesen.ziele.map(([pfad, text]) => ({ pfad, text }))],
    },
  ];
  return {
    vorzeile: klar(V.buehne.h1a),
    h1: klar(`${V.buehne.auge} · ${V.buehne.augeOrt}. ${V.buehne.h1b} ${V.buehne.h1c}`),
    lead: klar(V.buehne.lead), teile, schluss: kopf(`${t.schlussA}${t.schlussB}`),
  };
}

const esc = (t: string): string => klar(String(t ?? "")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const verweis = (l: VorabLink): string => `<a href="${esc(l.pfad)}"${/^https?:/.test(l.pfad) ? ' rel="noopener"' : ""}>${esc(l.text)}</a>`;
const liste = (p: readonly string[] | undefined): string => (p?.length ? `<ul>${p.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");

/** Der Text als HTML: eine h1, h2 je Abschnitt, h3 darunter, Links als Links. */
export function startseiteVorabHtml(s: VorabSprache): string {
  const v = startseiteVorab(s);
  return `<p>${esc(v.vorzeile)}</p><h1>${esc(v.h1)}</h1><p>${esc(v.lead)}</p>` + v.teile.map((a) => `<section><h2>${a.h2Ziel ? verweis({ pfad: a.h2Ziel, text: a.h2 }) : esc(a.h2)}</h2>`
    + (a.absaetze ?? []).map((p) => `<p>${typeof p === "string" ? esc(p) : p.map((l) => `${verweis(l)}${esc(l.zusatz ?? "")}`).join("")}</p>`).join("")
    + (a.unter ?? []).map((u) => `<h3>${esc(u.h3)}</h3><p>${esc(u.text)}</p>${liste(u.punkte)}`).join("")
    + liste(a.punkte)
    + (a.links?.length ? `<ul>${a.links.map((l) => `<li>${verweis(l)}${l.zusatz ? `: ${esc(l.zusatz)}` : ""}</li>`).join("")}</ul>` : "")
    + "</section>").join("") + `<h2>${esc(v.schluss)}</h2>`;
}

/** Steht für diese Adresse die feine Startseite? Dann ihre Sprache, sonst `null` (die Seite läuft wie bisher aus der SEO-Tabelle). */
export const feineStartseite = (pfad: string): VorabSprache | null => (!FEINE_STARTSEITE_FUER_ALLE ? null : pfad === BUSINESS_START.de ? "de" : pfad === BUSINESS_START.en ? "en" : null);
