// ═══════════════════════════════════════════════════════════════════════════
// DAS ERSTGESPRÄCH AUF DEN UNTERSEITEN — ERST AUF WUNSCH (06.10.2026, E-293, Scheibe D)
//
// Bauplan Kapitel 5, Punkt 12: Bis heute stand auf jeder der 78 Unterseiten der
// volle Kalender (GlobalGespraech) — mit einer Anfrage an
// /api/fiaon/global/termine/frei bei jedem Aufruf, auch wenn niemand bis ganz
// nach unten liest. Jetzt steht dort eine ruhige Karte „Erstgespräch: dreißig
// Minuten, kostenfrei“ mit „Zeit wählen“; erst der Klick lädt den Kalender
// (dynamischer Import) an derselben Stelle. Jeder Weg zum Gespräch auf der
// Seite (Kopf, Tafel, Schlussband, Handyleiste) öffnet ihn ebenfalls, und wer
// mit #gespraech ankommt, sieht ihn sofort. Der Messpunkt
// werbeKonversion("gespraech") bleibt unverändert in GlobalGespraech.
//
// E-542 Bau-3 (03.12.2026): Neben (am Telefon unter) dem Satz und dem Knopf stehen
// die drei Menschen hinter dem Mandat (TeamLeiste.tsx). Der Knopf „Zeit wählen“
// bleibt die Hauptsache: Er steht zuerst, im Text und im Bild.
// Die Leiste reicht NUR die Unterseiten-Vorlage herein (`team`): Die Anzeigen-
// Landingpages (global-lp.tsx) nutzen dieselbe Karte und bleiben laut Bauplan
// unberührt — ohne `team` steht die Karte Zeichen für Zeichen wie vor Bau-3.
// ═══════════════════════════════════════════════════════════════════════════
import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { Pfeil } from "@/components/site/global/GlobalTafel";
import { GLOBAL_SEITE_WOERTER } from "@/i18n/global-seite";

const GlobalGespraech = lazy(() => import("@/components/site/GlobalGespraech"));

export default function GespraechKarte({ sp, offen, onOeffnen, paket, team, nurGespraech }: {
  sp: "de" | "en";
  offen: boolean;
  onOeffnen: () => void;
  paket?: string | null;
  /** Die Team-Leiste (E-542 Bau-3) — nur auf den Unterseiten, nie auf den Landingpages. */
  team?: ReactNode;
  /** E-683: Wo das Gespräch die eine Handlung ist (Österreich-Seite), öffnet sich der Kalender direkt, ohne „Zuerst Ihre Prüfung“. */
  nurGespraech?: boolean;
}) {
  const u = GLOBAL_SEITE_WOERTER[sp];
  const rahmen = useRef<HTMLDivElement>(null);
  // Nach dem Öffnen per Knopf landet der Fokus im Kalender — nicht wieder oben auf der Seite.
  const perKnopf = useRef(false);
  useEffect(() => {
    if (!offen || !perKnopf.current) return;
    const id = window.setTimeout(() => (rahmen.current?.querySelector("button, input, select, textarea") as HTMLElement | null)?.focus({ preventScroll: true }), 420);
    return () => window.clearTimeout(id);
  }, [offen]);

  if (offen) {
    return (
      <div ref={rahmen} className="fd-gespraech-kalender">
        <Suspense fallback={<div className="fd-gespraech-laedt" aria-busy="true" />}>
          <GlobalGespraech paket={paket} punkte={false} pruefungZuerst={!nurGespraech} />
        </Suspense>
      </div>
    );
  }
  const knopf = <button type="button" className="fg-knopf" onClick={() => { perKnopf.current = true; onOeffnen(); }}>{u.zeitWaehlen}<Pfeil /></button>;
  if (!team) {
    // Landingpages: die Karte wie vor Bau-3.
    return (
      <div className="fd-gespraech-karte">
        {/* E-510: ohne Symbol-Kachel — der Satz und der Knopf genügen. */}
        <b>{u.gespraechKarte}</b>
        {knopf}
      </div>
    );
  }
  // Der Satz bleibt Zeichen für Zeichen; nur die Zeile endet lieber nach dem Doppelpunkt als mitten in „dreißig Minuten“.
  const nach = u.gespraechKarte.indexOf(": ") + 2;
  const satz = nach > 1 ? <>{u.gespraechKarte.slice(0, nach)}<span>{u.gespraechKarte.slice(nach)}</span></> : u.gespraechKarte;
  return (
    <div className="fd-gespraech-karte tl-karte">
      {/* E-510: ohne Symbol-Kachel — der Satz und der Knopf genügen. */}
      <div className="tl-ruf">
        <b>{satz}</b>
        {knopf}
      </div>
      {team}
    </div>
  );
}
