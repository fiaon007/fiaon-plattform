// ═══════════════════════════════════════════════════════════════════════════
// DIE PRESSE-BÜHNE — „Zitiert in Die Presse“ groß und edel (17.11.2026)
//
// Justin (17.11.): „Auch dass wir bei der Presse waren, kommt hier gar nicht zur Geltung.“ Bis heute stand die Nennung nur
// als eine kleine Zeile im Vertrauens-Band. Jetzt bekommt sie eine eigene Glasfläche direkt unter der Bühne:
//   · links: die Presse-Zeile GROSS als Überschrift — genau im festen Wortlaut (PRESSE_ZEILE, mit Link, je Seite einmal;
//     das Datum in der Klammer leiser gesetzt), ein Satz, worum es bei uns ging (sinngemäß, kein Zitat: Justin Schwarzott
//     „von der Londoner Unternehmensberatung Fiaon“ ordnet ein, ab welchem US-Umsatz sich eine eigene US-Gesellschaft
//     rechnet — Notiz fiaon-presse-artikel), ein Knopf „Artikel lesen“.
//   · rechts: ein Zeitungsblatt aus Glas — Spalten aus Linien, die sich einmal zeichnen, und EINE Zeile, die in Glasblau
//     aufleuchtet (die Stelle, an der FIAON steht). Rein dekorativ (aria-hidden), keine Kopie der echten Seite.
// Regeln (Notiz fiaon-presse-artikel, Sprachleitfaden 6.3): kein Logo und kein Schriftzug der Zeitung (auch nicht auf dem
// Glasblatt), kein „bekannt aus“, kein Zitat aus dem Artikel. Bewegung genau einmal beim Hineinscrollen (useEinmalSichtbar); bei „weniger Bewegung“ steht alles.
// Stil: styles/global-presse.css (Präfix gpr-).
// ═══════════════════════════════════════════════════════════════════════════
import { useRef } from "react";
import { presseZeile, type SatzSprache } from "@shared/fiaon-global-saetze";
import { GRUENDER_KOPF, GRUENDER_PFAD } from "@shared/fiaon-gruender";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
import { useHaus, useHaussatz } from "@/components/site/global/hausansicht";
import { useGeste } from "@/components/site/global/geste";
import { sauber } from "@/components/site/global/VerkaufSatz";
import { PRESSE_BUEHNE } from "@/i18n/presse-buehne";
import { GLOBAL_BILDER } from "@/lib/global-bilder";
import "@/styles/global-tokens.css";
import "@/styles/global-presse.css";

function Pfeil() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

/** Die feine Startseite (E-698): statt des Blatts aus grauen Balken eine berechnete Nahaufnahme. Scharf ist nur das Wort, einmal fährt der Marker darüber. */
function Zeitung({ sprache }: { sprache: "de" | "en" }) {
  const foto = useRef<HTMLDivElement>(null);
  useGeste(foto, 0.6);
  const z = GLOBAL_BILDER.zeitung, [links, oben, breite, hoehe] = z.strich.ort;
  return (
    <div ref={foto} className="gpr-foto" aria-hidden="true">
      <div className="gpr-foto-blatt">
        <img src={`${z.pfad}-${z.breiten[0]}.webp?v=${z.version}`} srcSet={z.breiten.map((b) => `${z.pfad}-${b}.webp?v=${z.version} ${b}w`).join(", ")} sizes="(max-width: 900px) 100vw, 680px"
          width={z.masse[0]} height={z.masse[1]} alt={z.alt[sprache]} loading="lazy" decoding="async" />
        <img className="gpr-foto-strich" src={`${z.strich.datei}?v=${z.version}`} width={z.strich.masse[0]} height={z.strich.masse[1]} alt="" loading="lazy" decoding="async" style={{ left: links, top: oben, width: breite, height: hoehe }} />
      </div>
    </div>
  );
}
/** Das Bild zeigt nicht den echten Artikel; das steht sichtbar daran. */
const ILLUSTRATION = { de: "Illustration", en: "Illustration" } as const;

