// ═══════════════════════════════════════════════════════════════════════════
// DER WEG AUF DEN UNTERSEITEN — BAUSTEIN „etappen“ (06.10.2026, E-293; neu gezeichnet 01.01.2027, E-699)
//
// Eine Linie von oben nach unten, an ihr die Stationen: links der Titel mit seiner Dauer, rechts der Text. Die Linie steht immer dort, wo
// gerade gelesen wird, und jede Ziffer füllt sich, wenn die Linie sie erreicht. Das ist ein echter Ablauf, darum (und nur darum) Ziffern.
//
// Titel, Dauer UND Text stehen sichtbar: Sie sind Inhalt der Seite und stehen im Korpus für Suchmaschinen (blockAlsText in
// shared/fiaon-global-seiten). Die Bewegung macht allein das Stilblatt (animation-timeline, styles/unterseiten-haus.css, .bw-…);
// kann der Browser das nicht oder ist „weniger Bewegung“ gewünscht, ist die Linie ganz gezogen und jede Ziffer gefüllt.
// Vorher (E-293): steigende Stufen-Linie mit römischen Ziffern, quer bis vier Stationen, sonst ein senkrechter Faden.
// ═══════════════════════════════════════════════════════════════════════════
export interface SeitenEtappe { titel: string; dauer?: string; text: string }

export default function SeitenWeg({ etappen }: { etappen: SeitenEtappe[] }) {
  return (
    <div className="bw">
      <span className="bw-spur" aria-hidden="true"><i /></span>
      <ol>
        {etappen.map((e, i) => (
          <li key={e.titel} className="bw-station">
            <span className="bw-zahl" aria-hidden="true">{i + 1}</span>
            <div className="bw-titel"><h3>{e.titel}</h3>{e.dauer && <span className="dauer">{e.dauer}</span>}</div>
            <p>{e.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
