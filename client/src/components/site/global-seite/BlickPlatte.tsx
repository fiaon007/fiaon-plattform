// ═══════════════════════════════════════════════════════════════════════════
// „AUF EINEN BLICK“ ALS GLASPLATTE IM KÖRPER DER SEITE (E-542 Bau-3, 03.12.2026)
//
// Justin (28.10.): „Erstes Bild = nur die Bühne, dann atmen“ und (01.12.): erst überzeugen, der Preis im zweiten Bild. Bis heute standen
// die Karteikarte (Merkblatt.tsx) und die Kennziffern im Kopf jeder Unterseite, auf vielen mit Beträgen. Beides zieht hierher, direkt
// nach „Kurz beantwortet“ — als EINE Platte aus demselben Glas wie das Mandat der Startseite:
//   oben       Titel und Kennung der Seite
//   Ziffern    groß und dünn, sie stehen auf einer Lichtlinie (höchstens drei, jede mit ihrem Satz — wie bisher)
//   Angaben    alle Zeilen offen in zwei Spalten; am Telefon eine Klappzeile „Auf einen Blick · n Punkte“, geöffnet alle auf einmal
//   Fuß        Stand und Registereintrag
//
// Nichts fällt weg: Jede Zeile, jede Ziffer, Kennung, Stand und Companies House stehen Zeichen für Zeichen wie in der Karteikarte (auch das
// große „Z“ am Anfang jedes Werts). Alles bleibt im Dokument (<details>). Nur die Beschriftung „Alle Angaben“ braucht es hier nicht mehr.
//
// Bewegung: eigenes data-an — useApfelBewegung lässt die Platte darum in Ruhe (nie doppelt). Das Glas blendet sich selbst ein (E-346).
// A6 (04.12.2026): Wörter vor oder hinter der Zahl („ab“, „mindestens“, „im Jahr“) und das Bindewort in „Fax oder Post“ stehen klein wie ein
// Etikett (wie „MIT IHREM AUFTRAG“ auf dem Mandat) — vorher stand „ab“ allein als Riesenzeile über „1 Mio. US-$“, und eine zweizeilige Ziffer
// ragte über ihre Nachbarn. Der Wortlaut bleibt; nur das Leerzeichen am Etikett hält die Zeile zusammen. Am Telefon steht die Überschrift.
// Das Merkblatt bleibt auf den Anzeigen-Landingpages, wie es ist. Stil: styles/global-auftakt-platte.css (.bp-…).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
import { sauber } from "@/components/site/global/VerkaufSatz";
import { GLOBAL_SEITE_WOERTER } from "@/i18n/global-seite";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-auftakt-platte.css";

export interface BlickPlatteEigenschaften {
  sp: "de" | "en";
  /** s.blick */
  zeilen: readonly (readonly [string, string])[];
  /** s.ziffern — gezeigt werden wie bisher höchstens drei; ohne Ziffern beginnt die Platte mit den Angaben. */
  ziffern?: readonly { wert: string; label: string }[];
  /** s.kennung */
  kennung: string;
  /** „Stand 6. Oktober 2026“ — der fertige Satz der Vorlage. */
  stand: string;
  /** Sprungziel der Platte. */
  id?: string;
}

/** Etikett-Wörter am Rand einer Ziffer und Bindewörter dazwischen (deutsch und englisch, wie sie in den Kennziffern vorkommen). */
const VOR = /^(ab|mindestens|rund|at least|about|from|Nr\.|No\.)\s+(?=\S*\d)/i;
const NACH = /\s+(im Jahr|a year)$/i;
const BINDE = /^(\S+)\s(oder|or)\s(\S+)$/;
interface Teile { vor?: string; kern: string; nach?: string; binde?: readonly [string, string, string] }
export function zifferTeile(wert: string): Teile {
  const b = BINDE.exec(wert);
  if (b) return { kern: wert, binde: [b[1], b[2], b[3]] };
  const v = VOR.exec(wert), rest = v ? wert.slice(v[0].length) : wert, n = NACH.exec(rest);
  return { vor: v?.[1], kern: n ? rest.slice(0, n.index) : rest, nach: n?.[1] };
}
/** Die Ziffer mit kleinen Etiketten — Text Zeichen für Zeichen, die Leerzeichen am Etikett geschützt (die Zeile bricht dort nicht). */
function Ziffer({ wert }: { wert: string }) {
  const t = zifferTeile(wert);
  if (t.binde) return <span>{sauber(t.binde[0])}<small className="bp-binde">{`\u00a0${t.binde[1]}\u00a0`}</small>{sauber(t.binde[2])}</span>;
  return <span>{t.vor && <small className="bp-etikett">{`${t.vor}\u00a0`}</small>}{sauber(t.kern)}{t.nach && <small className="bp-etikett">{`\u00a0${t.nach}`}</small>}</span>;
}

