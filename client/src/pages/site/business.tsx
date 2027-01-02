// ═══════════════════════════════════════════════════════════════════════════
// fiaon.com/ — FIAON GLOBAL: DAS ALTE GEWAND MIT DEN NEUEN INHALTEN (17.11.2026)
//
// Justin (17.11.2026): „Was ist mit unserer Startseite passiert? Wir hatten da mal geile Animationen, geilen Apple-Hero …
// warum wurde das so billig geändert? Auch dass wir bei der Presse waren, kommt gar nicht zur Geltung — ich will mein altes
// Design mit allen neuen Änderungen.“ Und: „nichts soll weg, nur erweitert werden, angepasst an die Änderungen — es muss
// einfach perfekt aussehen.“
// Darum steht wieder das Gewand vom 29.10. (E-442/E-461, von Justin abgenommen) — mit den Inhalten seit E-509 (ein Mandat,
// ein Honorarrechner) und E-510 (Sprachleitfaden, sechs Schritte). Vorher→Nachher: Seit 13.11. stand hier die ruhige
// Kanzlei-Fassung (Satz statt Zahl, Haarlinien, helles Ende, ohne Instagram, Stern, Bogen und Schlussbild).
//
// ── AUFBAU (E-542, 01.12.2026: Hero „Die Überfahrt“ — Justin: „erst überzeugen, dann Preis“) ─────────────────────────
//   1  Der Hero „Die Überfahrt“ (HeldUeberfahrt): Karte, Flug, gläserne Urkunde, drei Bundesstaaten zur Wahl — KEIN Betrag,
//      keine Presse-Zeile. Die Überschrift trägt klein das Suchwort („US-Gesellschaft gründen · mit aktiver Betreuung“).
//   2  Der zweite Akt = „Ein Mandat“ (VerkaufProdukt): acht Bereiche, die Tipp-Zeile und als Bild die Urkunde, die sich zum
//      Mandat wendet (UrkundenWende) — erst hier steht das Honorar, mit dem Glanz über der Zahl und der Zeile zum
//      Erfolgshonorar. Die frühere Papier-Urkunde ist darin aufgegangen (eine Urkunde je Seite).
//   3  Auf einen Blick (AufEinenBlick): die drei Kacheln (Kapitalrahmen · das Team im Wechsel · Ihr Vertrag) mit Fußnoten und
//      die vier Antworten der 30-Sekunden-Probe — vorher unter der Glas-Bühne, nichts davon fällt weg (E-521).
//   3a Die Presse-Bühne (GlobalPresse): „Zitiert in Die Presse“ groß — die Presse-Zeile genau einmal auf der Seite
//   4  Persönlich in Miami (GlobalMiami) — die Navy-Bühne der früheren VIP-Tafel, jetzt „ab 1 Mio. US-Dollar“
//   5  Sechs Schritte (GlobalSchritte) — statt der vier Etappen
//   6  Ihr Angebot: der Honorarrechner (VerkaufKonfigurator)
//   7  Wenn die Finanzierung ausbleibt + Pflichthinweise (VerkaufGarantie) — statt des Kleingedruckten
//   8  Jahresbetreuung als Band (GlobalJahresbetreuung, „im Mandat enthalten“)
//   9  FIAON Global auf Instagram und Facebook (SozialFenster)
//  10  Ein Ansprechpartner statt acht Anlaufstellen (SternZentrale mit Ohne/Mit) + Partnersatz + „Ehrlich gesagt“
//  11  Was FIAON ist — und was nicht, darunter „Für wen“ (VerkaufRolle)
//  12  Von Europa nach Miami — und zurück (GlobalBogen)
//  13  Erstgespräch → 14 Fragen → 15 Schlussband mit Bild (GlobalSchlussBild) → Leiste am Handy
// Nicht zurück: der Vorführraum (beide Filme nennen noch „ab 2.499 Euro“, Pakete und „Kartenleiter“ — er kommt mit neuen
// Filmen wieder) und das Vertrauens-Band als eigene Zeile (seine Tatsachen stehen jetzt in der Vertrag-Kachel, die Presse
// hat ihre eigene Bühne — die Presse-Zeile steht so weiter genau einmal auf der Seite).
// Sätze: Hero, zweiter Akt, Produkt, Honorar, Honorarrechner in shared/fiaon-global-verkauf.ts (buehne, akt, produkt); feste
// Sätze in shared/fiaon-global-saetze.ts; die Wörter der Urkunde und der Karte in shared/fiaon-global-ueberfahrt.ts; die Sätze
// der zurückgeholten Abschnitte in i18n/global.ts (GLOBAL_START_WOERTER). Jeder Betrag aus SAETZE_BETRAEGE.
// Bis E-542 stand hier die Glas-Bühne (HeroGlas, E-442) mit dem Honorar als Blickfang im ersten Bild.
// ═══════════════════════════════════════════════════════════════════════════
import { nachSatzzeichen } from "@shared/fiaon-saetze-teilen";
import { Suspense, lazy, memo, useEffect, useRef, useState, type ReactNode } from "react";
import { GlobalHuelle as Dunkel, Fragen } from "@/components/site/Grundbau";
import GlobalGespraech from "@/components/site/GlobalGespraech";
import { useWoerter, useSprache } from "@/i18n/sprache";
import { GLOBAL_WOERTER, GLOBAL_BUEHNE_WOERTER, GLOBAL_START_WOERTER } from "@/i18n/global";
import { GLOBAL_KAPITAL_FREI, GLOBAL_PFLICHTHINWEIS, GLOBAL_INKLUSIVE } from "@shared/fiaon-global";
import { werbeEreignis } from "@/lib/werbung";
import HeldUeberfahrt from "@/components/site/global/ueberfahrt/HeldUeberfahrt";
import { MandatStill, type MandatTexte } from "@/components/site/global/ueberfahrt/Mandat";
import { TippZeile } from "@/components/site/global/ueberfahrt/TippZeile";
import AufEinenBlick from "@/components/site/global/AufEinenBlick";
import type { KartenStaat } from "@/components/site/global/karte/daten";
import GlobalPresse from "@/components/site/global/GlobalPresse";
import GlobalMiami from "@/components/site/global/GlobalMiami";
import SternZentrale from "@/components/site/global/SternZentrale";
import SternFaeden from "@/components/site/global/stern/SternFaeden";
import GlobalBogen from "@/components/site/global/GlobalBogen";
import ErdeBogen from "@/components/site/global/bogen/ErdeBogen";
import GlobalSchlussBild from "@/components/site/global/GlobalSchlussBild";
// E-530 Korb A Teil 2 (25.11.2026, A7a): „Nach Thema“ — zwölf Fachseiten mit eigenem Ankertext, nur auf / und /en.
import GlobalThemen from "@/components/site/global/GlobalThemen";
import HandyLeiste from "@/components/site/global/HandyLeiste";
import { START_THEMEN_SICHTBAR } from "@shared/fiaon-global-seiten/startseite-themen";
import GlobalJahresbetreuung from "@/components/site/GlobalJahresbetreuung";
import { SozialFenster } from "@/components/site/sozial/SozialFenster";
import GlobalSchritte from "@/components/site/global/GlobalSchritte";
import { VerkaufProdukt, VerkaufGarantie, VerkaufRolle } from "@/components/site/global/VerkaufProdukt";
import VerkaufKonfigurator, { VerkaufKonfigLead } from "@/components/site/global/VerkaufKonfigurator";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
// E-698 (01.01.2027): die feine Fassung als Vorschau (?ansicht=fein) und ihre Satzregel.
import { HausAnsicht, feineAnsichtGewuenscht, useHaus } from "@/components/site/global/hausansicht";
import { haussatz } from "@/components/site/global/haussatz";
import { HAUS_SAETZE } from "@/i18n/startseite-haus";
import { ankerAnsteuern } from "@/components/site/global/anker";
import { Fehlergrenze } from "@/components/site/global/Fehlergrenze";
// E-635 (23.12.2026): der Banner der Leistungen unter der Bühne (Justin: Banner 1, im Gewand der Startseite).
import LeistungsBanner from "@/components/felder/Banner";
import { FeldWelt, feldWelt } from "@/components/felder/welt";
import { schmuckLaden } from "@/components/site/global/schmuck-laden";
import { sauber } from "@/components/site/global/VerkaufSatz";
import Auge from "@/components/site/global/Auge";
import { BUSINESS_START } from "@shared/fiaon-business-grenze";
import { VERKAUF_TEXTE, VERKAUF_PREISE, verkaufEur } from "@shared/fiaon-global-verkauf";
import { SAETZE_BETRAEGE, vertrauensBand } from "@shared/fiaon-global-saetze";
// Kopf der Seite /business/privatpersonen: aus dem Registereintrag — eine Quelle für Titel, Beschreibung, H1 und Einleitung.
import { PRIVAT_SEITE } from "@shared/fiaon-global-seiten/privat";
import { PRIVAT_SEITE_EN } from "@shared/fiaon-global-seiten/en/privat";
import "@/styles/global.css";
import "@/styles/global-grafik.css";
import "@/styles/global-apple.css";
import "@/styles/global-verkauf.css";
import "@/styles/global-startseite.css";
// Zuletzt: Maßblatt und Szenen der feinen Fassung. Beide wirken nur unter id="haus" (E-698).
import "@/styles/startseite-haus.css";
import "@/styles/startseite-szenen.css";

