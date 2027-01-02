// ═══════════════════════════════════════════════════════════════════════════
// DAS MANDAT — die Rückseite der großen Urkunde (E-542, Hero; eigene Datei seit 02.12.2026)
//
// Steht zweimal bereit: als Rückseite der Urkunde, die sich wendet (UrkundenWende.tsx, nachgeladen), und als ruhige Karte, falls
// dieser Teil nie ankommt (MandatStill, Ersatz der Fehlergrenze in business.tsx) — das Honorar steht also immer da.
// Jeder Betrag kommt als Eigenschaft (SAETZE_BETRAEGE), hier steht keiner; unter der Zahl steht IMMER die Zeile zum Erfolgshonorar
// (Leitfaden 5.6). Stil: styles/global-ueberfahrt.css (.ue-m…).
// ═══════════════════════════════════════════════════════════════════════════
import type { ReactNode, RefObject } from "react";
import { sauber } from "../VerkaufSatz";
import { useHaus } from "../hausansicht";

export interface MandatTexte {
  /** Kopf der Rückseite: „Mandat“ · „FIAON Global“. */
  kopf: string; marke: string;
  /** Der Satz über der Zahl (VERKAUF_TEXTE.buehne.label). */
  label: string;
  /** Das Honorar zum Auftrag, fertig formatiert (SAETZE_BETRAEGE.honorarAuftrag). */
  betrag: string;
  /** Die Zeile zum Erfolgshonorar direkt unter der Zahl (VERKAUF_TEXTE.buehne.honorarZeile) — Pflicht. */
  honorarZeile: string;
  /** Die Posten neben der Zahl (Fast-Track, Jahresbetreuung) — Beträge aus SAETZE_BETRAEGE. */
  posten: { name: string; betrag: string; was: string }[];
  /** „Vertrag im Überblick“ und sein Pfad. */
  linkName: string; linkZiel: string;
  /** Der Schalter: Name der Gruppe und die beiden Seiten. */
  schalter: { name: string; vorne: string; hinten: string };
}

/** Auf der feinen Startseite gibt es nur einen Pfeil (16er-Feld, wie an jedem Textlink). */
const Pfeil = () => useHaus() ? (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
) : (
  <svg viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h11.5M8.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** „2.799 €“ / „€2,799“ in einzelne Zeichen; das Euro-Zeichen bekommt seine eigene Klasse (klein, hochgestellt, Glasblau). */
function zifferTeile(betrag: string): { z: string; eur: boolean }[] {
  return Array.from(betrag.replace(/\s+/g, "")).map((z) => ({ z, eur: z === "€" }));
}

export function Mandat({ m, siegel, zahlRef, rumpfRef, glanz }: { m: MandatTexte; siegel?: ReactNode; zahlRef?: RefObject<HTMLParagraphElement>; rumpfRef?: RefObject<HTMLDivElement>; glanz?: boolean }) {
  const teile = zifferTeile(m.betrag);
  const vorn = teile[0]?.eur;
  return (
    <div className="ue-m" ref={rumpfRef}>
      <div className="ue-m-kopf"><span>{m.kopf}</span><span>{m.marke}</span></div>
      <div className="ue-m-rumpf">
        <div className="ue-m-preis">
          {/* Je Teil vor und nach dem „ · “ eine eigene Zeile — sonst brach der Satz mitten im Gedanken; die letzten zwei Wörter
              („acht Bereiche“) bleiben zusammen, der Punkt bleibt für Vorleser. */}
          <p className="ue-m-label">{m.label.split(" · ").map((x, i) => <span key={x}>{i > 0 && <i className="ue-sr"> · </i>}{x.replace(/ (\S+)$/, "\u00a0$1")}</span>)}</p>
          <p className="ue-m-zahl" ref={zahlRef} data-eur={vorn ? "vorn" : "hinten"} data-glanz={glanz ? "" : undefined}>
            <span className="ue-sr">{m.betrag}</span>
            {teile.map((x, i) => <span key={i} aria-hidden="true" data-ziffer={i} className={x.eur ? "eur" : undefined}>{x.z}</span>)}
          </p>
          <p className="ue-m-satz" data-teil="satz">{sauber(m.honorarZeile)}</p>
        </div>
        <dl className="ue-m-posten">
          {m.posten.map((p, i) => (
            <div key={p.name} data-posten={i}><dt>{p.name}</dt><dd className="betrag">{p.betrag}</dd><dd className="was">{p.was}</dd></div>
          ))}
        </dl>
      </div>
      <div className="ue-m-fuss" data-teil="fuss">
        <a className="ue-m-link" href={m.linkZiel}>{m.linkName}<Pfeil /></a>
        {siegel && <div className="ue-m-siegel" aria-hidden="true">{siegel}</div>}
      </div>
    </div>
  );
}

/** Die ruhige Karte ohne Wende, ohne Siegel und ohne Schalter — gleiche Größe, gleiche Sätze, gleiche Beträge. */
export function MandatStill({ m }: { m: MandatTexte }) {
  return <div className="ue-akt-karte"><div className="ue-akt-buehne"><div className="ue-m-still"><Mandat m={m} glanz /></div></div></div>;
}
