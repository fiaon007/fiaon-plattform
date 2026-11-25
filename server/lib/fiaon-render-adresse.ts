// ═══════════════════════════════════════════════════════════════════════════
// RENDER-ADRESSEN → fiaon.com, DAUERHAFT (E-530 A16, 25.11.2026)
//
// Befund 25.11. (curl): Die Render-Adressen beantworteten Seitenaufrufe selbst bzw. leiteten mit 302 („vorübergehend“)
// weiter. Für Suchmaschinen ist eine 302 kein Umzug — Links auf die Render-Adresse (alte WhatsApps, LinkedIn) bündeln sich
// nicht auf fiaon.com, und die Render-Adresse selbst ist eine zweite Website mit demselben Inhalt.
//
// Jetzt (server/index.ts, ganz vorn): Ruft jemand diesen Dienst über eine *.onrender.com-Adresse auf, kommt 301 auf
// https://fiaon.com mit demselben Pfad und derselben Abfrage — auch /start (die Seite selbst bleibt Byte für Byte, wie sie
// ist). Nur Seitenaufrufe (GET/HEAD): Schnittstellen (/api, Webhooks, Twilio) und /healthz (der Gesundheitspfad für
// Render) bleiben unter jeder Adresse erreichbar. Maßgeblich ist der Host, den der Besucher aufgerufen hat (X-Forwarded-Host
// vor Host) — Aufrufe über fiaon.com springen so nie im Kreis. Nur im Betrieb (NODE_ENV=production).
//
// Grenze: fiaon-plattform.onrender.com (die feste Lead-Adresse aus E-200) ist ein EIGENER Weiterleitungs-Dienst bei Render
// mit einem Node-Einzeiler als Start-Befehl — außerhalb dieses Codes. Seine 302 wird erst zur 301, wenn dort der
// Start-Befehl geändert wird (Render-API, nur mit Justins Wort — der Dienst trägt die Lead-Adresse und wird sonst nicht angefasst).
// ═══════════════════════════════════════════════════════════════════════════

/** Das Ziel der Weiterleitung — oder null, wenn der Aufruf bleibt, wo er ist. Rein, ohne Express. */
export function renderAdresseZiel(host: string, methode: string, pfad: string, originalUrl: string): string | null {
  const h = String(host || "").split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
  if (!h.endsWith(".onrender.com")) return null;
  if (methode !== "GET" && methode !== "HEAD") return null;
  if (pfad === "/healthz" || pfad === "/api" || pfad.startsWith("/api/")) return null;
  const rest = String(originalUrl || "/");
  // „//fremd.example“ hinter fiaon.com bleibt ein Pfad auf fiaon.com — der Host im Ziel steht fest.
  return `https://fiaon.com${rest.startsWith("/") ? rest : `/${rest}`}`;
}
