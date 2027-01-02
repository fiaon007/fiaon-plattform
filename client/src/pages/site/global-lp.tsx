// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE ANZEIGEN-LANDINGPAGE (19.09.2026, E-191)
//
// Eine Seite hinter einer Anzeige. Google bewertet sie nach Relevanz,
// Transparenz und Tempo; der Mensch dahinter hat genau eine Frage — wer ist das,
// was kostet es, wie fange ich an? Darum: kein Menü, die Überschrift wiederholt
// die Suche, Vertragspartner und Registernummer stehen im Kopf. Nicht im Index
// (noindex,follow). Konto, Karten und Kapitalrahmen stehen hier bewusst NICHT im
// Blickfang — Googles Regeln für Finanzanzeigen (shared/fiaon-global-seiten/landingpages.ts).
//
// ── E-510 (13.11.2026): auf der Vorlage der Unterseiten, im Kanzlei-Ton ─────
// Aufbau nach Sprachleitfaden 7.6: Kopf (Suchwort, zwei Sätze, die eine Handlung) mit den drei Angaben „Auf einen Blick“
// → Vertrauens-Band (vier Tatsachen mit Verweis) → Leistung an Haarlinien → drei Schritte (Ihr Mandat beginnt, Gründung,
// Unterlagen — jeder mit seiner Bedingung) → Honorar (der feste Satz mit BEIDEN Teilen) → Fragen → Erstgespräch auf Wunsch
// → Schlussband (die eine dunkle Fläche) → Fuß mit dem Rollen-Satz. Feste Sätze, Schritte und Beträge kommen aus
// shared/fiaon-global-saetze.ts; hier wird keiner getippt. Kein Inline-Stil mehr — alles in styles/global-apple.css (.lp-).
// Der Kalender lädt erst auf Wunsch (wie auf den Unterseiten), die Seite bleibt damit leicht.
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, lazy, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { Fragen } from "@/components/site/Grundbau";
import GespraechKarte from "@/components/site/global-seite/GespraechKarte";
import GlobalVertrauen from "@/components/site/global/GlobalVertrauen";
// E-530 (25.11.2026): die Landingpages direkt aus ihrer Datei — nicht über das ganze Register (alle Unterseiten und Werkzeuge).
import { globalLandingpage } from "@shared/fiaon-global-seiten/landingpages";
import { GLOBAL_PFLICHTHINWEIS } from "@shared/fiaon-global";
import { globalStartPfad } from "@shared/fiaon-global-wege";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { beleg, handlung, satz, sechsSchritte, weitererSatz } from "@shared/fiaon-global-saetze";
import { GLOBAL_SEITE_WOERTER } from "@/i18n/global-seite";
import { werbeEreignis } from "@/lib/werbung";
import { Pfeil } from "@/components/site/global-seite/Pfeil";
import "@/styles/global-tokens.css";
import "@/styles/global.css";
import "@/styles/global-seiten.css";
import "@/styles/global-rahmen.css";
import "@/styles/global-apple.css";
import { FiaonWortmarke, MARKE_NAVY } from "@/components/marke/FiaonWortmarke";
import { gesetzt, ueberschrift } from "@/lib/ueberschrift";
import { nachPunkt } from "@shared/fiaon-saetze-teilen";
import "@/styles/global-rahmen-apple.css";
// 02.01.2027 (E-699): im gemeinsamen Maß der Unterseiten (id="blatt"). Keine Glasblasen und Kästen mehr, jeder Abschnitt steht offen an einer
// Haarlinie: links die Überschrift, rechts der Inhalt. Ohne Etiketten über den Überschriften, ohne Verlauf. Sätze und Beträge wie vorher.
import "@/styles/unterseiten-haus.css";
import "@/styles/global-lp.css";

const NotFound = lazy(() => import("@/pages/not-found"));

/** Die Wörter der Landingpage, die keine festen Sätze sind (die Seite gibt es nur deutsch). */
const WORT = {
  sprung: "Zum Inhalt",
  start: "FIAON Global — Startseite",
  vertragspartner: "Vertragspartner",
  honorar: "Honorar",
  zahlung: "Zahlung",
  leistungH2: "Im ersten Jahr enthalten.",
  schritteH2: "Drei Schritte. Ein Ansprechpartner.",
  mandat: "Ihr Mandat beginnt",
  honorarH2: "Honorar. Vor der Unterschrift.",
  wissenAuge: "Ihre Pflichten als Inhaber",
  fragenH2: "Fragen zur Gründung.",
  gespraechH2: "Erstgespräch",
  mehr: "Mehr zu diesem Thema:",
  rechtliches: "Rechtliches",
} as const;

