// ═══════════════════════════════════════════════════════════════════════════
// /business/start — DER HONORARRECHNER ALS EIGENE SEITE (Register E-509, 12.11.2026; Wortlaut E-510, 13.11.2026)
//
// Bis E-509 stand hier der Direktkauf mit Paketwahl (pages/business-start.tsx, E-188). Die Adresse bleibt, damit jeder
// alte Link, jede Anzeige und jede Mail ankommt: Wer „Angebot anfordern“ klickt, landet beim Honorarrechner des einen
// Mandats (im Code „Konfigurator“). ?paket=global_… und ?rahmen=… stellen den Regler (VerkaufKonfigurator liest sie).
// Dieselbe Fläche steht auf der Startseite; hier trägt sie die Seite allein — für Anzeigen, Mails und die Karte „Ein
// Mandat“ der Unterseiten. Unter dem Rechner steht der Kasten „Auf einen Blick“: die vier Antworten der 30-Sekunden-Probe
// (Sprachleitfaden 1.3) — was geschieht, was es kostet und wann, was der Klient selbst tut, was gilt, wenn etwas ausbleibt.
// Darunter das Vertrauens-Band (Register, Presse-Zeile, Vertrag vor der Unterschrift, Zahlung per Rechnung).
// ═══════════════════════════════════════════════════════════════════════════
//
// 02.01.2027 (E-699): dieselben Maße und Sätze wie die feine Startseite (HausAnsicht, styles/startseite-haus.css). Keine Glasblasen, kein
// Verlauf in der Überschrift, kein Etikett darüber: Überschrift und Vorspann stehen oben, dann kommt sofort der Rechner.
import { useRef } from "react";
import { GlobalHuelle as Dunkel } from "@/components/site/Grundbau";
import { useSprache } from "@/i18n/sprache";
import VerkaufKonfigurator, { VerkaufKonfigLead } from "@/components/site/global/VerkaufKonfigurator";
import GlobalBlick from "@/components/site/global/GlobalBlick";
import GlobalVertrauen from "@/components/site/global/GlobalVertrauen";
import { HausAnsicht, HausWorte } from "@/components/site/global/hausansicht";
import { strichsatz } from "@/components/site/global/haussatz";
import { ueberschrift } from "@/lib/ueberschrift";
import { VERKAUF_TEXTE } from "@shared/fiaon-global-verkauf";
import { BUSINESS_START } from "@shared/fiaon-business-grenze";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
import "@/styles/global.css";
import "@/styles/global-grafik.css";
import "@/styles/global-apple.css";
import "@/styles/global-verkauf.css";
import "@/styles/startseite-haus.css";
import "@/styles/honorarrechner.css";

export default function GlobalKonfiguratorSeite() {
  const s = useSprache() === "en" ? "en" : "de";
  // Dasselbe Kleid wie die feine Startseite, aber jeder Satz aus der Quelle: An dieser Seite ändert sich inhaltlich nichts.
  const V = strichsatz(VERKAUF_TEXTE[s]);
  const sek = useRef<HTMLElement>(null);
  useEinmalSichtbar(sek, 0, "0px 0px -10% 0px");
  return (
    <HausAnsicht.Provider value={true}>
      <HausWorte.Provider value={false}>
      <Dunkel seite="business" haus titel={VERKAUF_TEXTE[s].seo.titel} beschreibung={VERKAUF_TEXTE[s].seo.beschreibung}>
        <div className="fg fg-neu fg-start vk-seite">
          <section className="fg-sek vk-konfig-sek" ref={sek} aria-labelledby="vk-konfig-titel">
            <div className="fg-rahmen">
              <div className="fg-kopf hr-kopf">
                <h1 className="fg-h2" id="vk-konfig-titel">{ueberschrift(`${V.konfig.h2a} ${V.konfig.h2b}`)}</h1>
                <VerkaufKonfigLead sprache={s} />
              </div>
              <VerkaufKonfigurator sprache={s} eigeneSeite />
              {/* Die vier Antworten der 30-Sekunden-Probe — die Spanne des Kapitalrahmens steht schon am Regler. */}
              <GlobalBlick titel={V.blick.titel} punkte={V.blick.punkte} ebene="h2" />
              <p className="vk-seite-zurueck">
                <a href={`${BUSINESS_START[s]}#produkt`}>
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13 8H4M7.5 4.5L4 8l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {V.produkt.name}
                </a>
              </p>
            </div>
          </section>
          <GlobalVertrauen sprache={s} />
        </div>
      </Dunkel>
      </HausWorte.Provider>
    </HausAnsicht.Provider>
  );
}
