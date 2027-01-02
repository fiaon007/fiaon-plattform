// ═══════════════════════════════════════════════════════════════════════════
// DER GRUNDBAU: was die Seiten von FIAON Global und die der Privat-Welt gemeinsam haben (01.01.2027, E-699)
//
// Ausfall:  Jede Global-Seite holte ihre Hülle aus DunkleBuehne.tsx und lud damit die Maßblätter, die Bilder und die Ratgeber-Liste der
//           Privat-Welt mit (rund 30 KB gepackt), ohne davon etwas zu zeigen.
// Jetzt:    Hülle von FIAON Global, Seitenkopf, Einblenden und Fragen-Liste stehen hier. DunkleBuehne.tsx baut darauf auf und reicht
//           Auf und Fragen weiter. Hier kommt nichts hinein, was nur die Privat-Welt braucht.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useLayoutEffect, useState, type ReactNode } from "react";
import GlassNav from "@/components/GlassNav";
import { globalOeffentlich } from "@/components/site/GlobalNav";
import PremiumFooter from "@/components/PremiumFooter";
import { gesetzt } from "@/lib/ueberschrift";
import { seoKopf } from "@shared/fiaon-seo-browser/kopf";
import "@/styles/dunkel.css";
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";

export type Seite = "startseite" | "investoren" | "karriere" | "presse" | "partner" | "datenraum" | "team" | "demo" | "ratgeber" | "login" | "privatkunden" | "kontakt" | "business" | "plattform-konzept" | "was-ist-fiaon";
export interface HuelleEigenschaften { titel: string; beschreibung: string; sprache?: "de" | "en"; haus?: boolean; children: ReactNode }

/** Titel, Beschreibung und Sprache der Seite im Browser. Beim Verlassen steht alles wieder wie vorher. */
export function useSeitenKopf(titel: string, beschreibung: string, sprache?: "de" | "en") {
  useEffect(() => {
    // 02.09.2026 (E-079): Steht die Seite in der gemeinsamen SEO-Tabelle,
    // gilt DEREN Titel und Beschreibung — dieselben, die der Server ins HTML
    // schreibt. Vorher trug das gerenderte DOM „<Seitentitel> · FIAON" und
    // das ausgelieferte HTML einen anderen Text; Google liest das gerenderte
    // DOM, und zwei Titel für eine Seite sind ein vermeidbarer Widerspruch.
    // Seiten ohne Tabelleneintrag (Ratgeber-Artikel) behalten ihre Props.
    const pfad = typeof window !== "undefined" ? window.location.pathname : "";
    const eintrag = seoKopf(pfad);
    // Die Investoren-Seite ist zweisprachig über einen eigenen Schalter und
    // setzt html lang="en" selbst — dort gelten ihre englischen Props, nicht
    // die deutsche Tabelle. Seiten unter /en (02.09.2026) stehen mit
    // sprache "en" IN der Tabelle und nehmen deren Kopf.
    const tabelle = eintrag && (eintrag.sprache === "en" || document.documentElement.lang !== "en") ? eintrag : null;
    // Seiten, deren Titel die Marke schon trägt (FIAON Global, 19.09.2026), bekommen
    // kein zweites „· FIAON" — der Server schreibt denselben Titel ins HTML.
    const neuerTitel = tabelle ? tabelle.titel : (/FIAON/.test(titel) ? titel : `${titel} · FIAON`);
    const neueBeschreibung = tabelle ? tabelle.beschreibung : beschreibung;
    const vorher = document.title;
    document.title = neuerTitel;
    const m = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const alt = m?.getAttribute("content") || "";
    m?.setAttribute("content", neueBeschreibung);
    // html lang folgt der Seite: Screenreader, Silbentrennung und Google lesen es.
    // 24.09.2026 (E-234): Die englischen Unterseiten von FIAON Global stehen im Browser nicht in der Tabelle
    // (der Server trägt sie ein) — sie sagen ihre Sprache selbst (Prop `sprache`).
    const englisch = tabelle?.sprache === "en" || sprache === "en";
    const langVorher = document.documentElement.lang;
    if (englisch) document.documentElement.lang = "en";
    window.scrollTo(0, 0);
    return () => { document.title = vorher; m?.setAttribute("content", alt); if (englisch) document.documentElement.lang = langVorher || "de"; };
  }, [titel, beschreibung, sprache]);
}

