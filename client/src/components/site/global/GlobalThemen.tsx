// ═══════════════════════════════════════════════════════════════════════════
// STARTSEITE: „NACH THEMA“ — zwölf Fachseiten mit eigenem Ankertext (25.11.2026, E-530 Korb A Teil 2, A7a)
//
// Die Startseite ist die stärkste Seite von fiaon.com. Bis heute führte sie im Text nur zu sechs Zielen. Dieser Abschnitt
// gibt ihre Kraft an zwölf Fachseiten weiter: links Gründung, Steuernummern und Pflichten, rechts Bundesstaat und Herkunft.
// Gestaltung wie die Nachbarn der Startseite: eine helle Glasfläche, dünne Schrift, Haarlinien, ein Pfeil je Zeile —
// wenig Text, jede Zeile ein Weg. Bewegung genau einmal beim Hineinscrollen (useEinmalSichtbar); bei „weniger Bewegung“
// steht alles still.
// Wortlaut und Ziele: shared/fiaon-global-seiten/startseite-themen.ts — dieselbe Quelle wie der Vorab-Text für
// Suchmaschinen (shared/fiaon-seo-seiten.ts). Stil: styles/global-themen.css (Präfix gth-).
// ═══════════════════════════════════════════════════════════════════════════
import { useRef } from "react";
import { START_THEMEN } from "@shared/fiaon-global-seiten/startseite-themen";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
import "@/styles/global-tokens.css";
import "@/styles/global-themen.css";

function Pfeil() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function GlobalThemen({ sprache }: { sprache: "de" | "en" }) {
  const ref = useRef<HTMLElement>(null);
  useEinmalSichtbar(ref, 0, "0px 0px -18% 0px");
  const t = START_THEMEN[sprache === "en" ? "en" : "de"];
  return (
    <section ref={ref} id="themen" className="fg-sek gth-sek" aria-labelledby="gth-titel" style={{ scrollMarginTop: 72 }}>
      <div className="fg-rahmen">
        <div className="gth">
          <div className="gth-kopf">
            <span className="fg-auge">{t.auge}</span>
            <h2 className="fg-h2" id="gth-titel">{t.h2}</h2>
          </div>
          <div className="gth-gruppen">
            {t.gruppen.map((g, gi) => (
              <nav key={g.titel} className="gth-gruppe" aria-label={g.titel}>
                <h3 className="gth-gruppe-titel">{g.titel}</h3>
                <ul>
                  {g.links.map((l, i) => (
                    <li key={l.pfad} style={{ ["--i" as string]: String(gi * g.links.length + i) }}>
                      <a href={l.pfad}><span>{l.text}</span><Pfeil /></a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
