// ═══════════════════════════════════════════════════════════════════════════
// /agent/space — Raum „Team“, Teil „Team-Feed“ (neu gebaut 23.08.2026; E-567, 09.12.2026: neuer Office-Stil)
//
// Seit E-567 sind Team-Feed und Flur EIN Raum (./team-raum.tsx). Diese Adresse bleibt und öffnet ihn mit dem Feed vorn
// (am Handy; am Rechner steht beides nebeneinander). Alle Funktionen und Endpunkte sind dieselben wie vorher.
// Die alte Seite bleibt als /agent/space-alt erreichbar; /admin/space und das Chefbüro nutzen weiter space.tsx.
// ═══════════════════════════════════════════════════════════════════════════
import { AgentShell } from "./shared";
import { TeamRaum } from "./team-raum";

export default function AgentSpaceNeuPage() {
  return <AgentShell><TeamRaum start="feed" /></AgentShell>;
}
