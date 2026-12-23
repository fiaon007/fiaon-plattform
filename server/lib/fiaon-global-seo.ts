// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE UNTERSEITEN IN DER SEO-TABELLE (19.09.2026, E-191)
//
// Der Server trägt die Unterseiten von FIAON Global beim Start in die
// gemeinsame SEO-Tabelle ein — mit Titel, Beschreibung, H1, Einleitung und
// einem Korpus aus „Kurz beantwortet" und allen Bausteinen der Seite: Wort
// für Wort, was der Besucher liest (Regel 1 der Tabelle). Die Fragen gehen
// als FAQPage mit. Die Landingpages für Anzeigen stehen mit noindex darin.
// Warum hier und nicht in shared/fiaon-seo-seiten.ts: siehe dort
// („Einträge, die der SERVER ergänzt").
// ═══════════════════════════════════════════════════════════════════════════
import { seoZusatzEintragen, GLOBAL_BILD, GLOBAL_BILD_EN, type SeoArt, type SeoSeite, type SeoAbschnitt } from "@shared/fiaon-seo-seiten";
import {
  GLOBAL_SEITEN, GLOBAL_SEITEN_EN, LANDINGPAGES, blockAlsText, globalKrumen, globalSeite, globalSprache, GLOBAL_SEITE_WORTE,
  type GlobalSeite, type GlobalSeitenArt,
} from "@shared/fiaon-global-seiten/alle";
import { SERIOES_SEITE } from "@shared/fiaon-serioes-seite";
import { SERIOES_KOPF } from "@shared/fiaon-serioes";
import { GRUENDER_SEITE, GRUENDER_PORTRAET } from "@shared/fiaon-gruender-seite";
import { GRUENDER_KOPF, GRUENDER_PFAD } from "@shared/fiaon-gruender";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { satzLand } from "@shared/fiaon-global-saetze";
import { aktuellZumThema, businessArtikelPfad, redaktionDatum, REDAKTION_WORTE, verantwortlichText } from "@shared/fiaon-business-artikel";
import { businessArtikel, businessArtikelGeladen, type BusinessArtikel } from "./fiaon-business-artikel-liste";

const seoArt = (a: GlobalSeitenArt): SeoArt => (a === "wissen" || a === "hub" ? "pfeiler" : a === "werkzeug" ? "werkzeug" : a === "land" ? "land" : "produkt");
const h1Von = (g: GlobalSeite) => `${g.h1}${g.h1b ? ` ${g.h1b}` : ""}`;
const titelVon = (p: string) => { const g = globalSeite(p); return g ? h1Von(g) : p; };
const prioVon = (g: GlobalSeite) => g.prio ?? (g.art === "leistung" || g.art === "feld" ? 0.8 : g.art === "preise" || g.art === "zielgruppe" || g.art === "land" ? 0.7 : 0.6);

// 24.09.2026 (E-234): Deutsche und englische Seite nennen einander (schwester) — BEIDE Seiten, sonst
// ignoriert Google das hreflang-Paar. Das Paar kommt aus dem Register (englische Seite → schwester).
const EN_VON_DE = new Map(GLOBAL_SEITEN_EN.map((e) => [e.schwester ?? "", e]));

function eintrag(g: GlobalSeite): SeoSeite {
  return mitRedaktion(eintragFest(g), g);
}

