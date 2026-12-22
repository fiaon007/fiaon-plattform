// ═══════════════════════════════════════════════════════════════════════════
// /admin → CHEFBÜRO (E-568, 21.12.2026)
//
// Jede /admin-Seite dieser Liste (chefbuero-raeume.ts › ADMIN_ZU_SLUG) läuft im Chefbüro als dieselbe Komponente. Wer im
// Chefbüro angemeldet ist UND den Reiter dort öffnen darf, landet gleich dort — mit denselben Suchangaben und Ankern.
// ALLE anderen (nur mit Zahlencode, Mitarbeiter, zu niedrige Stufe, Server antwortet nicht) sehen /admin wie immer:
// Niemand verliert einen Zugang, und keine Tür geht auf, die vorher zu war.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { adminZiel, stufeReicht, type ChefStufe } from "./chefbuero-raeume";

export default function AdminUmzug({ children }: { children: ReactNode }) {
  const [pfad, navigate] = useLocation();
  const [bleibt, setBleibt] = useState(() => !adminZiel(pfad));
  useEffect(() => {
    const z = adminZiel(pfad, window.location.search, window.location.hash);
    if (!z) { setBleibt(true); return; }
    let weg = false;
    fetch("/api/fiaon/chef/status", { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (weg) return;
        const stufe = (["inhaber", "geschaeftsfuehrung", "leitung"] as ChefStufe[]).find((s) => s === j?.stufe);
        if (j?.angemeldet === true && stufe && stufeReicht(stufe, z.mindest)) navigate(z.ziel, { replace: true });
        else setBleibt(true);
      })
      .catch(() => { if (!weg) setBleibt(true); });
    return () => { weg = true; };
  }, [pfad, navigate]);
  if (!bleibt) return <div style={{ minHeight: "100vh", background: "#f5f5f7" }} role="status" aria-label="Wird geöffnet" />;
  return <>{children}</>;
}