/** Ab hier stehen die Angaben offen in zwei Spalten. */
const BREIT = "(min-width: 721px)";
/** Jeder Wert beginnt groß, nur eine Mail-Adresse bleibt, wie sie ist — dieselbe Regel wie in Merkblatt.tsx (E-542, 02.12.2026). */
const gross = (wert: string) => (/^\S+@/.test(wert) ? wert : wert.charAt(0).toLocaleUpperCase("de") + wert.slice(1));
/** Ungefähre Breite eines Werts in em (dünne Inter): schmale Zeichen zählen weniger, damit „1.000.000 US-$“ so groß steht wie möglich. */
const breiteEm = (t: string) => Array.from(t).reduce((b, z) => b + (/[.,·: ()'’\u00a0]/.test(z) ? 0.25 : /[iljtfrI1\-–|]/.test(z) ? 0.34 : /[mwMW—%]/.test(z) ? 0.86 : /[A-ZÄÖÜ0-9€$§&]/.test(z) ? 0.64 : 0.55) - 0.03, 0);
/**
 * Wie breit muss eine Spalte sein? Kurze Werte bleiben auf einer Zeile („6 Schritte“), lange dürfen zwischen Wörtern brechen — dann zählt ihr
 * breitestes Stück; eine Zahl bleibt dabei bei ihrer Einheit. Der breiteste Wert gibt der ganzen Reihe ihre eine Schriftgröße.
 */
function platz(wert: string): number {
  // Etiketten und Bindewörter sind klein (etwa ein Drittel) und brechen nie.
  const t = zifferTeile(wert);
  if (t.binde) return breiteEm(t.binde[0]) + 0.36 * breiteEm(` ${t.binde[1]} `) + breiteEm(t.binde[2]);
  if (t.vor || t.nach) return platzKern(t.kern) + 0.36 * breiteEm(`${t.vor ?? ""} ${t.nach ?? ""}`);
  return platzKern(wert);
}
function platzKern(wert: string): number {
  const ganz = breiteEm(wert);
  if (ganz <= 5.5) return ganz;
  // Was sauber() zusammenhält (Zahl und Einheit, ein Datum, eine kurze Klammer), zählt als ein Stück.
  const stuecke = wert.replace(/(\d) (€|\$|US-\$|US-Dollar|Mio\.|million)/g, "$1\u00a0$2").replace(/(Mio\.) (US|\$|€)/g, "$1\u00a0$2")
    .replace(/\d{1,2}\.? [A-ZÄÖÜ][a-zäöü]+ \d{4}|\([^()]{1,26}\)/g, (t) => t.replace(/ /g, "\u00a0")).split(" ");
  return Math.max(...stuecke.map(breiteEm));
}

export default function BlickPlatte({ sp, zeilen, ziffern = [], kennung, stand, id = "blick" }: BlickPlatteEigenschaften) {
  const u = GLOBAL_SEITE_WOERTER[sp];
  const ref = useRef<HTMLElement>(null);
  useEinmalSichtbar(ref, 0, "0px 0px -16% 0px");
  const [breit, setBreit] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(BREIT).matches);
  const [offenMobil, setOffenMobil] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.(BREIT);
    const neu = () => setBreit(!!mq?.matches);
    // Auf Papier stehen immer alle Angaben — auch wenn die Klappzeile am Telefon zu war.
    const druck = () => setOffenMobil(true);
    mq?.addEventListener?.("change", neu);
    window.addEventListener("beforeprint", druck);
    return () => { mq?.removeEventListener?.("change", neu); window.removeEventListener("beforeprint", druck); };
  }, []);
  const drei = ziffern.slice(0, 3);

  return (
    <section ref={ref} id={id} className="bp ue-schrift" aria-labelledby={`${id}-titel`}>
      <div className="bp-kopf">
        <h2 className="bp-titel" id={`${id}-titel`}>{u.blick}</h2>
        {breit && <span className="bp-kennung">{kennung}</span>}
      </div>
      {drei.length > 0 && (
        <div className="bp-ziffern" style={{ ["--n" as string]: drei.length, ["--bp-z" as string]: Math.max(3, ...drei.map((z) => platz(z.wert))).toFixed(2) }}>
          {drei.map((z, i) => (
            <div key={z.label} className="bp-ziffer" style={{ ["--i" as string]: i }}>
              <b><Ziffer wert={z.wert} /></b>
              <i aria-hidden="true" />
              <span className="bp-satz">{sauber(z.label)}</span>
            </div>
          ))}
          <i className="bp-linie" aria-hidden="true" />
        </div>
      )}
      <details className="bp-angaben" open={breit || offenMobil} onToggle={(e) => { if (!breit) setOffenMobil((e.currentTarget as HTMLDetailsElement).open); }}>
        {/* Breit ist die Klappzeile weg: Die Überschrift steht oben, die Angaben sind offen. */}
        <summary tabIndex={breit ? -1 : undefined} aria-hidden={breit || undefined}><b>{u.blickPunkte(zeilen.length)}</b>{!breit && <span className="bp-kennung">{kennung}</span>}</summary>
        <dl className="bp-liste">
          {zeilen.map(([k, v], i) => <div key={k} style={{ ["--i" as string]: i }}><dt>{k}</dt><dd>{sauber(gross(v))}</dd></div>)}
        </dl>
      </details>
      <div className="bp-fuss"><span>{stand}</span><span>{`${FIAON_FIRMA.name} · Companies House ${FIAON_FIRMA.companyNo}`}</span></div>
    </section>
  );
}
