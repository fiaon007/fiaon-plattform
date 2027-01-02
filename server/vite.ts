import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer, createLogger } from "vite";
import { type Server } from "http";
import viteConfig from "../vite.config";
import { nanoid } from "nanoid";

const viteLogger = createLogger();

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

/**
 * Die laufende Vite-Instanz im Entwicklungsbetrieb — damit auch die
 * serverseitig gerenderten SEO-Seiten (fiaon-seiten-seo.ts) durch
 * transformIndexHtml laufen. Ohne das fehlte dort der React-Refresh-Vorspann:
 * „@vitejs/plugin-react can't detect preamble", weiße Seite (05.09.2026,
 * Befund der Berater-Sitzung auf /app/demo). Im Betrieb bleibt sie null.
 */
export let viteInstanz: Awaited<ReturnType<typeof createViteServer>> | null = null;

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  viteInstanz = vite;
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    // CRITICAL: Never serve index.html for /api/* routes - they must return JSON 404
    if (url.startsWith("/api")) {
      return res.status(404).json({
        ok: false,
        error: "API endpoint not found",
        path: url,
      });
    }
    // E-530 A4: wie im Betrieb — ein Weg mit Dateiendung ohne Datei ist 404, nicht die App-Hülle (siehe serveStatic).
    if (await dateiFehlt(url)) return res.status(404).type("text/plain").set("Cache-Control", "no-store").send("Nicht gefunden");

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      // E-631: derselbe Kopf für die Link-Vorschau wie im Betrieb (serveStatic) — nur, wenn die Hülle aus dem Quelltext kommt.
      const huelle = await import("./lib/fiaon-seiten-seo").then((m) => m.huelleHtml(url)).catch(() => null);
      if (huelle?.includes('src="/src/main.tsx"')) template = huelle;
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`,
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

/**
 * E-530 A4 (25.11.2026): Ist das ein Weg zu einer Datei (Punkt im letzten Teil, versteckter Ordner), den der Server nicht kennt? Dann gibt es
 * die Datei nicht (express.static hätte sie geliefert) → 404. Routen der App mit Platzhalter zählen als bekannt — ihr Token
 * darf Punkte tragen (/unterlagen/<Token>). Wege ohne Punkt entscheidet der Vorrenderer in server/routes.ts.
 */
export async function dateiFehlt(originalUrl: string): Promise<boolean> {
  const pfad = String(originalUrl || "").split("?")[0];
  // Im Entwicklungsbetrieb gehören diese Wege dem Vite-Server (Quelltext, Module).
  if (pfad.startsWith("/api") || /^\/(@|__|src\/|node_modules\/)/.test(pfad)) return false;
  try {
    const { adresseUnbekannt, istDateiWeg } = await import("./lib/fiaon-seiten-seo");
    return istDateiWeg(pfad) && adresseUnbekannt(pfad);
  } catch { return false; }
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(import.meta.dirname, "public");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // Gehashte Bauartefakte dürfen lange im Browser bleiben; index.html NIE — sonst
  // lädt ein Handy nach einem Deploy noch tagelang das alte Bündel (23.08.2026).
  app.use(express.static(distPath, {
    maxAge: "30d",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) res.setHeader("Cache-Control", "no-cache, must-revalidate");
      // E-530 A2: Datentabellen (/daten/*.csv) ohne Stand-Zusatz in der Adresse — sonst sähen Redaktionen
      // nach einer Zahlenänderung bis zu 30 Tage die alte Datei.
      else if (/[\\/]daten[\\/]/.test(filePath)) res.setHeader("Cache-Control", "no-cache, must-revalidate");
      else if (/\/assets\//.test(filePath)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  }));

  // fall through to index.html if the file doesn't exist
  // CRITICAL: Never serve index.html for /api/* routes - they must return JSON 404
  app.use("*", async (req, res) => {
    // 06.10.2026 (E-291): Eine fehlende Bau-Datei (/assets/…) bekommt ein echtes 404 — NIE die index.html.
    // Vorher antwortete der Server mit 200 + HTML; Safari verwarf das Stilblatt still und die App startete
    // ungestaltet (Justin, iPhone, 00:33 — eine Minute nach dem Deploy, als alte und neue Instanz parallel liefen).
    // Mit 404 meldet der Browser einen Fehler, und client/src/main.tsx lädt die Seite frisch.
    // Dasselbe für jede andere fehlende Datei mit Dateiendung (z. B. /favicon.ico vor E-292: HTML statt Symbol).
    // E-585: auch Ton (mp3/wav) — Twilio <Play> bekäme sonst eine Webseite statt der Hotline-Ansage.
    const pfadOhneQuery = req.originalUrl.split("?")[0];
    if (req.originalUrl.startsWith("/assets/") || /\.(ico|png|jpe?g|gif|svg|webp|avif|css|m?js|map|woff2?|ttf|otf|mp4|webm|webmanifest|mp3|wav)$/i.test(pfadOhneQuery)) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(404).type("text/plain").send("Nicht gefunden");
    }
    // Zusammenführung E-530 A2 (25.11.2026): ohne Rücksicht auf Groß/klein wie die Schnittstellen selbst (Express) und die
    // Ausnahme vor dem Vorrenderer (server/routes.ts) — vorher bekam /API/fiaon/gibt-es-nicht die App-Hülle mit 200.
    if (/^\/api/i.test(req.originalUrl)) {
      return res.status(404).json({
        ok: false,
        error: "API endpoint not found",
        path: req.originalUrl,
      });
    }
    // E-530 A4 (25.11.2026): Jeder andere Weg mit Dateiendung, den es als Datei nicht gibt (/wp-login.php, /ai.txt,
    // /sitemap_index.php …), ist 404 mit noindex — vorher kam die App-Hülle mit 200 („index, follow“, Soft-404). Ausnahme:
    // Routen der App mit Platzhalter, deren Token Punkte trägt (z. B. /unterlagen/<Token>) — die bekommen die App wie bisher.
    try {
      const seo = await import("./lib/fiaon-seiten-seo");
      if (await dateiFehlt(req.originalUrl)) {
        res.setHeader("Cache-Control", "no-store");
        if (!res.getHeader("X-Robots-Tag")) res.setHeader("X-Robots-Tag", "noindex");
        const nf = seo.nichtGefundenHtml(pfadOhneQuery);
        return nf ? res.status(404).type("html").send(nf) : res.status(404).type("text/plain").send("Nicht gefunden");
      }
      // Ebenso der Zwischenspeicher: „private, no-store“ aus server/routes.ts (Links mit Token) bleibt stehen.
      if (!res.getHeader("Cache-Control")) res.setHeader("Cache-Control", "no-cache, must-revalidate");
      // E-530 (25.11.2026, Prüfung A15): die App-Hülle ohne die Notizen aus dem Quelltext (Entwicklungsgeschichte, E-Nummern,
      // Konten) — dieselbe bereinigte Fassung, die auch die vorgerenderten Seiten nutzen. Die rohe Datei nur als Rückfall.
      // E-530 A4: Ein Weg OHNE eigenen Kopf (Konto, Formular, Link mit Token) ist intern oder persönlich — die Hülle trägt
      // dort „noindex“ (Kopfzeile und meta) und den neutralen Titel „FIAON“ statt des Werbesatzes. Seiten mit eigenem Kopf
      // (SEO-Tabelle, Register, Ratgeber) kommen hier nur bei HEAD vorbei und bleiben unverändert.
      // Ein strengerer Kopf, den server/routes.ts vorher gesetzt hat („noindex, nofollow“ für /akte, /partner, /business/login,
      // die internen Bereiche …), bleibt stehen — die Hülle setzt „noindex“ nur, wo noch keiner steht, und das meta sagt dasselbe.
      // E-631 (23.12.2026): … und mit dem Kopf der Seite: Titel, Satz und Bild für die Link-Vorschau (huelleHtml) statt des
      // neutralen „FIAON“. Jede Adresse, die bis hierher kommt (Terminseite, Zahlung, Office …), hieß vorher „Das Betriebssystem für Bonität“.
      const html = seo.hatEigenenKopf(pfadOhneQuery) ? seo.indexHtml(pfadOhneQuery) : await seo.huelleHtml(req.originalUrl);
      if (html) {
        if (seo.hatEigenenKopf(pfadOhneQuery)) return res.type("html").send(html);
        if (!res.getHeader("X-Robots-Tag")) res.setHeader("X-Robots-Tag", "noindex");
        const robots = String(res.getHeader("X-Robots-Tag")).replace(/[^a-z, -]/gi, "");
        return res.type("html").send(html.replace(/<meta name="robots" content="[^"]*"\s*\/?>/, () => `<meta name="robots" content="${robots}" />`));
      }
    } catch (e) { console.error("[STATIC] index.html:", String(e).slice(0, 160)); }
    if (!res.getHeader("Cache-Control")) res.setHeader("Cache-Control", "no-cache, must-revalidate");
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
