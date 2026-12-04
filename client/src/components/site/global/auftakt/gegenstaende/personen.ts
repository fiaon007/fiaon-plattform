// ═══════════════════════════════════════════════════════════════════════════
// DIE DREI ECHTEN MENSCHEN (E-542 Bau-3, 03.12.2026)
//
// Eine Stelle für den Auftakt „team“ und die Team-Leiste der Gesprächskarte. Hier steht kein Name und keine Rolle: beides kommt aus
// shared/fiaon-global-team.ts, Bild-Adressen und KI-Hinweis aus shared/fiaon-portraits.ts. Auf den Global-Seiten stehen nur Justin,
// Florentine und Daniel — die übrigen Einträge der Team-Liste sind Symbolbilder und gehören in keinen Auftakt (Bauplan 5).
// Art. 50 Abs. 4 KI-VO: Justins Porträt ist mit KI aus echten Fotos erstellt; `ki` trägt dafür den Hinweis, der am Bild steht.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_TEAM } from "@shared/fiaon-global-team";
import { KI_PORTRAIT_HINWEIS, portraitAlt, portraitMitKi } from "@shared/fiaon-portraits";
import type { AuftaktSprache, GegenstandEigenschaften } from "../typen";

export type MenschKuerzel = GegenstandEigenschaften<"team">["personen"][number];

/** Die Reihenfolge, in der die drei genannt werden. */
export const MENSCHEN: readonly MenschKuerzel[] = ["justin", "florentine", "daniel"];

export interface Mensch {
  kuerzel: MenschKuerzel;
  name: string;
  /** Die Rolle in ihren Teilen („Gründer“, „Geschäftsführer“) — zusammen mit „ · “ ergeben sie wieder den Wortlaut der Team-Liste. */
  rolle: readonly string[];
  /** Alternativtext des Porträts. */
  alt: string;
  /** „Porträt mit KI erstellt“ — nur bei Porträts, die mit KI erstellt sind, sonst null. */
  ki: string | null;
}

export function menschen(welche: readonly MenschKuerzel[], sp: AuftaktSprache): Mensch[] {
  return welche.flatMap((k) => {
    const p = GLOBAL_TEAM.find((x) => x.kuerzel === k);
    return p ? [{ kuerzel: k, name: p.name, rolle: p.rolle[sp].split(" · "), alt: portraitAlt(k, p.name, sp), ki: portraitMitKi(k) ? KI_PORTRAIT_HINWEIS[sp] : null }] : [];
  });
}
