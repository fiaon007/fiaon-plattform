// E-629 (23.12.2026): Eine Staatsseite holt nur den Datensatz IHRES Staats (eigene kleine Datei je Staat), nie alle 51.
import type { GlobalSeite } from "@shared/fiaon-global-seiten/typen";
import { staatAusPfad } from "@shared/fiaon-global-seiten/us-staaten/liste";
import type { StaatDaten } from "@shared/fiaon-global-seiten/us-staaten/typen";

const DATEIEN = import.meta.glob<{ default: StaatDaten }>("../../../shared/fiaon-global-seiten/us-staaten/daten/*.json");

/** Verspricht die Seite zum Pfad — oder null, wenn es keine Staatsseite ist. */
export function staatSeiteLaden(pfad: string): Promise<GlobalSeite> | null {
  const t = staatAusPfad(pfad);
  if (!t) return null;
  const datei = DATEIEN[`../../../shared/fiaon-global-seiten/us-staaten/daten/${t.staat.code.toLowerCase()}.json`];
  if (!datei) return null;
  return Promise.all([datei(), import("@shared/fiaon-global-seiten/us-staaten/seite")]).then(([d, m]) => m.staatSeite(d.default, t.sprache));
}
