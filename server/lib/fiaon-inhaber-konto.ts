// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): IST DIESES KONTO DAS DES INHABERS?
//
// Justin telefoniert über sein eigenes Office-Konto. Das trägt das Merkmal „Testkonto“ (damit er in keiner Verteilung und keiner
// Auswertung auftaucht) — und genau deshalb landete alles, was „der Anrufer bekommt es“ hieß, bei jemand anderem: Aufgaben aus
// seinen Gesprächen gingen an den ersten Vertriebsleiter (empfaengerNachId nimmt keine Testkonten), Erinnerungen an die zuständige
// Person. Diese eine Frage entscheidet jetzt, dass es auf SEIN Brett und an SEINE Adresse geht.
//
// Maßgeblich ist die Chefbüro-Stufe (fiaon_agents.admin_stufe = „inhaber“, fiaon-chef-zugang.ts); fehlt die Spalte noch (frische
// Datenbank), zählt das Gründer-Konto. Wirft nie: Im Zweifel „nein“ — dann bleibt alles wie bei einem Mitarbeiter.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";

type Lauf = typeof sqlPool;

export async function istInhaberKonto(agentId: number | null | undefined, lauf: Lauf = sqlPool): Promise<boolean> {
  const id = Number(agentId);
  if (!Number.isInteger(id) || id <= 0) return false;
  try {
    // to_jsonb statt der Spalte selbst: Sie entsteht erst mit dem Chefbüro (Muster requireAgent in fiaon-agent.ts).
    const [a] = (await lauf`
      SELECT jsonb_exists(to_jsonb(fa), 'admin_stufe') AS spalte, TRIM(COALESCE(to_jsonb(fa) ->> 'admin_stufe', '')) AS stufe
        FROM fiaon_agents fa WHERE fa.id = ${id}`) as any[];
    if (!a) return false;
    if (a.spalte) return String(a.stufe) === "inhaber";
  } catch { return false; }
  try {
    const { gruenderAgentId } = await import("../routes/fiaon-gruender-termin");
    return Number(await gruenderAgentId()) === id;
  } catch { return false; }
}
