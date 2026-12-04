// ═══════════════════════════════════════════════════════════════════════════
// DIE TEAM-LEISTE IN DER GESPRÄCHSKARTE (E-542 Bau-3, 03.12.2026)
//
// Drei runde Porträts mit Name und Rolle, darüber „Die Menschen hinter Ihrem Mandat.“ — so stehen die echten Menschen auf jeder Unterseite,
// ohne dass ein Seitentext angefasst wird. Nur Justin, Florentine und Daniel (personen.ts). Kein Versprechen, mit wem das Gespräch stattfindet.
// Der KI-Hinweis steht direkt an Justins Bild (Art. 50 Abs. 4 KI-VO). Die Leiste bewegt sich nicht selbst: Die Karte gleitet als Ganzes herein
// (useApfelBewegung). Stil: styles/global-auftakt-platte.css (.tl-…), Augenhöhe der Porträts in global-auftakt-gesichter.css.
// ═══════════════════════════════════════════════════════════════════════════
import { useId } from "react";
import { AUFTAKT_MENSCHEN } from "@/i18n/global-auftakt-menschen";
import { teamFotoMittel } from "@shared/fiaon-global-team";
import { MENSCHEN, menschen } from "@/components/site/global/auftakt/gegenstaende/personen";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-auftakt-gesichter.css";
import "@/styles/global-auftakt-platte.css";

export default function TeamLeiste({ sp }: { sp: "de" | "en" }) {
  const id = useId();
  return (
    <div className="tl ue-schrift">
      <p className="tl-titel" id={id}>{AUFTAKT_MENSCHEN[sp].menschen}</p>
      <ul className="tl-reihe" role="list" aria-labelledby={id}>
        {menschen(MENSCHEN, sp).map((m) => (
          <li key={m.kuerzel} className="tl-mensch">
            {/* das mittlere Bild (8–13 KB): weiter gefasst als das kleine, dem im Rund das Kinn fehlt */}
            <span className="tl-foto" data-wer={m.kuerzel}><img src={teamFotoMittel(m.kuerzel)} alt={m.alt} width={344} height={344} loading="lazy" decoding="async" /></span>
            {m.ki && <small className="tl-ki">{m.ki}</small>}
            <span className="tl-wer">
              <span className="tl-name">{m.name}</span>
              {/* je Teil der Rolle eine Zeile; der Punkt dazwischen bleibt Text (Vorleser, Kopieren) */}
              <span className="tl-rolle">{m.rolle.map((r, i) => <span key={r}>{i > 0 && <i> · </i>}{r}</span>)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
