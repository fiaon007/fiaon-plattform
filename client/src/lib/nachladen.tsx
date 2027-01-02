// ═══════════════════════════════════════════════════════════════════════════
// SEITEN NACHLADEN, OHNE SIE KÜNSTLICH ZURÜCKZUHALTEN (01.01.2027, E-699/E-700)
//
// Ausfall:  Nach dem Haupt-Skript zeichnete React zuerst den Platzhalter (SeiteLaedt) und hielt die Seite dann mindestens eine halbe
//           Sekunde zurück, auch wenn sie längst da war (React 18: FALLBACK_THROTTLE_MS). Das traf jeden ersten Aufruf jeder Seite.
// Jetzt:    main.tsx holt die Seite zur Adresse (App.tsx, seiteVorladen), bevor React das erste Mal zeichnet. Ist sie da, zeichnet
//           `nachladen` sie sofort, ohne Platzhalter. Sonst verhält es sich genau wie React.lazy.
// ═══════════════════════════════════════════════════════════════════════════
import { createElement, lazy, useState, type ComponentType, type LazyExoticComponent } from "react";

/** Nach außen dasselbe wie React.lazy, dazu `vorladen`. */
export type Nachladbar<T extends ComponentType<any>> = LazyExoticComponent<T> & { vorladen: () => Promise<unknown> };

export function nachladen<T extends ComponentType<any>>(holen: () => Promise<{ default: T }>): Nachladbar<T> {
  let da: T | null = null;
  let lauf: Promise<{ default: T }> | null = null;
  const laden = () => (lauf ??= holen().then((m) => { da = m.default; return m; }, (fehler) => { lauf = null; throw fehler; }));
  const Spaeter = lazy(laden) as unknown as ComponentType<any>;
  // useState: Die Wahl bleibt, solange die Seite steht. Sonst würde sie neu aufgebaut, sobald `da` sich ändert.
  const Seite = (p: Record<string, unknown>) => { const [Teil] = useState<ComponentType<any>>(() => da ?? Spaeter); return createElement(Teil, p); };
  return Object.assign(Seite, { vorladen: laden }) as unknown as Nachladbar<T>;
}
