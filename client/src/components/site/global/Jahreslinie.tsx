// DAS JAHR EINER US-GESELLSCHAFT (E-698 Teil 5, 02.01.2027)
//
// Auf der feinen Startseite statt der Uhr: zwölf Monate auf einer Linie, darauf die zwei Termine, um die es in der Jahresbetreuung geht. Der zweite
// richtet sich nach dem Bundesstaat, den man oben auf der Karte gewählt hat (ohne Wahl Delaware, wie auf der Urkunde). Die Tage stehen in
// i18n/startseite-haus.ts und werden gegen shared/fiaon-global-bundesstaaten.ts geprüft (scripts/pruef-startseite-saetze.ts).
import type { CSSProperties } from "react";
import { useHausworte } from "@/components/site/global/hausansicht";

/** Monate seit Jahresbeginn; Wyoming hat keinen festen Tag, dort zählt der Gründungsmonat. */
const LAGE: Record<string, number | null> = { bund: 3 + 14 / 30, delaware: 5, florida: 4, wyoming: null };
const MONATE = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

export function Jahreslinie({ sprache, staat }: { sprache: "de" | "en"; staat: "delaware" | "florida" | "wyoming" }) {
  const w = useHausworte(sprache)?.jahr;
  if (!w) return null;
  const termine = [["bund", w.bund], [staat, w.staaten[staat]]] as const;
  return (
    <div className="hsj">
      <ul className="hsj-termine" aria-label={w.bild}>
        {termine.map(([id, [tag, was]]) => (
          <li key={id} data-fest={LAGE[id] === null ? undefined : ""} style={{ "--x": ((LAGE[id] ?? LAGE.bund!) / 12).toFixed(4) } as CSSProperties}><b>{tag}</b><span>{was}</span></li>
        ))}
      </ul>
      <ol className="hsj-monate" aria-hidden="true">{MONATE.map((m, i) => <li key={i}>{m}</li>)}</ol>
    </div>
  );
}
