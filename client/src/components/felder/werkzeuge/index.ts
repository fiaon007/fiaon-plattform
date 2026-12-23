// Je Leistung ein eigenes Werkzeug: Datei <slug>.tsx mit einem Default-Export. Jedes lädt erst, wenn seine Seite geöffnet wird.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
const module = import.meta.glob<{ default: ComponentType }>(["./*.tsx", "!./teile.tsx"]);
const fertig = new Map<string, LazyExoticComponent<ComponentType>>();
export function werkzeugVon(slug: string): LazyExoticComponent<ComponentType> | null {
  const laden = module[`./${slug}.tsx`]; if (!laden) return null;
  if (!fertig.has(slug)) fertig.set(slug, lazy(laden));
  return fertig.get(slug)!;
}
