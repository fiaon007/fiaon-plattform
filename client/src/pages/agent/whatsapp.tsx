// ═══════════════════════════════════════════════════════════════════════════
// /agent/whatsapp — der Chat mit den eigenen Kunden (23.09.2026, E-210)
//
// Justin: „Wir brauchen auch für die Mitarbeiter, Chef und einfach jeden einen
// Bereich der WHATSAPP heißt … wo die Mitarbeiter mit den Kunden schreiben
// können."
//
// Die Seite selbst ist nur die Tür. Der Unterschied entsteht auf dem Server — der Mitarbeiter sieht die Gespräche
// SEINER Menschen, die Leitung alle.
//
// E-567 (09.12.2026): Im NEUEN Office steht der Raum im neuen Stil (whatsapp-neu.tsx — hell, kein Blau, Liste · Chat ·
// Kontaktinfo, jede Rückmeldung im Bild). In der ALTEN Ansicht bleibt alles, wie es war: der Raum aus
// components/whatsapp/WhatsAppRaum.tsx (den nutzt auch das Chefbüro) mit seiner eigenen dunklen Bühne.
//
// 28.09.2026 (E-248): Der alte Raum bringt seine eigene dunkle Bühne mit (`dunkel(true)`); ohne sie lag er
// halbtransparent auf der hellen Office-Glasfläche. Die Office-Hülle setzt `dunkel` bei jedem Seitenwechsel zurück.
// E-IT-H (08.10.2026, Punkt 15): `vollflaeche(true)` — der alte Raum füllt das Fenster (ohne den 1440-px-Deckel der
// Hülle, Höhe bis zum Rand, die Seite rollt nicht). Auch das setzt die Hülle beim Seitenwechsel zurück.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect } from "react";
import { AgentShell } from "./shared";
import { useOffice } from "./OfficeShell";
import { useNeueSeite } from "./office-neu/bausteine";
import WhatsAppRaum from "@/components/whatsapp/WhatsAppRaum";
import { WhatsAppNeu } from "./whatsapp-neu";

/** Alte Ansicht: unverändert der bisherige Raum in seiner dunklen Vollfläche. */
function AltInnen() {
  const { dunkel, vollflaeche } = useOffice();
  useEffect(() => { dunkel(true); vollflaeche(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <WhatsAppRaum basis="/agent/whatsapp" telefon="softphone" />;
}

function Innen() {
  const neu = useNeueSeite("WhatsApp");
  return neu ? <WhatsAppNeu /> : <AltInnen />;
}

export default function AgentWhatsAppSeite() {
  return (
    <AgentShell>
      <Innen />
    </AgentShell>
  );
}
