// ═══════════════════════════════════════════════════════════════════════════
// /bonitaetsauskunft — DIE ÜBERSICHT (25.09.2026, E-241)
//
// Die Tür zur Bonitätsauskunft: Menüpunkt, Anzeigen-Ziel, Weiterleitung von
// /bonitaet und /bonitaet-service. Aufbau nach Justins Auftrag:
//   Kopf mit klarem Angebot (beide Preise, Hauptknopf → /bonitaet-antrag,
//   zweiter Knopf „So läuft es ab") und dem Bericht im Licht (E-699) —
//   was Sie bekommen (je Land und Art) — für wen — der Ablauf in vier Schritten
//   — ein Plan als Beispiel mit erfundenen Daten — die ehrliche Antwort
//   auf „kostenlos?" — Fragen — Abschluss.
//
// E-365 (14.10.2026): Privat verkauft die Seite die FIAON-Bonitätsauswertung (aus
// Ausweis und Kontoauszügen) — der Kopf nennt die Unterlagen, keine Auskunfteien.
//
// Land und Art: die Wahl steht bei „Was Sie bekommen" —
// der Knopf trägt ?land= mit auf die Bestellseite (bei Unternehmen zählt das Land
// auch für die Auskunfteien der persönlichen Datenkopie).
//
// Messung: ViewContent mit content_category „auskunft" (useAuskunftAnsicht).
// ═══════════════════════════════════════════════════════════════════════════
import { useState } from "react";
import { Knopf, Auf, Fragen } from "@/components/site/DunkleBuehne";
import type { AuskunftArt, AuskunftLand } from "@shared/fiaon-auskunft";
import {
  BX, BX_HUB, BX_HUB_WEITER, BX_INKLUSIVE_NEU, BX_PFAD, BX_PREIS, LAND_NAME, bestellPfad, bxPreis,
} from "@/i18n/bonitaetsauskunft-familie";
import { BX_FRAGEN_HUB } from "@/i18n/bonitaetsauskunft-fragen";
import {
  Abschnitt, Band, BeispielPlan, BxHero, BxRahmen, Haken, KundenpreisLink, LeistungListe, Pfeil, PreisZeile, Schalter, Weiterlesen, WegSchritte,
  useAuskunftAnsicht, useLandWahl,
} from "./bausteine";

const LAENDER = ["DE", "AT", "CH"] as const;
const ARTEN = ["privat", "firma"] as const;

