// ═══════════════════════════════════════════════════════════════════════════
// DER KOPF DER PRIVAT-SEITEN (E-699, 01.01.2027)
//
// Dieselbe Linie wie auf FIAON Global (Justins Wahl vom 25.11.2026: „Linie · ein Menü“): Marke links, rechts Login, „Konto eröffnen“ und
// das Menü. Vorher schwebte hier eine Milchglas-Pille, die sich zur Maus neigte, mit Verlaufs-Schrift und einem Menü beim Überfahren.
// Kein Ziel fällt weg: Alle Punkte stehen im Menüblatt, am Rechner und am Telefon in derselben Ordnung (E-289: erst die zwei Wege,
// Privatkunden und Unternehmen, dann Verstehen, Hilfe, Über FIAON). Die Sprache steht ganz oben (Justin, 02.09.2026).
// Auf dunklen Seiten (grund="dunkel") ist die Linie nachtblau, auf hellen Seiten hell.
// Stil: styles/privat-rahmen.css
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import KarrierePopup from "@/components/site/KarrierePopup";
import { KontoWahl } from "@/components/site/privat/KontoWahl";
import { useWeichen } from "@/components/site/privat/rollen";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { useSprache, inSprache } from "@/i18n/sprache";
import { UI } from "@shared/fiaon-sprache";
import { schwesterPfad } from "@shared/fiaon-seo-browser/schwester";
import { globalMenue } from "@shared/fiaon-global-menue";
import { PRIVAT_START } from "@shared/fiaon-business-grenze";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-rahmen.css";

interface Eintrag { href: string; label: string; text?: string; key: string }
interface Gruppe { titel: string; zusatz?: string; gross?: boolean; eintraege: Eintrag[] }

const global = (pfade: string[]): Eintrag[] => globalMenue().flatMap((m) => m.eintraege)
  .filter((e) => pfade.includes(e.pfad)).sort((a, b) => pfade.indexOf(a.pfad) - pfade.indexOf(b.pfad))
  .map((e) => ({ href: e.pfad, label: e.titel, text: e.text, key: e.pfad }));

function gruppen(en: boolean): Gruppe[] {
  const zu = (p: string) => inSprache(p, en ? "en" : "de");
  if (en) return [
    { titel: "For individuals", gross: true, eintraege: [
      { href: zu("/privatkunden"), label: "Personal", text: "Plans, process, pricing", key: "privatkunden" },
      { href: zu("/bonitaetsauskunft-beantragen"), label: "Credit report", text: "Your report, obtained and explained by FIAON", key: "bonitaetsauskunft" },
      { href: zu("/werkzeuge/eintrag-pruefen"), label: "Check an entry", text: "Five questions: can your entry be challenged?", key: "werkzeuge" },
    ] },
    { titel: "For companies", zusatz: "FIAON Global", gross: true, eintraege: [
      { href: "/en", label: "FIAON Global", text: "US company, banking and capital from one source", key: "business" },
    ] },
    { titel: "Learn", eintraege: [
      { href: PRIVAT_START.en, label: "Home", key: "startseite" },
      { href: zu("/was-ist-fiaon"), label: "What is FIAON", key: "was-ist-fiaon" },
      { href: zu("/ratgeber"), label: "Guides", key: "ratgeber" },
      { href: zu("/kontakt"), label: "Contact & support", key: "kontakt" },
    ] },
    { titel: "About FIAON", eintraege: [
      { href: zu("/team"), label: "Team", key: "team" },
      { href: zu("/karriere"), label: "Careers", key: "karriere" },
      { href: zu("/partner"), label: "Partners", key: "partner" },
      { href: "/en/business/press", label: "Press", key: "presse" },
      { href: "/investoren", label: "Investors", key: "investoren" },
      { href: zu("/datenraum"), label: "Data room", key: "datenraum" },
    ] },
  ];
  return [
    { titel: "Für Privatkunden", gross: true, eintraege: [
      { href: "/privatkunden", label: "Privatkunden", text: "Pakete, Ablauf, Preise", key: "privatkunden" },
      { href: "/bonitaetsauskunft", label: "Bonitätsauskunft", text: "Ihre Bonität aus Sicht einer Bank – DE, AT, CH", key: "bonitaetsauskunft" },
      { href: "/werkzeuge/eintrag-pruefen", label: "Eintrag prüfen", text: "Fünf Fragen – ist Ihr Eintrag angreifbar?", key: "werkzeuge" },
      { href: "/termin", label: "Startgespräch buchen", text: "15 Minuten, ein Mensch – kostenlos", key: "termin" },
    ] },
    { titel: "Für Unternehmen", zusatz: "FIAON Global", gross: true, eintraege: [
      // E-509 (12.11.2026): EIN Produkt statt vier Pakete — der letzte Punkt führt zum Konfigurator.
      { href: "/", label: "Übersicht und Preis", text: "US-Gesellschaft mit aktiver Betreuung", key: "business" },
      ...global(["/business/us-firmengruendung", "/business/firmenkarten-kapital", "/business/start"]),
    ] },
    { titel: "Verstehen", eintraege: [
      { href: PRIVAT_START.de, label: "Startseite", key: "startseite" },
      { href: "/was-ist-fiaon", label: "Was ist FIAON", key: "was-ist-fiaon" },
      { href: "/ratgeber", label: "Ratgeber", key: "ratgeber" },
      { href: "/vergleich", label: "Vergleich", key: "vergleich" },
    ] },
    { titel: "Hilfe", eintraege: [
      { href: "/hilfe", label: "Hilfe-Center", key: "hilfe" },
      { href: "/kontakt", label: "Kontakt & Support", key: "kontakt" },
      { href: "/status", label: "Status", key: "status" },
      { href: "/transparenz", label: "Transparenz", key: "transparenz" },
    ] },
    { titel: "Über FIAON", eintraege: [
      { href: "/ueber-uns", label: "Über uns", key: "ueber-uns" },
      { href: "/team", label: "Team", key: "team" },
      { href: "/karriere", label: "Karriere", key: "karriere" },
      { href: "/partner", label: "Partner", key: "partner" },
      { href: "/business/presse", label: "Presse", key: "presse" },
      { href: "/investoren", label: "Investoren", key: "investoren" },
      { href: "/datenraum", label: "Datenraum", key: "datenraum" },
    ] },
  ];
}