// Der zweite Akt (die Urkunde, die sich zum Mandat wendet) bringt den Überfahrt-Kern mit — darum ein eigener Bündel-Teil
// (D11). Er lädt sofort im Hintergrund; bis dahin hält ein Platzhalter in derselben Größe den Raum (kein Verrutschen).
const ladeWende = () => schmuckLaden("UrkundenWende", () => import("@/components/site/global/ueberfahrt/UrkundenWende"));
const WendeKlassisch = lazy(() => ladeWende().then((m) => ({ default: m.UrkundenWende })));
/** Feine Fassung (E-698): wendet sich erst, wenn sie ganz im Bild steht; das Honorar steht sofort scharf da. */
const WendeFein = lazy(() => schmuckLaden("MandatWende", () => import("@/components/site/global/ueberfahrt/MandatWende")).then((m) => ({ default: m.MandatWende })));
function UrkundenWende(p: { staat: KartenStaat; sprache: "de" | "en"; m: MandatTexte }) {
  return useHaus() ? <WendeFein {...p} /> : <WendeKlassisch {...p} />;
}
function WendePlatzhalter() {
  const karte = <div className="ue-akt-karte" aria-hidden="true"><div className="ue-akt-buehne" /><div className="ue-wende" style={{ height: 52 }} /></div>;
  return useHaus() ? <div className="hs-halt">{karte}</div> : karte;
}
/** Die Sätze eines Textes (getrennt an „Punkt Leerzeichen“) — die Unterzeile des Heros steht am Rechner Satz für Satz. */
const saetzeVon = nachSatzzeichen;

