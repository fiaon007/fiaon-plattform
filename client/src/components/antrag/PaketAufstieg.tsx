// ═══════════════════════════════════════════════════════════════════════════
// PaketAufstieg — der Moment nach der Freigabe (22.09.2026, E-210)
//
// Justin: „am Ende auch sowas vorstellen wie: ‚Sie wurden auch für folgendes
// Paket akzeptiert‘ — und dann schlagen wir alle Pakete perfekt vor."
//
// Hier steht der Mensch auf dem höchsten Punkt des Antrags: Die Prüfung ist
// durch, die Zahl steht groß auf dem Bildschirm. Genau jetzt zeigt diese
// Fläche, was daneben noch offen steht — nicht als Verkaufsdruck, sondern als
// Tür, die schon aufgeht: gleiche Angaben, gleicher Antrag, ein Klick.
//
// Bewusst NUR nach oben: Wer Pro gewählt hat, sieht Ultra und High End. Ein
// Rückwärtsgang wäre hier nur ein Anlass, kleiner zu denken.
//
// Wortregeln: keine Empfehlung („empfehlen" ist ein verbotenes Wort), keine
// Zusage der Bank. Freigegeben ist das FIAON-Programm — dieselbe Sprache wie
// „Genehmigt mit …" eine Zeile darüber.
//
// E-699 (01.01.2027): die Metallkarten und das Maß der Privat-Seiten (styles/antrag-haus.css, ant-aufstieg), Wortlaut unverändert.
// ═══════════════════════════════════════════════════════════════════════════

import { PaketKarte } from "@/components/site/privat/PaketKarte";

export interface AufstiegPaket {
  key: string; name: string; sub: string; fee: number; lim: number;
  bg: string; feats: readonly string[] | string[];
}

const eur = (n: number) => `${n.toLocaleString("de-DE")} €`;
const euroFein = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

export function PaketAufstieg({
  pakete, aktuell, onWechsel, gewechseltZu,
}: {
  pakete: readonly AufstiegPaket[];
  aktuell: AufstiegPaket;
  onWechsel: (p: AufstiegPaket) => void;
  /** Auf dieses Paket wurde gerade gewechselt — für die Bestätigung. */
  gewechseltZu?: string | null;
}) {
  const hoeher = pakete.filter((p) => p.lim > aktuell.lim);
  if (hoeher.length === 0) {
    return <p className="ant-aufstieg-ende">Sie sind im größten Paket freigegeben – mehr geht bei FIAON nicht.</p>;
  }

  return (
    <section className="ant-aufstieg" aria-label="Weitere freigegebene Pakete">
      <div className="kopf">
        <p className="ant-marke">Ebenfalls freigegeben</p>
        <h3>Ihre Prüfung reicht über {aktuell.name} hinaus.</h3>
        <p>
          Diese Pakete sind für Sie ebenfalls freigegeben. Ein Klick genügt – Ihre Angaben bleiben, der Antrag läuft
          einfach im größeren Rahmen weiter.
        </p>
      </div>

      <div className="reihe" data-zahl={hoeher.length}>
        {hoeher.map((p, i) => {
          const hoechstes = i === hoeher.length - 1;
          const mehrLimit = p.lim - aktuell.lim;
          const mehrGebuehr = p.fee - aktuell.fee;
          const gerade = gewechseltZu === p.key;
          return (
            <article key={p.key}>
              <p className="band">{hoechstes ? "Größter Sprung" : ""}</p>
              <PaketKarte art={p.key} inhaber="Ihr Name" />
              <p className="zahl">{eur(p.lim)}</p>
              <p className="mehr"><b>+{eur(mehrLimit)}</b> gegenüber {aktuell.name}</p>
              <p className="name">{p.name}<span> · {p.sub}</span></p>
              <ul className="dk-liste">{p.feats.slice(0, 3).map((f) => <li key={f}>{f}</li>)}</ul>
              <p className="preis">{euroFein(p.fee)} monatlich · {mehrGebuehr > 0 ? `${euroFein(mehrGebuehr)} mehr als jetzt` : "gleicher Beitrag"}</p>
              <button type="button" onClick={() => onWechsel(p)} disabled={gerade} className={`dk-knopf${hoechstes ? "" : " still"}`}>
                {gerade ? "Gewählt" : `Auf ${p.name} wechseln`}
              </button>
            </article>
          );
        })}
      </div>

      <p className="fuss">Sie bleiben in Ihrem Antrag – nichts wird neu geprüft, nichts geht verloren.</p>
    </section>
  );
}

export default PaketAufstieg;