const FOKUS = 'a[href], button:not([disabled])';

export default function PrivatKopf({ activePage = "startseite", grund = "hell" }: { activePage?: string; grund?: "hell" | "dunkel" }) {
  const sprache = useSprache();
  const en = sprache === "en";
  const ui = UI[sprache];
  const pfad = typeof window !== "undefined" ? window.location.pathname : "/";
  const kopf = useRef<HTMLElement>(null);
  const knopf = useRef<HTMLButtonElement>(null);
  const blatt = useRef<HTMLDivElement>(null);
  const [offen, setOffen] = useState(false);
  const [geht, setGeht] = useState(false); // Schließen läuft kurz rückwärts, dann verschwindet das Blatt.
  const [wahl, setWahl] = useState(false);
  useWeichen(kopf, offen);

  // Angemeldete Kunden sehen „Mein Bereich“ statt „Login“.
  const [drin, setDrin] = useState(false);
  useEffect(() => {
    let weg = false;
    fetch("/api/fiaon/kunde/me", { credentials: "include" }).then((r) => r.json())
      .then((j) => { if (!weg && j?.eingeloggt) setDrin(true); }).catch(() => {});
    return () => { weg = true; };
  }, []);

  // Der Umschalter führt auf die Schwester derselben Seite; fehlt sie, auf die Startseite der Privatkunden (E-461).
  const andere = en ? (schwesterPfad(pfad, "de") ?? PRIVAT_START.de) : (schwesterPfad(pfad, "en") ?? (pfad.startsWith("/business") ? "/en" : PRIVAT_START.en));
  const liste = useMemo(() => {
    const g = gruppen(en);
    // Wer von einer Business-Seite kommt, sieht FIAON Global zuerst.
    return activePage === "business" ? [g[1], g[0], ...g.slice(2)] : g;
  }, [en, activePage]);

  const schliessen = () => {
    if (!offen || geht) return;
    setGeht(true);
    window.setTimeout(() => { setOffen(false); setGeht(false); knopf.current?.focus({ preventScroll: true }); }, 200);
  };
  useEffect(() => {
    if (!offen) return;
    const html = document.documentElement, body = document.body;
    const alt = [html.style.overflow, body.style.overflow];
    html.style.overflow = "hidden"; body.style.overflow = "hidden";
    const alle = () => [knopf.current, ...Array.from(blatt.current?.querySelectorAll<HTMLElement>(FOKUS) ?? [])].filter((e): e is HTMLElement => !!e && e.getClientRects().length > 0);
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); schliessen(); return; }
      if (e.key !== "Tab") return;
      const l = alle(), i = l.indexOf(document.activeElement as HTMLElement);
      if (i === -1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0]?.focus(); }
      else if (!e.shiftKey && i === l.length - 1) { e.preventDefault(); l[0].focus(); }
      else if (e.shiftKey && i === 0) { e.preventDefault(); l[l.length - 1].focus(); }
    };
    document.addEventListener("keydown", taste);
    return () => { html.style.overflow = alt[0]; body.style.overflow = alt[1]; document.removeEventListener("keydown", taste); };
  });

  const zumInhalt = (e: React.MouseEvent) => {
    const ziel = document.querySelector<HTMLElement>("main");
    if (!ziel) return;
    e.preventDefault();
    if (!ziel.hasAttribute("tabindex")) ziel.setAttribute("tabindex", "-1");
    ziel.focus({ preventScroll: true }); ziel.scrollIntoView();
  };
  const eroeffnen = () => { setOffen(false); setGeht(false); setWahl(true); };
  // Wer gerade bezahlt, hat sein Konto schon bestellt: Dort steht „Konto eröffnen“ nicht neben „Ich habe die Überweisung getätigt“.
  const zahlt = /^\/zahlung\//.test(pfad);
  const loginHref = drin ? "/dashboard" : "/login";
  const loginWort = drin ? ui.meinBereich : ui.login;
  const wege: Eintrag[] = [
    { href: inSprache("/was-ist-fiaon", sprache), label: en ? "What is FIAON" : "Was ist FIAON", key: "was-ist-fiaon" },
    { href: inSprache("/privatkunden", sprache), label: en ? "Personal" : "Privatkunden", key: "privatkunden" },
    { href: en ? "/en" : "/", label: "Business", key: "business" },
  ];
  let n = 0;

  return (
    <>
      <a className="pri-sprung" href="#inhalt" onClick={zumInhalt}>{en ? "Skip to content" : "Zum Inhalt"}</a>
      <header ref={kopf} className={`pri-kopf${grund === "dunkel" ? " nacht" : ""}${offen ? " offen" : ""}`}>
        <div className="pri-leiste">
          <a href={en ? PRIVAT_START.en : PRIVAT_START.de} className="pri-marke" aria-label={en ? "FIAON, home for private customers" : "FIAON, Startseite für Privatkunden"}>
            <FiaonWortmarke hoehe={null} dekorativ />
          </a>
          <nav className="pri-wege" aria-label={en ? "Main sections" : "Hauptbereiche"}>
            {wege.map((w) => <a key={w.key} href={w.href} aria-current={activePage === w.key ? "page" : undefined}>{w.label}</a>)}
          </nav>
          <div className="pri-tun">
            <a href={loginHref} className="pri-leise" aria-current={activePage === "login" ? "page" : undefined}>{loginWort}</a>
            {!zahlt && <button type="button" className="pri-knopf" onClick={eroeffnen}>{ui.kontoEroeffnen}</button>}
            <button ref={knopf} type="button" className="pri-menueknopf" aria-expanded={offen && !geht} aria-controls="pri-menue" aria-label={offen ? ui.menueZu : ui.menueAuf} onClick={() => (offen ? schliessen() : setOffen(true))}>
              <i /><i /><b aria-hidden="true">{en ? "Menu" : "Menü"}</b>
            </button>
          </div>
        </div>
      </header>

      {offen && (
        <div ref={blatt} id="pri-menue" className={`pri-menue${geht ? " geht" : ""}`} role="dialog" aria-modal="true" aria-label={en ? "Menu" : "Menü"}
             onClick={(e) => { if (e.target === e.currentTarget) schliessen(); }}>
          <div className="pri-menue-blatt">
            <p className="pri-menue-sprache">
              <span>{ui.sprache}</span>
              <a href={andere} hrefLang={en ? "de" : "en"} lang={en ? "de" : "en"} aria-label={ui.zurAnderenSprache} data-fiaon="sprachwechsel">
                <span data-an={en ? undefined : ""}>Deutsch</span><span data-an={en ? "" : undefined}>English</span>
              </a>
            </p>
            <div className="pri-menue-gruppen">
              {liste.map((g) => (
                <section key={g.titel} className={g.gross ? "gross" : undefined}>
                  <h2>{g.titel}{g.zusatz && <small>{g.zusatz}</small>}</h2>
                  <ul>
                    {g.eintraege.map((e) => (
                      <li key={e.href} style={{ ["--n" as string]: n++ }}>
                        <a href={e.href} onClick={() => setOffen(false)} aria-current={activePage === e.key || pfad === e.href ? "page" : undefined}>
                          <b>{e.label}</b>{e.text && <span>{e.text}</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="pri-menue-fuss">
              <p>{ui.vertrauen}</p>
              <div>
                <a href={loginHref} className="pri-knopf hell">{loginWort}</a>
                {!zahlt && <button type="button" className="pri-knopf" onClick={eroeffnen}>{ui.kontoEroeffnen}</button>}
              </div>
            </div>
          </div>
        </div>
      )}
      <KontoWahl offen={wahl} zu={() => setWahl(false)} en={en} />
      <KarrierePopup />
    </>
  );
}
