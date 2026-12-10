// ═══════════════════════════════════════════════════════════════════════════
// /agent/flur — Raum „Team“, Teil „Wer ist da“ (seit 23.08.2026; E-567, 09.12.2026: neuer Office-Stil)
//
// Seit E-567 sind Flur und Team-Feed EIN Raum (./team-raum.tsx). Diese Adresse bleibt und öffnet ihn mit „Wer ist da“
// vorn (am Handy; am Rechner steht beides nebeneinander). Präsenz wie bisher aus GET /agent/flur (alle 60 s), der
// eigene Status aus dem Office-Rahmen (POST /agent/praesenz), die Zahl neuer Beiträge aus GET /agent/space/ungelesen.
// ═══════════════════════════════════════════════════════════════════════════
import { AgentShell } from "./shared";
import { TeamRaum } from "./team-raum";

export default function AgentFlurPage() { return <AgentShell><TeamRaum start="leute" /></AgentShell>; }
