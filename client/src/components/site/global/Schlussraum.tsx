// ── DER SCHLUSSRAUM DER STARTSEITE (E-698 Teil 3, 01.01.2027) ────────────────
//
// Vorher lag hier ein KI-Bild mit dem Satz „Szene mit KI erstellt“. Jetzt ist es eine berechnete Szene: Tisch, Urkunde, Siegel, Lampe und
// Fenster sind als Körper gebaut, jeder Lichtstrahl ist gerechnet (Programm: 10_Nacharbeit/werkzeuge/schlussraum im Firmenordner). Auf dem
// Tisch liegt das Blatt aus der Überfahrt oben auf der Seite, mit Ihrem Namen in der Sprache der Seite.
//
// Drei Ebenen liegen deckungsgleich übereinander: die Stadt, der Raum bei Nacht, der Raum mit Lampe. Dadurch kann beides echt passieren:
//   · Die Lampe geht an. Es wird kein Schleier weggezogen, sondern vom dunklen auf das beleuchtete Zimmer überblendet, mit Schatten und Spiegelung.
//   · Beim Scrollen wandert die Stadt hinter dem Fensterrahmen ein kleines Stück, wie beim Vorbeigehen.
// Ohne JavaScript, bei „weniger Bewegung“ und im Druck brennt die Lampe von Anfang an.
import { useRef, useState } from "react";
import { GLOBAL_BILDER } from "@/lib/global-bilder";
import { useGeste } from "@/components/site/global/geste";

const R = GLOBAL_BILDER.schlussraum;
const satz = (form: "quer" | "hoch", ebene: string) => R[form].breiten.map((b) => `${R.pfad}-${form}-${ebene}-${b}.webp?v=${R.version} ${b}w`).join(", ");

function Ebene({ name, klasse, alt = "", onDa }: { name: string; klasse: string; alt?: string; onDa?: () => void }) {
  return (
    <picture className={klasse}>
      <source media="(max-width: 1020px)" srcSet={satz("hoch", name)} sizes="(max-width: 720px) 100vw, 60vw" width={R.hoch.masse[0]} height={R.hoch.masse[1]} />
      <img src={`${R.pfad}-quer-${name}-${R.quer.breiten[0]}.webp?v=${R.version}`} srcSet={satz("quer", name)} sizes="100vw" width={R.quer.masse[0]} height={R.quer.masse[1]}
        alt={alt} loading="lazy" decoding="async" onLoad={onDa} ref={onDa ? (el) => { if (el?.complete && el.naturalWidth) onDa(); } : undefined} />
    </picture>
  );
}

export default function Schlussraum({ sprache }: { sprache: "de" | "en" }) {
  const raum = useRef<HTMLDivElement>(null);
  const [da, setDa] = useState(false); // Das Licht geht erst an, wenn das beleuchtete Bild wirklich geladen ist.
  useGeste(raum, 0.45, 0);
  return (
    <div ref={raum} className="fg-schluss-buehne hsr" data-da={da ? "1" : undefined}>
      <Ebene klasse="hsr-stadt" name="stadt" />
      <Ebene klasse="hsr-aus" name={`aus-${sprache}`} />
      <Ebene klasse="hsr-an" name={`an-${sprache}`} alt={R.alt[sprache]} onDa={() => setDa(true)} />
    </div>
  );
}