/** Die Hülle der Seiten von FIAON Global. `haus` gibt ihr die Kennung, an der allein das Maßblatt der Startseite hängt (styles/startseite-haus.css, E-698). */
export function GlobalHuelle({ titel, beschreibung, sprache, haus = false, children }: HuelleEigenschaften & { seite?: Seite }) {
  useSeitenKopf(titel, beschreibung, sprache);
  // 19.09.2026: Die Business-Seiten sind hell (Kanzlei) und tragen Kopf und Fuß von FIAON Global —
  // GlassNav und PremiumFooter schalten im Business-Bereich selbst um (lib/bereich.ts).
  // … und sie scrollen im Dokument, nicht in #root (Begründung: styles/global-rahmen.css, fg-dokument).
  // E-533 (25.11.2026): useLayoutEffect statt useEffect — die Klasse steht VOR dem ersten Bild. Vorher stand die Seite ein
  // Bild lang mit dem Kopf im Fluss (264 px tiefer) und sprang dann hoch: ein Verrutschen (CLS), das Google mitzählt.
  useLayoutEffect(() => {
    document.documentElement.classList.add("fg-dokument");
    return () => document.documentElement.classList.remove("fg-dokument");
  }, []);
  // E-510 (13.11.2026): Die öffentlichen Global-Seiten tragen die Marke dk-global — daran hängen der helle Fuß und der neue
  // Kopf (styles/global-rahmen-apple.css). Angebot, Auftrag und Konto-Tor tragen sie nicht und bleiben, wie sie sind.
  const oeffentlich = globalOeffentlich();
  // Die Leiste des Handy-Browsers ist auf den hellen Global-Seiten hell (index.html setzt sie für die Privat-Welt dunkel).
  useEffect(() => {
    if (!oeffentlich) return;
    const m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!m) return;
    const alt = m.getAttribute("content") || "";
    m.setAttribute("content", "#f4f8ff");
    return () => { m.setAttribute("content", alt); };
  }, [oeffentlich]);
  return (
    <div id={haus ? "haus" : undefined} className={`dk dk-business${oeffentlich ? " dk-global" : ""}`}>
      <GlassNav activePage="business" />
      {/* id und tabIndex: das Ziel des Sprunglinks „Zum Inhalt“ im Kopf (GlobalNav). */}
      <main className="relative z-[1]" id="inhalt" tabIndex={-1}>{children}</main>
      <PremiumFooter />
    </div>
  );
}

/** Erscheint beim Hereinscrollen. */
export function Auf({ children, verzoegerung = 0, className = "" }: { children: ReactNode; verzoegerung?: number; className?: string }) {
  return (
    <div className={`dk-auf ${className}`} style={{ transitionDelay: `${verzoegerung}ms` }}
         ref={(el) => {
           if (!el || el.classList.contains("da") || (el as any).__io) return;
           if (el.getBoundingClientRect().top < window.innerHeight * 0.95) { el.classList.add("da"); return; }
           const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("da"); io.disconnect(); } }, { threshold: 0.1 });
           (el as any).__io = io; io.observe(el);
         }}>
      {children}
    </div>
  );
}

// 06.10.2026 (E-293): `start` — welche Frage offen beginnt (Standard die erste; null = alle zu). /business zeigt
// fünf Fragen offen sichtbar und die übrigen zwölf in einer zweiten Liste hinter „Alle 17 Fragen“, die zu beginnt.
// E-510 (13.11.2026): `ebene` — auf den Global-Seiten ist jede Frage eine Überschrift (h3 unter der H2 des Abschnitts), und
// eine zugeklappte Antwort ist „inert“: Tastatur und Bildschirmleser überspringen sie, bis sie offen ist. Ohne `ebene`
// bleibt der Baustein Zeichen für Zeichen wie bisher (Privat-Seiten, Investoren, Presse).
export function Fragen({ items, start = 0, ebene }: { items: { f: string; a: ReactNode }[]; start?: number | null; ebene?: 2 | 3 | 4 }) {
  const [auf, setAuf] = useState<number | null>(start);
  const kennung = useId();
  const H = ebene ? (`h${ebene}` as "h2" | "h3" | "h4") : null;
  return (
    <div style={{ marginTop: 36 }} className={ebene ? "dk-fragen-liste" : undefined}>
      {items.map((q, i) => {
        const offen = auf === i;
        const knopf = (
          <button type="button" onClick={() => setAuf(offen ? null : i)} aria-expanded={offen} aria-controls={ebene ? `${kennung}-a${i}` : undefined}>
            <span>{gesetzt(q.f)}</span>
            <span className="plus" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span>
          </button>
        );
        return (
          <div key={q.f} className={`dk-frage${offen ? " auf" : ""}`}>
            {H ? <H className="dk-frage-titel">{knopf}</H> : knopf}
            <div className="antwort" {...(ebene ? { id: `${kennung}-a${i}`, ...(offen ? {} : { inert: "" }) } : {})}><div><p>{gesetzt(q.a)}</p></div></div>
          </div>
        );
      })}
    </div>
  );
}