/** Das Glas-Zeitungsblatt: Kopfzeile, Schlagzeile, drei Spalten aus Linien, eine leuchtende Zeile. */
function Blatt() {
  const blatt = useRef<HTMLDivElement>(null);
  useGeste(blatt, 0.6);
  // Feste Längen je Zeile (in %), damit das Blatt wie gesetzt aussieht und bei jedem Laden gleich bleibt.
  const spalten = [
    [92, 100, 96, 88, 100, 74, 0, 98, 94, 100, 82, 100, 91, 0, 97, 100, 86, 64],
    [100, 90, 97, 100, 86, 0, 100, 93, 100, 96, 61, 0, 100, 94, 88, 100, 97, 72],
    [96, 100, 89, 100, 94, 100, 0, 91, 100, -1, 88, 100, 70, 0, 100, 92, 96, 58],
  ];
  return (
    <div ref={blatt} className="gpr-blatt" aria-hidden="true">
      <div className="gpr-blatt-kopf"><i className="gpr-blatt-name" /><span className="gpr-blatt-datum">02.11.2026</span></div>
      <div className="gpr-blatt-linie" />
      <div className="gpr-blatt-titel"><i style={{ width: "94%" }} /><i style={{ width: "71%" }} /></div>
      <div className="gpr-blatt-spalten">
        {spalten.map((zeilen, s) => (
          <div key={s} className="gpr-blatt-spalte">
            {zeilen.map((w, z) => (w === 0
              ? <span key={z} className="gpr-blatt-luft" />
              // -1: die Stelle mit FIAON — sie leuchtet einmal in Glasblau auf und bleibt markiert.
              : w === -1 ? <span key={z} className="gpr-blatt-marke"><span>FIAON</span></span>
                : <i key={z} style={{ width: `${w}%`, ["--z" as string]: String(s * 18 + z) }} />))}
          </div>
        ))}
      </div>
      <span className="gpr-blatt-glanz" />
    </div>
  );
}

/** Der Satz zur Nennung; auf der feinen Startseite beginnt er mit dem Namen des Gründers, und der führt auf seine Seite (E-700). */
function Satz({ text, pfad }: { text: string; pfad: string }) {
  const name = GRUENDER_KOPF.de.h1;
  return text.startsWith(name) ? <><a href={pfad}>{name}</a>{sauber(text.slice(name.length))}</> : <>{sauber(text)}</>;
}

export default function GlobalPresse({ sprache }: { sprache: SatzSprache }) {
  const ref = useRef<HTMLElement>(null);
  const haus = useHaus();
  useEinmalSichtbar(ref, 0, "0px 0px -18% 0px");
  const w = useHaussatz(PRESSE_BUEHNE[sprache === "en" ? "en" : "de"]);
  const zeile = presseZeile(sprache);
  const klammer = zeile.text.indexOf("(");
  return (
    <section ref={ref} className="fg-sek gpr-sek" aria-labelledby="gpr-titel">
      <div className="fg-rahmen">
        <div className="gpr">
          <div className="gpr-text">
            {!haus && <span className="gpr-auge" aria-hidden="true"><span className="gpr-punkt" />{sprache === "en" ? "Press" : "Presse"}</span>}
            {/* Die Presse-Zeile genau im festen Wortlaut (PRESSE_ZEILE) und mit ihrem Link — groß gesetzt, das Datum leiser. */}
            <h2 className="gpr-name" id="gpr-titel">
              <a href={zeile.adresse} target="_blank" rel="noopener noreferrer" aria-label={`${zeile.text} — ${w.fenster}`}>
                {/* Der Name der Zeitung bleibt zusammen: Safari brach sonst „Zitiert in Die | Presse“ um. */}
                {klammer >= 0 ? <>{zeile.text.slice(0, klammer).trimEnd().replace("Die Presse", "Die\u00a0Presse")} <span className="gpr-datum">{zeile.text.slice(klammer)}</span></> : zeile.text}
              </a>
            </h2>
            <p className="gpr-satz">{haus ? <Satz text={w.satz} pfad={GRUENDER_PFAD[sprache === "en" ? "en" : "de"]} /> : w.satz}</p>
            <div className="gpr-fuss">
              <a className="gpr-knopf" href={zeile.adresse} target="_blank" rel="noopener noreferrer" aria-label={`${w.lesen} — ${w.fenster}`}>{w.lesen}<Pfeil /></a>
            </div>
          </div>
          <div className="gpr-bild">{haus ? <><Zeitung sprache={sprache === "en" ? "en" : "de"} /><small className="gpr-art">{ILLUSTRATION[sprache === "en" ? "en" : "de"]}</small></> : <Blatt />}</div>
        </div>
      </div>
    </section>
  );
}