export default function BonitaetsauskunftUebersicht() {
  useAuskunftAnsicht("hub");
  const h = BX_HUB;
  // Gegenlesen E-241: erkanntes Land in der Anzeige, ?land= im Link nur nach eigener Wahl (useLandWahl).
  const { land, setLand, linkLand } = useLandWahl();
  const [art, setArt] = useState<AuskunftArt>("privat");

  return (
    <BxRahmen
      seite="hub" leiste={false} arten={["privat", "firma"]}
      hero={(
        <BxHero
          seite="hub" bild="auskunft" pille={h.pille} h1a={h.h1a} h1b={h.h1b} lead={h.lead}
          preis={<PreisZeile />}
          knoepfe={<>
            <Knopf href={bestellPfad()}>{BX.knopfBestellen}</Knopf>
            <Knopf href={BX_PFAD.ablauf} still>{BX.knopfAblauf}</Knopf>
          </>}
          fakten={[...h.fakten, `${BX.karteAus}: ${BX.karteUnterlagen.join(", ")}`]}
        />
      )}
    >
      {/* ── 01 · Was Sie bekommen ── */}
      <Abschnitt id="leistung" marke="Leistung" titel={h.bekommenTitel} text={h.bekommenText}>
        <Auf>
          <div className="bx-wahl">
            <Schalter werte={LAENDER} wert={land} setze={setLand} namen={LAND_NAME} aria={BX_HUB.tafelLandAria} />
            <Schalter werte={ARTEN} wert={art} setze={setArt} namen={h.arten} aria={h.artAria} />
          </div>
          <div className="bx-leistung-rahmen">
            <LeistungListe art={art} land={land} />
            <div className="bx-leistung-preis">
              <p><b className="zahl">{bxPreis(art).einzeln}</b> {BX.preisEinmal}</p>
              <p>{BX.preisMitPaket(bxPreis(art).paket)}</p>
              {/* E-365: für neue Paketkunden ist die Bonitätsauswertung im Paket enthalten. */}
              {art === "privat" && <p>{BX_INKLUSIVE_NEU}</p>}
              {/* Gegenlesen E-241: Preis mit Kaufknopf — die Steuerzeile gehört dazu (PAngV). */}
              <p className="steuer">{BX_PREIS.steuer}</p>
              <Knopf href={bestellPfad(art, linkLand)}>{art === "firma" ? BX.knopfBestellenFirma : BX.knopfBestellen}</Knopf>
              {/* E-243: der Weg zum Kundenpreis unter dem Kaufknopf. */}
              <p>
                <KundenpreisLink art={art} land={linkLand} className="bx-karte-leise" />
              </p>
            </div>
          </div>
        </Auf>
      </Abschnitt>

      {/* ── 02 · Für wen ── */}
      <Abschnitt id="fuer-wen" marke="Länder und Unternehmen" titel={h.werTitel} text={h.werText}>
        <Auf>
          <div className="bx-wegweiser">
            {h.werZeilen.map((z) => {
              const p = bxPreis(z.art);
              return (
                <a key={z.seite} href={BX_PFAD[z.seite]}>
                  <span className="land">{z.name}</span>
                  <span className="bei">{z.bei}</span>
                  <span className="preis">{p.einzeln} · mit Paket {p.paket}</span>
                  <Pfeil gross />
                </a>
              );
            })}
          </div>
        </Auf>
      </Abschnitt>

      {/* ── 03 · Ablauf ── */}
      <Abschnitt id="ablauf" marke="Ablauf" titel={h.ablaufTitel} text={h.ablaufText}>
        <Auf><WegSchritte /></Auf>
        <p className="bx-mehr"><a href={BX_PFAD.ablauf}>{h.ablaufMehr}<Pfeil /></a></p>
      </Abschnitt>

      {/* ── 04 · Beispiel ── */}
      <Abschnitt id="beispiel" marke="Beispiel" titel={h.beispielTitel} text={h.beispielText}>
        <Auf><BeispielPlan /></Auf>
        <p className="bx-mehr"><a href={BX_PFAD.handlungsplan}>{h.beispielMehr}<Pfeil /></a></p>
      </Abschnitt>

      <Band satz={h.bandSatz} land={linkLand} />

      {/* ── 05 · Kostenlos oder von uns — ehrlich, nicht als Hauptweg ── */}
      <Abschnitt id="kostenlos" marke="Ehrlich gesagt" titel={h.kostenlosTitel}>
        <Auf>
          <blockquote className="bx-zitat">{h.kostenlosZitat}</blockquote>
          <div className="bx-wege">
            <div className="bx-weg-karte">
              <p className="kopf">{h.selbstTitel}</p>
              <p className="preis zahl">{h.selbstPreis}</p>
              <ul>{h.selbstZeilen.map((z) => <li key={z}>{z}</li>)}</ul>
              <a className="leise" href="/werkzeuge/selbstauskunft">{h.selbstLink}<Pfeil /></a>
            </div>
            <div className="bx-weg-karte fiaon">
              <p className="kopf">{h.fiaonTitel}</p>
              <p className="preis zahl">{BX_PREIS.privat}<small> · mit Paket {BX_PREIS.privatPaket}</small></p>
              <ul>{h.fiaonZeilen.map((z) => <li key={z}><Haken />{z}</li>)}</ul>
              <Knopf href={bestellPfad("privat", linkLand)}>{BX.knopfBestellen}</Knopf>
            </div>
          </div>
        </Auf>
      </Abschnitt>

      {/* ── 06 · Fragen (Auszug; FAQPage nur auf /bonitaetsauskunft/fragen) ── */}
      <Abschnitt id="fragen" marke="Fragen" titel={h.fragenTitel}>
        <Fragen items={BX_FRAGEN_HUB} />
        <p className="bx-mehr"><a href={BX_PFAD.fragen}>{h.fragenMehr}<Pfeil /></a></p>
      </Abschnitt>

      <Weiterlesen links={BX_HUB_WEITER} />
    </BxRahmen>
  );
}
