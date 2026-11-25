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
// Render) bleiben unter jeder Adresse erreichbar. Maßgeblich ist NUR der Host-Kopf: Render reicht ihn so durch, wie der
// Besucher ihn aufgerufen hat (fiaon.com bzw. *.onrender.com). X-Forwarded-Host zählt bewusst NICHT — den kann jeder Aufrufer
// selbst setzen; eine Anfrage an fiaon.com mit „X-Forwarded-Host: x.onrender.com“ bekäme sonst eine 301 auf sich selbst (eine
// Schleife, die ein künftiger Zwischenspeicher am Rand allen ausliefern würde). Nur im Betrieb (NODE_ENV=production).
//
// Grenze: fiaon-plattform.onrender.com (die feste Lead-Adresse aus E-200) ist ein EIGENER Weiterleitungs-Dienst bei Render
// mit einem Node-Einzeiler als Start-Befehl — außerhalb dieses Codes. Seine 302 wird erst zur 301, wenn dort der
// Start-Befehl geändert wird (Render-API, nur mit Justins Wort — der Dienst trägt die Lead-Adresse und wird sonst nicht angefasst).
// ═══════════════════════════════════════════════════════════════════════════
import type { NextFunction, Request, Response } from "express";

/** Das Ziel der Weiterleitung — oder null, wenn der Aufruf bleibt, wo er ist. Rein, ohne Express. */
export function renderAdresseZiel(host: string, methode: string, pfad: string, originalUrl: string): string | null {
  const h = String(host || "").split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
  if (!h.endsWith(".onrender.com")) return null;
  if (methode !== "GET" && methode !== "HEAD") return null;
  if (pfad === "/healthz" || /^\/api(\/|$)/i.test(pfad)) return null; // /API wie /api (E-530 A2, wie routes.ts/vite.ts)
  const rest = String(originalUrl || "/");
  // „//fremd.example“ hinter fiaon.com bleibt ein Pfad auf fiaon.com — der Host im Ziel steht fest.
  return `https://fiaon.com${rest.startsWith("/") ? rest : `/${rest}`}`;
}

/** Die Weiche für server/index.ts (ganz vorn) — liest nur den Host-Kopf, nie X-Forwarded-Host. */
export function renderAdresseWeiche(imBetrieb: () => boolean) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!imBetrieb()) return next();
    const ziel = renderAdresseZiel(String(req.headers.host || ""), req.method, req.path, req.originalUrl);
    if (!ziel) return next();
    res.redirect(301, ziel);
  };
}