/** Ein Abschnitt der Landingpage: links die Überschrift, rechts der Inhalt an Haarlinien. Der Text steht sofort da, nichts blendet ein. */
function Abschnitt({ id, h2, children }: { id?: string; h2: string; children: ReactNode }) {
  // Zwei kurze Sätze stehen in zwei Zeilen.
  const zeilen = nachPunkt(h2);
  return (
    <section id={id} className="lp-sek">
      <div className="fg-rahmen lp-sek-raster">
        <h2>{zeilen.length > 1 ? zeilen.map((z, i) => <Fragment key={z}>{i > 0 && <br />}{gesetzt(z)}</Fragment>) : ueberschrift(h2)}</h2>
        <div className="lp-sek-inhalt">{children}</div>
      </div>
    </section>
  );
}

export default function GlobalLandingPage() {
  const lp = globalLandingpage(typeof window !== "undefined" ? window.location.pathname : "");
  const [gespraechOffen, setGespraechOffen] = useState(() => typeof window !== "undefined" && window.location.hash === "#gespraech");
  // Wie die Business-Seiten: Das Dokument scrollt (styles/global-rahmen.css, fg-dokument); die Browserleiste am Handy ist hell.
  // E-533: vor dem ersten Bild (useLayoutEffect) — sonst sprang die Seite nach dem ersten Bild hoch (CLS live 0,26).
  useLayoutEffect(() => {
    document.documentElement.classList.add("fg-dokument");
    const m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const alt = m?.getAttribute("content") || "";
    m?.setAttribute("content", "#f4f8ff");
    return () => { document.documentElement.classList.remove("fg-dokument"); if (alt) m?.setAttribute("content", alt); };
  }, []);
  useEffect(() => {
    if (!lp) return;
    document.title = lp.seo.titel;
    window.scrollTo(0, 0);
  }, [lp?.pfad]);
  if (!lp) return <NotFound />;
  const u = GLOBAL_SEITE_WOERTER.de;
  // ?paket= stellt im Honorarrechner nur noch den Start-Rahmen des Reglers.
  const start = globalStartPfad(lp.paket, "de");
  const klick = () => werbeEreignis("global_beauftragen_klick", { paket: lp.paket, seite: lp.pfad });
  const glatt = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  const zumGespraech = (e: React.MouseEvent) => {
    e.preventDefault();
    setGespraechOffen(true);
    requestAnimationFrame(() => document.getElementById("gespraech")?.scrollIntoView({ behavior: glatt() }));
  };
  const zumInhalt = (e: React.MouseEvent) => { e.preventDefault(); const z = document.getElementById("inhalt"); z?.focus({ preventScroll: true }); z?.scrollIntoView(); };
  const angebot = handlung("angebot", "de");
  const gespraech = handlung("gespraech", "de");
  // Die Landingpage wirbt nur für die Gründung: die Schritte Gründung und Unterlagen (wie auf der Österreich-Seite gekürzt),
  // davor ohne Nummer „Ihr Mandat beginnt“ (Leitfaden 2.1).
  const schritte = sechsSchritte("de", "AT").schritte;
  // Pflichthinweise ohne die Zeile zu Konto und Karte — beides steht auf dieser Seite nicht.
  const hinweise = GLOBAL_PFLICHTHINWEIS.de.filter((h) => !/konto|karte/i.test(h));
  const blick: [string, string][] = [
    [WORT.vertragspartner, `${FIAON_FIRMA.name}, London · Companies House Nr. ${FIAON_FIRMA.companyNo}`],
    [WORT.honorar, beleg("honorarVorab", "de")],
    [WORT.zahlung, weitererSatz("ZAHLUNG", "de")],
  ];

  return (
    <div id="blatt" className="fg fd lp">
      <a className="gk-sprung" href="#inhalt" onClick={zumInhalt}>{WORT.sprung}</a>
      {/* ── Schlanker Kopf: Marke und die eine Handlung ───────────────────── */}
      <header className="lp-kopf">
        <div className="lp-kopf-innen">
          <a href="/" className="lp-marke" aria-label={WORT.start}>
            <FiaonWortmarke variante="global" hoehe={20} farbe={MARKE_NAVY} dekorativ />
          </a>
          <a className="fg-knopf lp-knopf" href={start} onClick={klick}>{angebot}</a>
        </div>
      </header>

      <main id="inhalt" tabIndex={-1}>
        {/* ── Kopf: das Suchwort, zwei Sätze, die Handlungen — rechts die drei Angaben, die jeder zuerst sucht ── */}
        <section className="lp-held">
          <div className="fg-rahmen lp-held-raster">
            <div>
              <h1>{gesetzt(lp.h1)}{lp.h1b && <><br />{gesetzt(lp.h1b)}</>}</h1>
              <p className="lp-vorspann">{gesetzt(lp.lead)}</p>
              <div className="fg-knoepfe">
                <a className="fg-knopf" href={start} onClick={klick}>{angebot}<Pfeil /></a>
                <a className="fg-knopf hell" href="#gespraech" onClick={zumGespraech}>{gespraech}</a>
              </div>
            </div>
            <dl className="lp-blick" aria-label={u.blick}>
              {blick.map(([name, wert]) => <div key={name}><dt>{name}</dt><dd>{gesetzt(wert)}</dd></div>)}
            </dl>
          </div>
        </section>

        {/* ── Vertrauens-Band: vier Tatsachen mit Verweis, die Presse-Zeile genau einmal ── */}
        <GlobalVertrauen sprache="de" />

        {/* ── Leistung: fünf Zeilen an Haarlinien ───────────────────────────── */}
        <Abschnitt h2={WORT.leistungH2}>
          <ul className="lp-liste">{lp.vorteile.map((v) => <li key={v}>{gesetzt(v)}</li>)}</ul>
        </Abschnitt>

        {/* ── Ablauf: Ihr Mandat beginnt, dann Gründung und Unterlagen — jeder Schritt mit seiner Bedingung ── */}
        <Abschnitt h2={WORT.schritteH2}>
          <ol className="lp-schritte">
            <li>
              <span className="nr" aria-hidden="true" />
              <div><h3>{WORT.mandat}</h3><p>{gesetzt(`${beleg("honorarVorab", "de")} ${beleg("zahlung", "de")}`)}</p></div>
            </li>
            {schritte.map((x) => (
              <li key={x.nr}>
                <span className="nr">{x.nr}</span>
                <div><h3>{x.titel}</h3><p>{gesetzt(x.satz)}</p><p className="bedingung">{gesetzt(x.bedingung)}</p></div>
              </li>
            ))}
          </ol>
        </Abschnitt>

        {/* ── Honorar: der feste Satz mit beiden Teilen (Leitfaden 7.6) ─────── */}
        <Abschnitt h2={WORT.honorarH2}>
          <p className="lp-satz">{gesetzt(weitererSatz("HONORAR-LANDINGPAGE", "de"))}</p>
          <p className="lp-klein">{gesetzt(`${weitererSatz("HONORAR-SCHLUSS", "de")} ${weitererSatz("ZAHLUNG", "de")}`)}</p>
          <div className="lp-wissen">
            <h3>{WORT.wissenAuge}</h3>
            <ol>
              {hinweise.map((h) => <li key={h.slice(0, 40)}>{gesetzt(h)}</li>)}
            </ol>
          </div>
        </Abschnitt>

        {/* ── Fragen ────────────────────────────────────────────────────────── */}
        <Abschnitt h2={WORT.fragenH2}>
          <div className="fd-fragen"><Fragen items={lp.fragen} ebene={3} /></div>
          <p className="lp-klein lp-mehr">{WORT.mehr} <a href={lp.quelle}>FIAON Global</a></p>
        </Abschnitt>

        {/* ── Erstgespräch: die Karte, der Kalender erst auf Wunsch ─────────── */}
        <Abschnitt id="gespraech" h2={WORT.gespraechH2}>
          <GespraechKarte sp="de" offen={gespraechOffen} onOeffnen={() => setGespraechOffen(true)} paket={null} />
        </Abschnitt>

        {/* ── Schlussband: die eine dunkle Fläche — ein Satz, die Handlungen ── */}
        <section className="lp-schluss">
          <div className="fg-rahmen">
            <h2>{ueberschrift(weitererSatz("SCHLUSS", "de"))}</h2>
            <div className="fg-knoepfe">
              <a className="fg-knopf" href={start} onClick={klick}>{angebot}<Pfeil /></a>
              <a className="fg-knopf hell" href="#gespraech" onClick={zumGespraech}>{gespraech}</a>
            </div>
          </div>
        </section>
      </main>

      {/* ── Fuß: nur das Nötige — Register-Zeile, Rollen-Satz, Rechtliches ──── */}
      <footer className="lp-fuss">
        <div className="fg-rahmen lp-fuss-innen">
          <div className="lp-fuss-firma">
            <p>© {new Date().getFullYear()} {FIAON_FIRMA.name} · {FIAON_FIRMA.strasse} · {FIAON_FIRMA.ortZeile} · Companies House Nr. {FIAON_FIRMA.companyNo}</p>
            <p>{gesetzt(satz("S8", "de"))}</p>
          </div>
          <nav className="lp-fuss-links" aria-label={WORT.rechtliches}>
            <a href="/">FIAON Global</a>
            {/* 19.09.2026: Rechtliches der Business-Welt — die AGB der Privatkunden-Linie gelten für FIAON Global nicht. */}
            <a href="/impressum?bereich=business">Impressum</a>
            <a href="/datenschutz?bereich=business">Datenschutz</a>
            <a href="/business/mustervertrag">Vertrag im Überblick</a>
            <a href="/business/widerrufsbelehrung">Widerrufsbelehrung</a>
            <a href="/cookie-einstellungen?bereich=business">Cookie-Einstellungen</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
