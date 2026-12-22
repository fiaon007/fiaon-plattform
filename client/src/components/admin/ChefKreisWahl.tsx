// ═══════════════════════════════════════════════════════════════════════════
// DER SCHALTER „GLOBAL | PRIVAT | ALLE“ (E-568, 22.12.2026)
//
// Justin, 21.12.: „Das gesamte Chef- und Admin-Büro ist 100 % ausgelegt auf Global … die Privatkunden sollen kaum
// Aufmerksamkeit bekommen.“ Seiten, die Firmen und Privatkunden gemischt zeigen, bekommen diesen Schalter.
//
// · Der Kreis steht in der Adresse (?kreis=global|privat). Das Menü des Chefbüros öffnet die Seite mit
//   ?kreis=global (chefbuero-raeume.ts, `start`). Ohne Angabe = „Alle“ — alte Links und /admin bleiben wie bisher.
// · Der Server filtert (server/lib/fiaon-kreis-filter.ts). Merkmal: Bestellung (Kategorie „global“) oder Person
//   (Global-Kunde, E-272). „Privat“ = zugeordnet und nicht Global; Zeilen ohne Zuordnung stehen nur unter „Alle“.
// · Nur Anzeige: Der Schalter schreibt nichts und rechnet keine Summe.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useMemo } from "react";
import { useSearch } from "wouter";
import "@/styles/chef-kreis.css";

export type KreisSicht = "global" | "privat" | "alle";

const WAHL: { key: KreisSicht; label: string; titel: string }[] = [
  { key: "global", label: "Global", titel: "Nur FIAON Global — Firmenkunden" },
  { key: "privat", label: "Privat", titel: "Nur Privatkunden" },
  { key: "alle", label: "Alle", titel: "Alles zusammen — Global, Privat und was keinem Kunden zugeordnet ist" },
];

export function kreisLesen(suche: string): KreisSicht {
  const k = new URLSearchParams(suche).get("kreis");
  return k === "global" || k === "privat" ? k : "alle";
}

/** Der Kreis aus der Adresse — und wie man ihn ändert (die anderen Angaben der Adresse bleiben). */
export function useKreis(): [KreisSicht, (k: KreisSicht) => void] {
  const suche = useSearch();
  const kreis = useMemo(() => kreisLesen(suche), [suche]);
  const setzen = useCallback((k: KreisSicht) => {
    const p = new URLSearchParams(window.location.search);
    if (k === "alle") p.delete("kreis"); else p.set("kreis", k);
    const q = p.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${q ? `?${q}` : ""}${window.location.hash}`);
  }, []);
  return [kreis, setzen];
}

/** Für die Abfrage: "&kreis=global" — bei „Alle“ nichts (der Server antwortet dann wie immer). */
export const kreisAnhang = (k: KreisSicht): string => (k === "alle" ? "" : `&kreis=${k}`);

/** Wie der Kreis in einem Satz heißt — für Zahlen und Leerzustände („nur Global“). */
export const kreisWort = (k: KreisSicht): string => (k === "global" ? "nur Global" : k === "privat" ? "nur Privat" : "Global und Privat zusammen");

export default function ChefKreisWahl({ kreis, onWahl, hinweis }: {
  kreis: KreisSicht;
  onWahl: (k: KreisSicht) => void;
  /** Ein kurzer Satz unter dem Schalter: was genau die gewählte Sicht enthält. */
  hinweis?: Partial<Record<KreisSicht, string>>;
}) {
  const satz = hinweis?.[kreis];
  return (
    <div className="ckw">
      <div className="ckw-wahl" role="radiogroup" aria-label="Welche Kunden?">
        {WAHL.map((w) => (
          <button key={w.key} type="button" role="radio" aria-checked={kreis === w.key} title={w.titel}
                  className={`ckw-knopf${kreis === w.key ? " an" : ""}`}
                  onClick={() => onWahl(w.key)}>{w.label}</button>
        ))}
      </div>
      {satz && <p className="ckw-satz" role="status">{satz}</p>}
    </div>
  );
}
