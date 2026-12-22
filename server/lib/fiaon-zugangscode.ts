// ═══════════════════════════════════════════════════════════════════════════
// DER ZUGANGSCODE — EINE QUELLE FÜR /admin-TÜR UND CHEF-ANMELDUNG (22.12.2026)
//
// Ausfall: Beide Türen (fiaon-admin-zugang.ts, fiaon-chef-zugang.ts) nahmen
// `process.env.ADMIN_ACCESS_CODE || "<fester Wert>"`. Das Repo ist öffentlich —
// fehlte die Variable je auf einem Server, öffnete ein Code, den jeder lesen kann.
//
// Jetzt: In Produktion (NODE_ENV=production oder auf Render) ohne gesetzte
// Variable gibt es KEINEN gültigen Code — die Tür bleibt zu (fail closed).
// Lokal (Entwicklung, Prüfstände) gilt weiter der bekannte Entwicklungs-Code,
// damit die Prüfskripte ohne .env-Pflege laufen. Ist die Variable gesetzt
// (so auf Render), ändert sich nichts.
// ═══════════════════════════════════════════════════════════════════════════

/** Nur für lokale Entwicklung und Prüfstände — in Produktion nie gültig. */
const LOKALER_ENTWICKLUNGS_CODE = "20032017";

/** Läuft dieser Prozess als echter Server (Produktion)? */
export function istProduktion(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV === "production" || !!env.RENDER || !!env.RENDER_SERVICE_ID;
}

/**
 * Der gültige Zugangscode, oder `null` = Tür zu (Produktion ohne Variable).
 * Ein `null` darf nie mit einer Eingabe übereinstimmen — die Aufrufer prüfen das.
 */
export function zugangsCode(env: NodeJS.ProcessEnv = process.env): string | null {
  const gesetzt = String(env.ADMIN_ACCESS_CODE ?? "").trim();
  if (gesetzt) return gesetzt;
  if (istProduktion(env)) return null;
  return LOKALER_ENTWICKLUNGS_CODE;
}

let gewarnt = false;
/** Einmal laut sagen, wenn die Tür wegen fehlender Variable zu ist. */
export function zugangsCodeFehltWarnen(): void {
  if (gewarnt || zugangsCode() !== null) return;
  gewarnt = true;
  console.error("[ZUGANG] ADMIN_ACCESS_CODE ist in Produktion nicht gesetzt — Code-Zugang gesperrt (fail closed).");
}