function Winkel({ offen }: { offen: boolean }) {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: offen ? "rotate(180deg)" : undefined, transition: "transform var(--hs-winkel, .25s)" }}><path d="m6 9 6 6 6-6" /></svg>;
}
const Pfeil = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Ein Abschnitt, der einmal `data-an` bekommt, wenn er ins Bild kommt (Glanz der H2 einmal, Grafiken). */
function Sek({ id, className, titelId, children }: { id?: string; className: string; titelId?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEinmalSichtbar(ref, 0, "0px 0px -25% 0px");
  return <section ref={ref} id={id} className={className} aria-labelledby={titelId} style={id ? { scrollMarginTop: 72 } : undefined}>{children}</section>;
}

/** Feine Fassung: „Für wen“, „Wie begleitet FIAON die Finanzierung“, „Kosten Kreditkarten zusätzlich“, „Wer klärt Rechts- und Steuerfragen“. */
const FRAGEN_VORN: readonly number[] = [4, 2, 5, 6];

/** Abschnitte, die nur von Sprache, Zielgruppe und Fassung abhängen (`von`). Wählt jemand einen Bundesstaat oder klappt die Fragen auf, lässt React
    sie in Ruhe (E-698). Vorher rechnete bei jedem Klick die ganze Seite neu, genau in dem Moment, in dem der Flug beginnt. */
const Fest = memo(function Fest({ children }: { von: string; children: ReactNode }) { return <>{children}</>; }, (a, b) => a.von === b.von);

// ── ZWEI STARTSEITEN, EIN AUFBAU (19.09.2026, E-196) ─────────────────────────
// /business/privatpersonen zeigt dieselbe Seite mit eigenem Kopf (aus dem Registereintrag) und eigener Augenzeile.
// Seit E-509 schließt jeder als Person ab (Vertrag der Fassung C) — die beiden Seiten unterscheiden sich nur im Kopf.
export default function Business() {
  return <BusinessSeite zielgruppe="unternehmen" />;
}

export function BusinessSeite({ zielgruppe = "unternehmen" }: { zielgruppe?: "unternehmen" | "privat" }) {
  const [haus] = useState(feineAnsichtGewuenscht);
  /** Auf der feinen Fassung nach der Satzregel der Startseite gesetzt, sonst der Text, wie er in der Quelle steht. */
  const setze = <T,>(x: T): T => (haus ? haussatz(x) : x);
  const basis = setze(useWoerter(GLOBAL_WOERTER));
  const privat = zielgruppe === "privat";
  const t = privat ? { ...basis, ...basis.privat } : basis;
  const sprache = useSprache();
  const s = sprache === "en" ? "en" : "de";
  /** Wörter, die es nur auf der feinen Startseite gibt. */
  const eigen = haus ? HAUS_SAETZE[s].worte : null;
  const V = setze(VERKAUF_TEXTE[s]);
  // 29.10.2026 (E-461): Die Übersicht ist die Startseite fiaon.com/ (und /en) — vorher /business.
  const seitePfad = privat ? (s === "en" ? "/en/business/private-individuals" : "/business/privatpersonen") : BUSINESS_START[s];
  const preis = verkaufEur(VERKAUF_PREISE.gruendungCents, s);
  // Der Kopf: auf der Startseite aus VERKAUF_TEXTE (Bühne und Kopf für Suchmaschinen), auf /business/privatpersonen aus dem
  // Registereintrag der Seite — dort stehen Titel, Beschreibung, H1 und Einleitung für Vorab-HTML und Seite an EINER Stelle.
  const eintrag = s === "en" ? PRIVAT_SEITE_EN : PRIVAT_SEITE;
  // E-542: Auf der Startseite steht das Suchwort klein IN der Überschrift (h1a), darunter die zwei Zeilen der Überfahrt; auf
  // /business/privatpersonen trägt die Überschrift aus dem Registereintrag das Suchwort selbst, die Augenzeile steht darüber.
  const kopf = privat
    ? { titel: eintrag.seo.titel, beschreibung: eintrag.seo.beschreibung, auge: basis.privat.auge, augeOrt: undefined, titelAuge: undefined, zeile1: eintrag.h1, zeile2: eintrag.h1b ?? "", lead: eintrag.lead }
    : { titel: V.seo.titel, beschreibung: V.seo.beschreibung, auge: V.buehne.auge, augeOrt: V.buehne.augeOrt, titelAuge: V.buehne.h1a, zeile1: V.buehne.h1b, zeile2: V.buehne.h1c, lead: V.buehne.lead,
      // Feine Fassung (E-700): In der Hauptüberschrift steht, was FIAON ist, darüber das Suchwort zur Gründung. Dieselben Wörter, die zwei kleinen Zeilen getauscht.
      ...(haus && { auge: V.buehne.h1a.split(" · ")[0], augeOrt: V.buehne.h1a.split(" · ")[1], titelAuge: `${V.buehne.auge} · ${V.buehne.augeOrt}` }) };

  // Der Bundesstaat, den der Klient auf der Karte gewählt hat (die Seite wählt nie selbst — null bis zur Wahl). Er steht als
  // Thema im Gespräch schon da (D6); „Prüfung starten“ führt für jeden Staat in dieselbe Prüfung (E-679). Nachtrag 1 (03.12.2026): Das Thema setzt schon die Wahl selbst — so stimmt es für jeden Weg zum Gespräch
  // (bis dahin kam der Staat über „Gespräch vereinbaren“ gar nicht an, und nach einer neuen Wahl stand noch der alte da).
  const [staat, setStaat] = useState<KartenStaat | null>(null);
  const [thema, setThema] = useState<string | null>(null);
  const [alleFragen, setAlleFragen] = useState(false);
  const fragenRestRef = useRef<HTMLDivElement>(null);
  const glatt = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;

  useEffect(() => {
    // Wer mit #gespraech oder #konfigurator ankommt (alte Links auf #pakete landen beim Honorarrechner), landet dort —
    // und bleibt dort, auch wenn Stilblatt oder Schrift erst danach eintreffen (anker.ts). Alte Anker der Abschnitte, die es
    // nicht mehr gibt (#pakete), führen zum Honorarrechner; #leistungen, #bogen und #jahresbetreuung gibt es seit 17.11. wieder.
    const alt: Record<string, string> = { "#pakete": "#konfigurator" };
    return ankerAnsteuern(alt[window.location.hash] ?? window.location.hash);
  }, []);

  // Die zugeklappten Fragen sind für Tab und Screenreader aus (inert), solange sie zu sind (per Ref: React 18/19 lesen inert verschieden).
  useEffect(() => { fragenRestRef.current?.toggleAttribute("inert", !alleFragen); }, [alleFragen]);

  const zumGespraech = () => document.getElementById("gespraech")?.scrollIntoView({ behavior: glatt() });
  const zumKonfigurator = (ort: string) => () => {
    werbeEreignis("global_beauftragen_klick", { seite: seitePfad, ort });
    document.getElementById("konfigurator")?.scrollIntoView({ behavior: glatt() });
  };
  // Der Hauptknopf des Heros führt für jeden Bundesstaat in denselben Weg: Honorarrechner, dann die geführte Prüfung. Dort wählt der
  // Klient Delaware, Florida oder Wyoming selbst (E-679; vorher ging es mit Florida und Wyoming zum Gespräch).
  const heldAngebot = zumKonfigurator("buehne");

  // Die Fragen stehen im Wörterbuch (i18n/global.ts) — dieselbe Liste, aus der das FAQ-Markup für Suchmaschinen entsteht.
  // Sichtbar sind die ersten fünf: die vier Fragen der 30-Sekunden-Probe und „Für wen passt das Mandat nicht?“.
  const fragen = basis.fragen.map((x) => ({ f: x.f, a: sauber(x.a) })); // Beträge und „US-…“ reißen am Zeilenende nicht auseinander
  // Feine Fassung: sichtbar sind die vier, auf die die Seite darüber noch keine ganze Antwort gab; alle zehn bleiben im Dokument.
  const fragenZuerst = haus ? FRAGEN_VORN.flatMap((i) => fragen[i] ?? []) : fragen.slice(0, 5);
  const fragenRest = haus ? fragen.filter((_, i) => !FRAGEN_VORN.includes(i)) : fragen.slice(5);

  // Die Spanne des Kapitalrahmens aus der Preisquelle — sie steht nie ohne ihren Satz (S9 und der Miami-Satz).
  const rahmenSpanne = SAETZE_BETRAEGE[s].rahmen;
  // 19.09.2026 (Justin): Das Kapital ist nicht an die USA gebunden — der Hinweis steht am Kapitalrahmen der Bühne (eine Quelle).
  const frei = setze(GLOBAL_KAPITAL_FREI[s]);
  // Die Sätze der zurückgeholten Abschnitte (17.11.2026) und die Wörter der Karte „Der Bogen“.
  const st = setze(GLOBAL_START_WOERTER[s]);
  const buehne = setze(GLOBAL_BUEHNE_WOERTER[s]);
  // Die Vertrag-Kachel: die nachprüfbaren Tatsachen des Vertrauens-Bands außer der Presse-Zeile (die hat ihre eigene Bühne).
  const band = setze(vertrauensBand(s));
  const vertragZeilen = band.filter((z) => z.art !== "presse").map((z) => (
    z.art === "register" ? { text: z.text, href: z.adresse ?? undefined, extern: true }
      : z.art === "vertrag" ? { text: z.text, href: z.adresse ?? undefined }
        : { text: z.text }
  ));

  // Das Mandat im zweiten Akt: jeder Betrag aus SAETZE_BETRAEGE, unter der Zahl immer die Zeile zum Erfolgshonorar.
  const mandat: MandatTexte = {
    kopf: V.akt.kopf, marke: V.akt.marke, label: V.buehne.label, betrag: SAETZE_BETRAEGE[s].honorarAuftrag, honorarZeile: V.buehne.honorarZeile,
    posten: [
      { name: V.akt.fastTrack, betrag: SAETZE_BETRAEGE[s].fastTrack, was: V.akt.fastTrackWas },
      { name: V.akt.jahr, betrag: SAETZE_BETRAEGE[s].jahresbetreuung, was: V.akt.jahrWas },
    ],
    linkName: V.vertrag.linkName, linkZiel: band.find((z) => z.art === "vertrag")?.adresse ?? (s === "en" ? "/en/business/mustervertrag" : "/business/mustervertrag"),
    schalter: { name: V.akt.seiteName, vorne: V.akt.vorne, hinten: V.akt.hinten },
  };

  const fest = `${zielgruppe} ${s} ${haus}`;
  return (
    <HausAnsicht.Provider value={haus}>
    <Dunkel seite="business" haus={haus} titel={kopf.titel} beschreibung={kopf.beschreibung}>
      <div className="fg fg-neu">
        {/* ── 1 Der Hero „Die Überfahrt“ (E-542): kein Betrag, keine Presse-Zeile — der Klient wählt den Bundesstaat ── */}
        <HeldUeberfahrt sprache={s} wahl={staat} onWahl={(k, name) => { setStaat(k); setThema(V.buehne.themaStaat(name)); }}
          onAngebot={heldAngebot} onGespraech={zumGespraech} weiterZiel="produkt" t={{
            auge: kopf.auge, augeOrt: kopf.augeOrt, titelAuge: kopf.titelAuge, zeile1: kopf.zeile1, zeile2: kopf.zeile2,
            unter: saetzeVon(kopf.lead).map((x) => sauber(x)),
            knopfAngebot: V.buehne.knopf, knopfGespraech: V.buehne.knopfGespraech,
            wahlName: V.buehne.wahlName, gewaehlt: V.buehne.gewaehlt, weiter: st.weiter,
          }} />

        {/* ── 1a Der Banner „Die Tafel“ (E-635): alle Leistungen der internationalen Unternehmensberatung auf einer Glas-Karte —
               nur auf der Startseite, nicht auf /business/privatpersonen. Fällt er aus, fehlt er still (die Seite bleibt ganz). ── */}
        {!privat && <Fehlergrenze ersatz={null}><Fest von={fest}><FeldWelt.Provider value={feldWelt(s)}><LeistungsBanner /></FeldWelt.Provider></Fest></Fehlergrenze>}

        {/* ── 2 Der zweite Akt = „Ein Mandat“: acht Bereiche, die Tipp-Zeile (E-442) und die Urkunde, die sich zum Mandat
               wendet — erst hier das Honorar (mit Glanz über der Zahl und der Zeile zum Erfolgshonorar) ── */}
        <VerkaufProdukt sprache={s} onKonfigurator={zumKonfigurator("produkt")}
          tipp={privat ? undefined : <TippZeile saetze={st.wechsel} startbereit />}
          bild={
            // Kommt der Teil nie an, steht das Mandat als ruhige Karte da — nie eine weiße Seite und nie ein Abschnitt ohne Honorar.
            <Fehlergrenze ersatz={<MandatStill m={mandat} />}>
              <Suspense fallback={<WendePlatzhalter />}>
                <UrkundenWende staat={staat ?? "delaware"} sprache={s} m={mandat} />
              </Suspense>
            </Fehlergrenze>
          } />

        <Fest von={fest}>
        {/* ── 3 Auf einen Blick: die drei Kacheln (Kapitalrahmen · das Team im Wechsel · Ihr Vertrag) mit Fußnoten und die vier
               Antworten der 30-Sekunden-Probe — vorher unter der Glas-Bühne ── */}
        <AufEinenBlick en={s === "en"} onGespraech={zumGespraech} t={{
          kapitalTitel: V.buehne.kapitalTitel, kapitalWert: rahmenSpanne, kapitalSatz: V.buehne.kapitalSatz,
          kapitalFrei: frei.kurz, fussnoteNr: 1, fussnote: `${frei.satz} ${frei.steuer}`,
          personTitel: st.personTitel, teamTitel: st.teamTitel, teamHinweis: st.teamHinweis, teamAnhalten: st.teamAnhalten, teamFortsetzen: st.teamFortsetzen,
          knopfGespraech: V.buehne.knopfGespraech, vertragTitel: st.vertragTitel, vertrag: vertragZeilen, blickName: V.blick.titel, blick: V.blick.punkte,
          // Feine Fassung: Hier steht nur die Bedingung; der ganze Satz über Europa steht einmal, beim Bogen.
          ...(eigen && { fussnote: `${eigen.fussnoteRahmen} ${frei.steuer}` }),
        }} />

        {/* ── 3a Die Presse-Bühne (17.11.2026): „Zitiert in Die Presse“ — die Presse-Zeile genau einmal auf der Seite ── */}
        <GlobalPresse sprache={s} />

        {/* ── 4 Persönlich in Miami — die Navy-Bühne der früheren VIP-Tafel ── */}
        <GlobalMiami w={st.miami} onGespraech={zumGespraech} />

        {/* ── 5 Sechs Schritte, jeder mit seiner Bedingung ── */}
        <GlobalSchritte sprache={s} mehr={V.ablauf.mehr} />

        {/* ── 6 Ihr Angebot: der Honorarrechner ── */}
        <Sek className="fg-sek vk-konfig-sek" titelId="vk-konfig-titel">
          <div className="fg-rahmen">
            <div className="fg-kopf">
              <div><Auge>{V.konfig.auge}</Auge><h2 className="fg-h2" id="vk-konfig-titel">{V.konfig.h2a} <em>{V.konfig.h2b}</em></h2></div>
              <VerkaufKonfigLead sprache={s} />
            </div>
            <VerkaufKonfigurator sprache={s} />
          </div>
        </Sek>

        {/* ── 7 Wenn die Finanzierung ausbleibt — und darunter „Was Sie vor dem Mandat wissen müssen“ (immer offen) ── */}
        <VerkaufGarantie sprache={s}>
          <div className="vk-wissen">
            <h2 id="vk-wissen-titel">{t.wissenTitel}</h2>
            <ul>{GLOBAL_PFLICHTHINWEIS[s].map((x, i) => <li key={x} style={{ ["--i" as string]: String(i) }}>{sauber(x)}</li>)}</ul>
          </div>
        </VerkaufGarantie>

        {/* ── 8 Jahresbetreuung als Band (trägt id="jahresbetreuung" selbst) — „im Mandat enthalten“ statt „Paket“.
               Ein eigener Rahmen: Die Jahreslinie folgt dem Bundesstaat, den der Klient oben gewählt hat ── */}
        </Fest>
        <Fest von={`${fest} ${staat}`}>
        <GlobalJahresbetreuung sprache={s} groesse="band" startPfad="#konfigurator" knopf={st.jbKnopf} so={st.jbSo}
          ueber={{ zeitleiste: st.jbZeit, lead: st.jbLead }} staat={staat ?? undefined} />
        </Fest>
        <Fest von={fest}>

        {/* ── 9 FIAON Global auf Instagram und Facebook (E-296): nur Beiträge von FIAON Global ── */}
        <SozialFenster aussehen="kanzlei" marke="global" />

        {/* ── 10 Ein Ansprechpartner statt acht Anlaufstellen — die Schaltzentrale mit „Ohne / Mit FIAON Global“ ── */}
        <Sek id="leistungen" className="fg-sek fg-stern-sek">
          <div className="fg-rahmen">
            <div className="fg-kopf mitte">
              <div><Auge>{st.vsAuge}</Auge><h2 className="fg-h2">{st.vsH2}</h2></div>
            </div>
            {haus
              ? <SternFaeden knoten={st.sternKnoten} ohne={st.ohne} schalter={st.sternSchalter} mitte={st.sternMitte} sie={st.sternSie} legende={st.sternLegende}
              label={st.sternLabel} inklusive={GLOBAL_INKLUSIVE[s]} begriffe={[]} />
              : <SternZentrale knoten={st.sternKnoten} ohne={st.ohne} schalter={st.sternSchalter} mitte={st.sternMitte} sie={st.sternSie} legende={st.sternLegende}
              label={st.sternLabel} inklusive={GLOBAL_INKLUSIVE[s]} begriffe={[]} />}
            <div className="fg-stern-unter">
              {!haus && <p className="fg-stern-partner">{sauber(V.partnerSatz)}</p>}
              <p className="fg-ehrlich-zeile">{!haus && <><b>{st.ehrlichTitel}:</b>{" "}</>}{st.ehrlichText}{" "}
                <a href={st.vergleichPfad}>{st.ehrlichLink}<Pfeil /></a></p>
            </div>
          </div>
        </Sek>

        {/* ── 11 Was FIAON ist — und was nicht; darunter „Für wen“ ── */}
        {/* Feine Fassung (E-698): „Für wen“ steht einmal in der Leistungstafel; dieselben Verweise wie hier trägt der Fuß. */}
        <VerkaufRolle sprache={s}>
          {!haus && <div id="fuer-wen" className="fg-fuer-chips" style={{ scrollMarginTop: 96 }}>
            <span>{t.fuerKurz}</span>
            <ul>
              {t.fuerChips.map((c) => <li key={c.text}>{c.pfad ? <a href={c.pfad}>{c.text}</a> : <span>{c.text}</span>}</li>)}
            </ul>
          </div>}
        </VerkaufRolle>

        {/* ── 12 Der Bogen: Europa → Miami → sechs Schritte → Mittel auch zurück nach Europa ── */}
        <Sek id="bogen" className="fg-sek stein fg-bogen-sek">
          <div className="fg-rahmen fg-bogen-raster">
            <div className="fg-bogen-text">
              <Auge>{st.bogenAuge}</Auge>
              <h2 className="fg-h2">{st.bogenH2a} <em>{st.bogenH2b}</em></h2>
              <p className="fg-lead">{sauber(st.bogenLead)}</p>
              <dl className="fg-bogen-punkte">
                {/* Feine Fassung: ohne den Punkt „Sechs Schritte, ein Ansprechpartner“; beides steht schon weiter oben. */}
                {st.bogenPunkte.map((p, i) => (haus && i === 1 ? null : (
                  <div key={p.titel}><i aria-hidden="true">{["I", "II", "III"][i]}</i><dt>{p.titel}</dt><dd>{sauber(p.text)}</dd></div>
                )))}
              </dl>
              {/* Das Erstgespräch ist der nächste Abschnitt: Die feine Fassung braucht hier keinen Knopf dorthin. */}
              {!haus && <div className="fg-knoepfe">
                <button type="button" className="fg-knopf" onClick={zumGespraech}>{st.bogenKnopf}<Pfeil /></button>
              </div>}
            </div>
            <div className="fg-bogen-bild">{haus ? <ErdeBogen w={buehne} bild={eigen?.erde} /> : <GlobalBogen w={buehne} etappen={buehne.bogenEtappenKurz} />}</div>
          </div>
        </Sek>

        {/* ── 12a Nach Thema (E-530 Korb A Teil 2): zwölf Fachseiten mit eigenem Ankertext — nur auf der Startseite ── */}
        {START_THEMEN_SICHTBAR && !privat && <GlobalThemen sprache={s} />}
        </Fest>

        {/* ── 13 Erstgespräch ── */}
        <Sek id="gespraech" className="fg-sek fg-gespraech-sek" titelId="fg-gespraech-titel">
          <div className="fg-rahmen">
            <div className="fg-kopf">
              <div><Auge>{t.gespraechAuge}</Auge><h2 className="fg-h2" id="fg-gespraech-titel">{t.gespraechH2}</h2></div>
            </div>
            <GlobalGespraech paket={null} thema={thema} punkte={false} />
          </div>
        </Sek>

        {/* ── 14 Fragen: fünf sichtbar, die übrigen im DOM hinter dem Knopf ── */}
        <Sek id="fragen" className="fg-sek stein" titelId="fg-fragen-titel">
          <div className="fg-rahmen fg-fragen">
            <div className="fg-fragen-kopf">
              <Auge>{t.fragenAuge}</Auge>
              <h2 className="fg-h2" id="fg-fragen-titel">{t.fragenH2}</h2>
              <a className="fg-fragen-alle" href={s === "en" ? "/en/business/faq" : "/business/fragen"}>{haus ? <span>{sauber(t.fragenAlle)}</span> : t.fragenAlle}<Pfeil /></a>
            </div>
            <div className="fg-fragen-liste">
              <Fragen items={fragenZuerst} start={null} />
              {fragenRest.length > 0 && (
                <>
                  <div id="fg-fragen-rest" ref={fragenRestRef} className={`fg-fragen-rest${alleFragen ? " auf" : ""}`}>
                    <div><Fragen items={fragenRest} start={null} /></div>
                  </div>
                  <button type="button" className="fg-tarif-mehr fg-fragen-mehr" aria-expanded={alleFragen} aria-controls="fg-fragen-rest" onClick={() => setAlleFragen(!alleFragen)}>
                    {alleFragen ? t.wenigerLeistungen : t.fragenAlleZahl(fragen.length)}<Winkel offen={alleFragen} />
                  </button>
                </>
              )}
            </div>
            {/* Feine Fassung (E-700): die Hauptseiten mit klaren Worten. Am Rechner im freien Platz links neben den Fragen, am Telefon darunter. */}
            {eigen && (
              <nav className="hsk-nachlesen" aria-labelledby="hsk-nachlesen-titel">
                <h3 id="hsk-nachlesen-titel">{eigen.nachlesen.titel}</h3>
                <ul>{eigen.nachlesen.ziele.map(([pfad, text]) => <li key={pfad}><a href={pfad}><span>{sauber(text)}</span></a></li>)}</ul>
              </nav>
            )}
          </div>
        </Sek>

        {/* ── 15 Schlussband mit Bild (Szene mit KI erstellt — der Nachweis steht am Bild) ── */}
        <section className="fg-schluss mit-bild" aria-labelledby="fg-schluss-titel">
          <GlobalSchlussBild nachweis={t.szeneKi} sprache={s} />
          <div className="fg-rahmen">
            <div className="fg-schluss-text">
              <h2 className="fg-h2" id="fg-schluss-titel">{t.schlussA}<em>{t.schlussB}</em></h2>
              <div className="fg-knoepfe">
                <button type="button" className="fg-knopf" onClick={zumKonfigurator("schluss")}>{V.buehne.knopf}<Pfeil /></button>
                <button type="button" className="fg-knopf hell" onClick={zumGespraech}>{V.buehne.knopfGespraech}</button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Leiste am Handy: ein Weg zum Angebot, einer zum Gespräch — dieselben zwei Namen wie überall ── */}
        <HandyLeiste haus={haus} gespraech={V.leiste.gespraech} angebot={V.leiste.zusammenstellen(preis)} onGespraech={zumGespraech} onAngebot={zumKonfigurator("leiste")} />
      </div>
    </Dunkel>
    </HausAnsicht.Provider>
  );
}
