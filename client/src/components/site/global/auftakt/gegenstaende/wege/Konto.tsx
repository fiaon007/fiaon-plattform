// ═══════════════════════════════════════════════════════════════════════════
// DAS GLÄSERNE US-GESCHÄFTSKONTO (E-542 Bau-3, A3, 03.12.2026)
//
// Eine ruhige Kontokarte auf den Namen der Gesellschaft: kein Bankname, kein Kontostand, die Nummern verdeckt. Feine Lichtfäden
// laufen von links zusammen und enden in einem Punkt — Geld, das auf EINEM Konto ankommt. Nie auf AT-/CH-Seiten (E-488).
// Auch klein brauchbar (ab 180 px): der Stapel der Unterlagen zeigt sie am Schluss.
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties } from "react";
import { URKUNDE_WOERTER } from "@shared/fiaon-global-ueberfahrt";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "@/i18n/global-auftakt-wege";
import type { GegenstandEigenschaften } from "../../typen";

/** Verdeckte Ziffern: kleine Linsen im Glas, in Gruppen — es steht nirgends eine Nummer. */
export function Ziffern({ gruppen, ab = 0 }: { gruppen: readonly number[]; ab?: number }) {
  let k = ab;
  return <span className="at-w-ziffern">{gruppen.map((g, i) => <span key={i}>{Array.from({ length: g }, (_, j) => <i key={j} style={{ "--i": k++ } as CSSProperties} />)}</span>)}</span>;
}

/** Neun feine Fäden laufen von links zusammen; sie bleiben über der Zeile mit den Nummern. */
const STROM = Array.from({ length: 9 }, (_, j) => {
  const y = 112 + j * 10, m = 166 + (j - 4) * 4.4, e = 148 + (j - 4) * 0.5;
  return `M-6 ${y.toFixed(1)}C92 ${(y - 26 + j * 5).toFixed(1)} 164 ${(m + 20 - j * 2.4).toFixed(1)} 258 ${m.toFixed(1)}S372 ${(e + 2).toFixed(1)} 424 ${e.toFixed(1)}`;
});

export function GKonto({ sp }: GegenstandEigenschaften<"konto">) {
  const t = GLOBAL_AUFTAKT_WEGE_WOERTER[sp].konto, name = URKUNDE_WOERTER[sp].name;
  return (
    <div className="at-g at-g-konto ue-schrift" aria-hidden="true" style={{ "--at-w-hoehe": "31.4" } as CSSProperties}>
      <div className="at-w-feld">
        <i className="at-w-blatt b2" /><i className="at-w-blatt b1" />
        <div className="at-w-blatt vorn">
          <span className="at-w-strom"><svg viewBox="0 0 460 282" preserveAspectRatio="none" focusable="false">{STROM.map((d, j) => <path key={j} d={d} style={{ strokeOpacity: 0.16 + 0.05 * (4 - Math.abs(j - 4)) }} />)}</svg></span>
          <i className="at-w-muendung" />
          <i className="at-w-rahmen" />
          <div className="at-w-kontokopf"><span>{t.art}</span><em>{t.waehrung}</em></div>
          <div className="at-w-kontoname">{name}</div>
          <div className="at-w-kontofuss">
            <p><small>{t.nummer}</small><Ziffern gruppen={[4, 4, 4]} /></p>
            <p><small>{t.leitzahl}</small><Ziffern gruppen={[9]} ab={12} /></p>
          </div>
          <i className="at-w-glanz" />
        </div>
      </div>
    </div>
  );
}
