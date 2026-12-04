// ═══════════════════════════════════════════════════════════════════════════
// FAMILIE „MENSCHEN UND BELEGE“ — EIN NACHGELADENER BÜNDEL-TEIL (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// Team, Registersiegel, Zeitungsblatt (register.tsx lädt nur die Werkstatt, die eine Seite braucht). Nur die drei echten Menschen,
// der KI-Hinweis zu Justins Porträt steht im Baustein selbst direkt am Bild.
// ═══════════════════════════════════════════════════════════════════════════
import type { AuftaktGegenstand, AuftaktSprache } from "../typen";
import { GPresse, GRegister, GTeam } from "./Menschen";

export default function FamilieMenschen({ g, sp }: { g: AuftaktGegenstand; sp: AuftaktSprache }) {
  switch (g.art) {
    case "team": return <GTeam sp={sp} personen={g.personen} stationen={g.stationen} />;
    case "register": return <GRegister sp={sp} />;
    case "presse": return <GPresse sp={sp} />;
    default: return null;
  }
}
