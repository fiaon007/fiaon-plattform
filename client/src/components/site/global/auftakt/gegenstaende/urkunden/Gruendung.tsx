// ═══════════════════════════════════════════════════════════════════════════
// URKUNDE · MANDAT · PROJEKTE (E-542 Bau-3, 03.12.2026)
//
// GUrkunde   Die gläserne Gründungsurkunde der Startseite steigt auf, der Name tippt sich, das Siegel setzt sich.
// GMandat    Nur /business/kosten: dieselbe Urkunde wendet sich EINMAL zur Rückseite mit allen vier Honorarzeilen — Vorbild ist die
//            Wende im zweiten Akt der Startseite (UrkundenWende.tsx), Beträge nur aus SAETZE_BETRAEGE, Sätze nur aus VERKAUF_TEXTE.
//            Das ist echte Information: Die Rückseite ist lesbar, kein Schmuck.
// GProjekte  Drei kleine Urkunden fächern sich auf — eine Gesellschaft je Projekt, jede mit ihrem Punkt am Boden. Die vordere trägt
//            data-at-fuss: Über der Karte hängt sie am Lot der Bühne, das zum Landepunkt führt (Auftakt.tsx).
// ═══════════════════════════════════════════════════════════════════════════
import { useRef } from "react";
import { SAETZE_BETRAEGE } from "@shared/fiaon-global-saetze";
import { VERKAUF_TEXTE } from "@shared/fiaon-global-verkauf";
import { URKUNDE_WOERTER, urkundeWoerter } from "@shared/fiaon-global-ueberfahrt";
import { AUFTAKT_URKUNDEN } from "@/i18n/global-auftakt-urkunden";
import { Siegel } from "../../../ueberfahrt/Siegel";
import { Urkunde } from "../../../ueberfahrt/Urkunde";
import type { GegenstandEigenschaften } from "../../typen";
import { Blatt, Huelle, useNameTippen, werte } from "./Blatt";

export function GUrkunde({ sp, staat, tippen, siegel }: GegenstandEigenschaften<"urkunde">) {
  const ref = useRef<HTMLDivElement>(null);
  const w = urkundeWoerter(staat, sp, siegel);
  useNameTippen(ref, !!tippen, w.name);
  return (
    <Huelle art="urkunde">
      <Urkunde ref={ref} {...w} />
    </Huelle>
  );
}

/** Ein Betrag in einzelnen Zeichen — jedes steigt für sich auf; das Euro-Zeichen ist klein, hochgestellt und glasblau (wie Mandat.tsx). */
function Zahl({ betrag }: { betrag: string }) {
  const zeichen = Array.from(betrag.replace(/\s+/g, ""));
  return (
    <>
      <span className="at-u-sr">{betrag}</span>
      {zeichen.map((z, i) => <span key={i} aria-hidden="true" className={z === "€" ? "eur" : undefined} data-vorn={z === "€" && i === 0 ? "" : undefined} style={werte({ "--i": i })}>{z}</span>)}
    </>
  );
}

export function GMandat({ sp }: GegenstandEigenschaften<"mandat">) {
  const B = SAETZE_BETRAEGE[sp], V = VERKAUF_TEXTE[sp], blatt = V.konfig.blatt, akt = V.akt, W = AUFTAKT_URKUNDEN[sp].mandat;
  const w = urkundeWoerter("delaware", sp);
  const zeilen = [
    { name: blatt.eintragung, was: blatt.eintragungText, betrag: W.mindestens(B.erfolgMin) },
    { name: akt.fastTrack, was: akt.fastTrackWas, betrag: B.fastTrack },
    { name: akt.jahr, was: akt.jahrWas, betrag: B.jahresbetreuung },
  ];
  return (
    <Huelle art="mandat" name={W.name}>
      <Urkunde {...w} groesse="gross" seite="hinten" dekorativ={false} wechselAnimiert={false} rueckseite={
        <div className="at-u-honorar">
          <p className="at-u-kopf"><span>{akt.kopf}</span><span className="leise">{akt.marke}</span></p>
          <dl>
            <div className="erste">
              <dt>{blatt.heute}</dt>
              <dd className="zahl"><Zahl betrag={B.honorarAuftrag} /></dd>
              <dd className="was">{blatt.heuteText}</dd>
            </div>
            {zeilen.map((z, i) => (
              <div key={z.name} style={werte({ "--i": i })}><dt>{z.name}</dt><dd className="betrag">{z.betrag}</dd><dd className="was">{z.was}</dd></div>
            ))}
          </dl>
          <div className="at-u-marke" aria-hidden="true"><Siegel text={w.siegelText} /></div>
        </div>
      } />
    </Huelle>
  );
}

export function GProjekte({ sp }: GegenstandEigenschaften<"projekte">) {
  const namen = AUFTAKT_URKUNDEN[sp].projekte, art = URKUNDE_WOERTER[sp].art;
  const siegel = urkundeWoerter("delaware", sp).siegelText;
  return (
    <Huelle art="projekte">
      {namen.map((n, i) => (
        <div key={n} className="at-u-projekt" data-at-fuss={i === namen.length - 1 ? "" : undefined} style={werte({ "--i": i })}>
          <i className="at-u-lot" />
          <Blatt glanz={i === namen.length - 1}>
            <span className="at-u-label blau">{art}</span>
            <b className="at-u-name">{n}</b>
            {i === namen.length - 1 && <span className="at-u-marke"><Siegel text={siegel} /></span>}
          </Blatt>
        </div>
      ))}
    </Huelle>
  );
}