function eintragFest(g: GlobalSeite): SeoSeite {
  const sp = globalSprache(g);
  const en = sp === "en";
  const schwester = en ? g.schwester : EN_VON_DE.get(g.pfad)?.pfad;
  return {
    pfad: g.pfad, art: seoArt(g.art), stand: g.stand, erschienen: g.erschienen ?? "2026-09-19", bild: en ? GLOBAL_BILD_EN : GLOBAL_BILD,
    // Englisch eine Stufe unter Deutsch — dieselbe Regel wie für alle anderen englischen Seiten (fiaon-seo-seiten.ts).
    prio: en ? Math.max(0.1, Math.round((prioVon(g) - 0.1) * 10) / 10) : prioVon(g),
    titel: g.seo.titel, beschreibung: g.seo.beschreibung,
    h1: h1Von(g), lead: g.lead,
    abschnitte: [{ h2: GLOBAL_SEITE_WORTE[sp].kurz, text: g.kurz }, ...g.bloecke.map((b) => blockAlsText(b, titelVon, sp)).filter((x): x is SeoAbschnitt => !!x)],
    weiter: g.weiter, krumen: globalKrumen(g), quellen: g.quellen,
    // E-510: sichtbar heißt das Werkzeug „Honorarrechner“ / “fee calculator” (Sprachleitfaden 4.1) — vorher „Konfigurator“.
    werkzeug: g.art === "werkzeug" ? (en ? "FIAON Global fee calculator" : "Honorarrechner FIAON Global") : undefined,
    // E-530: Werkzeuge in der Seite → je ein WebApplication-Knoten, der Article nennt sie mit hasPart.
    ...(g.bloecke.some((b) => b.typ === "werkzeug")
      ? { werkzeuge: g.bloecke.flatMap((b) => (b.typ === "werkzeug" ? [{ id: b.id, name: b.name, beschreibung: b.beschreibung }] : [])) }
      : {}),
    global: g.art,
    // E-635: Leistungsseiten der Unternehmensberatung tragen ihren Namen für den Service-Datenblock (ohne Preis).
    ...(g.feld ? { dienst: g.feld } : {}),
    ...(schwester ? { sprache: sp, schwester } : {}),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-530 KORB A2 (25.11.2026, Gesamtprüfung A6 a und A9): REDAKTION UND VERANTWORTUNG IM VORAB-TEXT DER REGISTER-SEITEN
//
// A6 a — „Aktuell zum Thema“: Jede Register-Seite (außer der Übersicht /business/wissen, die alle Beiträge nennt) verlinkt die
// drei neuesten passenden Beiträge der Redaktion (Zuordnung: shared/fiaon-business-artikel.ts). Vorher hatte jeder Beitrag genau
// einen eingehenden Link. Die Beiträge stehen in der Datenbank und kommen über den Speicher (fiaon-business-artikel-liste.ts) —
// darum ist der Abschnitt ein Getter: Der Vorrenderer (korpus in fiaon-seiten-seo.ts) liest `abschnitte` bei jedem Aufruf und
// bekommt den Stand von jetzt, ohne dass die SEO-Tabelle neu geschrieben wird. Ohne passenden Beitrag (oder ohne Datenbank, in
// den Prüfständen) bleibt alles, wie es war. Der Browser zeigt denselben Block (global-seite.tsx, RedaktionListe).
// A9 — „Verantwortlich“: Unter jedem Ratgeber (Art „wissen“) der Kasten aus dem Anhang 5.1.3 mit Link auf die Personenseite;
// oben „Zuletzt geprüft am {Stand}“ (pruefZeileEinsetzen — der Stand der Register-Ratgeber ist gegengelesen: E-510, E-530).
// Nachprüfung 25.11.: Den Datenblock und die Zeile setzt seitenHtml (fiaon-seiten-seo.ts) über diese beiden Funktionen ein.
// ═══════════════════════════════════════════════════════════════════════════

/** „Aktuell zum Thema“ einer Register-Seite (Stand jetzt) — null auf der Übersicht oder ohne passenden Beitrag. */
export function redaktionFuerSeite(g: GlobalSeite): { art: "thema" | "redaktion"; beitraege: BusinessArtikel[] } | null {
  // E-635: Leistungsseiten (Art „feld“) zeigen keine Beiträge der Redaktion — der Vorab-Text sagt nur, was die Seite zeigt.
  if (g.art === "hub" || g.art === "feld") return null;
  const sp = globalSprache(g);
  return aktuellZumThema(businessArtikel(sp), { pfad: g.pfad, sprache: sp, land: satzLand(g.pfad) });
}

/** Der Abschnitt „Aktuell zum Thema“ / „Aktuell aus der Redaktion“ als Teil des Korpus — oder null. */
function redaktionAbschnitt(g: GlobalSeite): SeoAbschnitt | null {
  const r = redaktionFuerSeite(g);
  if (!r) return null;
  const w = REDAKTION_WORTE[globalSprache(g)];
  return { h2: r.art === "thema" ? w.aktuellThema : w.aktuellRedaktion, text: "", links: r.beitraege.map((a) => ({ pfad: businessArtikelPfad(a.slug, a.sprache), text: a.titel })) };
}

/** Der Kasten „Verantwortlich“ unter einem Ratgeber (Art „wissen“) als Teil des Korpus — Stand = Stand der Seite. */
function verantwortlichAbschnitt(g: GlobalSeite): SeoAbschnitt | null {
  if (g.art !== "wissen") return null;
  const sp = globalSprache(g);
  // „mit Quelle“ nur mit Quellen (heute haben alle Ratgeber des Registers welche — die Regel gilt trotzdem für jede neue Seite).
  return { h2: REDAKTION_WORTE[sp].verantwortlich, text: verantwortlichText(sp, g.stand, !!g.quellen?.length), links: [{ pfad: GRUENDER_PFAD[sp], text: FIAON_FIRMA.director }] };
}

function mitRedaktion(e: SeoSeite, g: GlobalSeite): SeoSeite {
  const fest = e.abschnitte ?? [];
  const verantwortlich = verantwortlichAbschnitt(g);
  Object.defineProperty(e, "abschnitte", {
    enumerable: true, configurable: true,
    get: (): SeoAbschnitt[] => {
      const aktuell = redaktionAbschnitt(g);
      return [...fest, ...(aktuell ? [aktuell] : []), ...(verantwortlich ? [verantwortlich] : [])];
    },
  });
  return e;
}

/**
 * Die Daten von „Aktuell zum Thema“ für den Browser — als <script type="application/json" id="fiaon-redaktion-daten"> vor
 * </body> (wie #fiaon-artikel-daten bei den Beiträgen; eingesetzt in seitenHtml). Dann braucht die Register-Seite keinen Abruf
 * von /api/fiaon/ratgeber. Nachprüfung 25.11.: Passt kein Beitrag, kommt trotzdem ein Block (`art: null`, keine Beiträge) — der
 * Browser weiß dann, dass es nichts zu zeigen gibt, und fragt nicht nach (vorher fragte jede englische Register-Seite bei jedem
 * Aufruf, weil alle englischen Beiträge zur Firmenbonität gehören). Leer nur ohne Register-Seite, auf der Übersicht oder solange
 * die Liste noch nie geladen wurde (dann holt der Browser sie selbst).
 */
export function redaktionDatenBlock(pfad: string): string {
  const g = globalSeite(pfad);
  if (!g || g.art === "hub" || !businessArtikelGeladen()) return "";
  const r = redaktionFuerSeite(g);
  const daten = JSON.stringify({ pfad: g.pfad, art: r?.art ?? null, beitraege: (r?.beitraege ?? ([] as BusinessArtikel[])).map((a) => ({ slug: a.slug, titel: a.titel, sprache: a.sprache, erschienen: a.erschienen })) })
    .replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return `<script type="application/json" id="fiaon-redaktion-daten">${daten}</script>`;
}

const escHtml = (t: string) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * A9 im Vorab-Text der Register-Ratgeber: „Zuletzt geprüft am {Stand}“ direkt unter der Überschrift — wie im Browser
 * (fd-kopf-stand). `korpusHtml` ist der fertige Vorab-Text aus korpus (fiaon-seiten-seo.ts); andere Seiten bleiben unverändert.
 */
export function pruefZeileEinsetzen(korpusHtml: string, pfad: string): string {
  const g = globalSeite(pfad);
  if (!g || g.art !== "wissen") return korpusHtml;
  const sp = globalSprache(g);
  return korpusHtml.replace("</h1>", () => `</h1><p>${escHtml(REDAKTION_WORTE[sp].geprueft(redaktionDatum(g.stand, sp)))}</p>`);
}

/** E-530: derselbe Eintrag für eine Seite außerhalb des Registers — nur für die Selbstprobe des Prüfstands (pruef-global-seiten §15). */
export const globalSeoEintrag = eintrag;

export const GLOBAL_SEO_EINTRAEGE: SeoSeite[] = [
  ...GLOBAL_SEITEN.map(eintrag),
  ...GLOBAL_SEITEN_EN.map(eintrag),
  ...LANDINGPAGES.map((lp): SeoSeite => ({
    pfad: lp.pfad, art: "intern", stand: "2026-09-19", prio: 0.1, robots: "noindex,follow", bild: GLOBAL_BILD,
    titel: lp.seo.titel, beschreibung: lp.seo.beschreibung, h1: `${lp.h1}${lp.h1b ? ` ${lp.h1b}` : ""}`, lead: lp.lead,
  })),
];

// 29.10.2026 (E-459): die Vertrauensseite „Ist FIAON seriös?“ — ganz auf FIAON Global, außerhalb von /business und
// außerhalb des Registers (eigene Adresse, kein Menüeintrag). Kopf, Sprachpaar und Sitemap stehen schon in der gemeinsamen
// Tabelle; hier kommen Korpus und FAQ aus derselben Quelle wie die sichtbare Seite (shared/fiaon-serioes-seite.ts):
// „Kurz beantwortet“, „Auf einen Blick“ als echte Tabelle (KI-Crawler zitieren Tabellen), dann jeder Baustein.
function serioesEintrag(g: GlobalSeite, krume: string): SeoSeite {
  const sp = globalSprache(g);
  const en = sp === "en";
  return {
    pfad: g.pfad, art: "unternehmen", stand: g.stand, erschienen: g.erschienen, prio: g.prio ?? (en ? 0.7 : 0.8),
    bild: en ? GLOBAL_BILD_EN : GLOBAL_BILD,
    titel: g.seo.titel, beschreibung: g.seo.beschreibung, h1: h1Von(g), lead: g.lead,
    abschnitte: [
      { h2: GLOBAL_SEITE_WORTE[sp].kurz, text: g.kurz },
      { h2: en ? "At a glance" : "Auf einen Blick", text: "", tabelle: { kopf: en ? ["Topic", "Fact"] : ["Thema", "Fakt"], zeilen: g.blick } },
      ...g.bloecke.map((b) => blockAlsText(b, titelVon, sp)).filter((x): x is SeoAbschnitt => !!x),
    ],
    weiter: g.weiter, krumen: [{ name: krume, pfad: g.pfad }], quellen: g.quellen,
    sprache: sp, schwester: g.schwester,
  };
}
const SERIOES_EINTRAEGE = [serioesEintrag(SERIOES_SEITE.de, SERIOES_KOPF.de.krume), serioesEintrag(SERIOES_SEITE.en, SERIOES_KOPF.en.krume)];

// 25.11.2026 (E-530): die Personenseite des Gründers (/justin-schwarzott, /en/justin-schwarzott) — dieselbe Bauart wie die
// Vertrauensseite (außerhalb des Registers, eigene Adresse): „Kurz beantwortet“, „Auf einen Blick“ als Tabelle (der
// Faktenkasten), jeder Baustein — dazu das Porträt mit seinem Hinweis. Den Datenblock ProfilePage + Person baut
// server/lib/fiaon-seiten-seo.ts (istGruenderPfad).
const GRUENDER_EINTRAEGE: SeoSeite[] = (["de", "en"] as const).map((sp) => ({
  ...serioesEintrag(GRUENDER_SEITE[sp], GRUENDER_KOPF[sp].krume),
  h1: `${GRUENDER_KOPF[sp].h1} — ${GRUENDER_KOPF[sp].h1b}`,
  portraet: GRUENDER_PORTRAET[sp],
}));

seoZusatzEintragen(
  [...GLOBAL_SEO_EINTRAEGE, ...SERIOES_EINTRAEGE, ...GRUENDER_EINTRAEGE],
  new Map([...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN, SERIOES_SEITE.de, SERIOES_SEITE.en, GRUENDER_SEITE.de, GRUENDER_SEITE.en].filter((g) => g.fragen.length).map((g) => [g.pfad, g.fragen.map((f) => ({ f: f.f, a: f.a }))])),
);
