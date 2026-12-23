// ═══════════════════════════════════════════════════════════════════════════
// VORTEILE UND NACHTEILE NEBENEINANDER (E-629, 23.12.2026)
// Justin: „schreibe zu JEDEN Bundesstaat eine Vor und Nachteile liste“ — zwei Glasplatten, links dafür, rechts dagegen. Die Zeichen
// zeichnen sich beim Hineinscrollen nacheinander (nur stroke-dashoffset und transform; „weniger Bewegung“ zeigt sofort das Ende).
// ═══════════════════════════════════════════════════════════════════════════
import { sauber as W } from "@/components/site/global/VerkaufSatz";
import "@/styles/global-staaten.css";

interface Seite { titel: string; punkte: string[] }

function Platte({ art, seite }: { art: "plus" | "minus"; seite: Seite }) {
  return (
    <div className={`fw-platte ${art}`}>
      <h3>{seite.titel}</h3>
      <ul>
        {seite.punkte.map((p, i) => (
          <li key={p} style={{ ["--i" as string]: i }}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="10.5" />
              {art === "plus" ? <path d="M7.4 12.4l3.1 3.1 6.2-6.7" pathLength="1" /> : <path d="M7.6 12h8.8" pathLength="1" />}
            </svg>
            <span>{W(p)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function FuerWider({ plus, minus }: { plus: Seite; minus: Seite }) {
  return <div className="fw"><Platte art="plus" seite={plus} /><Platte art="minus" seite={minus} /></div>;
}
