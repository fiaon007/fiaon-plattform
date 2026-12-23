// Je Leistung ein eigenes Werkzeug: Datei <slug>.tsx mit einem Default-Export, englisch in en/<slug>.tsx. Jedes lädt erst, wenn seine Seite geöffnet wird.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
const module = import.meta.glob<{ default: ComponentType }>(["./*.tsx", "./en/*.tsx", "!./teile.tsx", "!./en/teile.tsx"]);
const fertig = new Map<string, LazyExoticComponent<ComponentType>>();
export function werkzeugVon(slug: string, sprache: "de" | "en" = "de"): LazyExoticComponent<ComponentType> | null {
  const k = sprache === "en" ? `./en/${slug}.tsx` : `./${slug}.tsx`; const laden = module[k]; if (!laden) return null;
  if (!fertig.has(k)) fertig.set(k, lazy(laden));
  return fertig.get(k)!;
}
