// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE KARTE „EIN MANDAT“ AUF DEN UNTERSEITEN (E-509; eigene Datei seit 01.01.2027, E-699)
// Stand vorher in VerkaufProdukt.tsx und zog damit Urkunde, Garantie und den Vertragsmotor auf jede Unterseite. Texte:
// shared/fiaon-global-verkauf-karte.ts. Stil: styles/global-verkauf.css (.vk-karte).
// ═══════════════════════════════════════════════════════════════════════════
import { VERKAUF_PREISE, verkaufEur, type VerkaufSprache } from "@shared/fiaon-global-verkauf-preise";
import { verkaufKarte, verkaufPfad } from "@shared/fiaon-global-verkauf-karte";
import { sauber as W } from "@/components/site/global/VerkaufSatz";
import { feinstrichIn } from "@/lib/feinstrich";
import "@/styles/global-tokens.css";
import "@/styles/global-verkauf.css";

const Pfeil = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/**
 * Die kompakte Karte für die Unterseiten — überall dort, wo bis E-509 eine Paketkarte oder alle vier standen.
 * `ort` ist die Adresse der Seite: Auf der Schweiz-Seite steht die Fassung ohne Konto und Karten, auf der Österreich-Seite
 * die Fassung ohne Betrag, deren Knopf zum Erstgespräch führt (Leitfaden 5.12).
 */
export function VerkaufKarte({ sprache, ort = "karte" }: { sprache: VerkaufSprache; ort?: string }) {
  const T = feinstrichIn(verkaufKarte(sprache, ort));
  const ziel = T.zumGespraech ? (sprache === "en" ? "/en#gespraech" : "/#gespraech") : verkaufPfad(sprache);
  return (
    <div className="vk-karte" data-ort={ort}>
      <div className="vk-karte-text">
        <span className="fg-auge">{T.auge}</span>
        <h3>{T.titel}</h3>
        <p>{W(T.zeile)}</p>
        <ul>{T.punkte.map((p) => <li key={p}>{W(p)}</li>)}</ul>
      </div>
      <div className={`vk-karte-preis${T.mitBetrag ? "" : " ohne-betrag"}`}>
        <span>{T.preisLabel}</span>
        {T.mitBetrag && <b>{verkaufEur(VERKAUF_PREISE.gruendungCents, sprache)}</b>}
        <a className="fg-knopf" href={ziel}>{T.knopf}<Pfeil /></a>
        <small>{W(T.fein)}</small>
      </div>
    </div>
  );
}
