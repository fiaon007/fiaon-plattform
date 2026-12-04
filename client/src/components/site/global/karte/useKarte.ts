// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: DIE REACT-HÜLLE (E-542, Kern, 01.12.2026)
//
// useUeberfahrtKarte(ref, …) lädt die Kartendaten (eigener Bündel-Teil, einmal je Sitzung), baut die Karte auf der
// Leinwand und baut sie beim Verlassen wieder ab. React rendert dabei NICHTS je Bild — die Uhr schreibt direkt ins
// Canvas. Im Entwicklungsmodus ruft React Effekte doppelt: Aufbau und Abbau gehen beliebig oft.
//
// Nutzung (Hero):  const leinwand = useRef<HTMLCanvasElement>(null);
//                  const { karte, fehler } = useUeberfahrtKarte(leinwand, { beimVermessen: (k) => … });
//                  useEffect(() => { if (!karte) return; …Uhr starten…; return () => uhr.abbrechen(); }, [karte]);
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type RefObject } from "react";
import { kartendatenSofort, ladeKartendaten } from "./daten";
import { erstelleKarte, type Karte, type KartenOptionen } from "./karte";

export interface KartenHuelleOptionen extends Omit<KartenOptionen, "daten"> {
  /** false = (noch) nicht aufbauen, z. B. solange das Ladebild steht. Standard true. */
  aktiv?: boolean;
}

export interface KartenZustand {
  /** Die fertige Karte — null, solange Daten laden oder nach dem Abbau. */
  karte: Karte | null;
  /** Fehler beim Laden der Daten oder ohne 2D-Canvas (dann nur Text zeigen). */
  fehler: unknown;
}

export function useUeberfahrtKarte(leinwand: RefObject<HTMLCanvasElement | null>, optionen: KartenHuelleOptionen = {}): KartenZustand {
  const [zustand, setZustand] = useState<KartenZustand>({ karte: null, fehler: null });
  // Rückrufe immer frisch, ohne die Karte neu zu bauen.
  const opt = useRef(optionen);
  opt.current = optionen;
  const aktiv = optionen.aktiv ?? true;

  useEffect(() => {
    if (!aktiv) return;
    let weg = false;
    let karte: Karte | null = null;
    const bauen = (daten: NonNullable<ReturnType<typeof kartendatenSofort>>) => {
      const el = leinwand.current;
      if (weg || !el) return;
      try {
        const { aktiv: _aktiv, ...rest } = opt.current;
        void _aktiv;
        karte = erstelleKarte(el, {
          ...rest,
          daten,
          beimVermessen: (k) => opt.current.beimVermessen?.(k),
          danach: opt.current.danach ? (c, k) => opt.current.danach?.(c, k) : undefined,
        });
        setZustand({ karte, fehler: null });
      } catch (e) {
        setZustand({ karte: null, fehler: e });
      }
    };
    const sofort = kartendatenSofort();
    if (sofort) bauen(sofort);
    else ladeKartendaten().then(bauen, (e: unknown) => { if (!weg) setZustand({ karte: null, fehler: e }); });
    return () => {
      weg = true;
      karte?.abbauen();
      karte = null;
      setZustand({ karte: null, fehler: null });
    };
  }, [aktiv, leinwand]);

  return zustand;
}
