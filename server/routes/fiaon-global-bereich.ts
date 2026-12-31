// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE ROUTEN ZU „MEIN AUFTRAG" (17.09.2026, E-188)
//
// Zwei Türen, eine Akte (die Logik liegt in server/lib/fiaon-global-bereich.ts,
// die Texte in shared/fiaon-global-bereich.ts):
//
//   · /global/mein-auftrag/… und /global/zugang — der Kunde, ohne Anmeldung.
//     Der Zugang ist dasselbe signierte Token wie beim Auftrag (`?t=`, an die
//     Antragsnummer gebunden, 30 Tage). 403 = ungültig, 410 = abgelaufen — dann
//     bietet die Seite „Zugang neu anfordern" (POST /global/zugang, antwortet
//     immer gleich). Token und Nummer werden im Zugriffslog maskiert, Antworten
//     dieser Pfade nie mitgeschrieben (server/index.ts).
//
//   · /agent/global/… — das Office, hinter requireAgent. An einen Auftrag darf
//     die ZUSTÄNDIGE Person, die Vertriebsleitung und wer zusätzlich als Chef
//     (E-053/E-155) oder Verwaltung ausgewiesen ist; alle anderen bekommen 403 —
//     auch lesend (globalOfficeZugriff in fiaon-global-bereich-regeln.ts). Seit E-554 (08.12.2026) auch das
//     Back Office (Einstellung global_backoffice_agent_ids) — in fremden Akten nur die Aktionen in
//     BACKOFFICE_AKTIONEN (Stationen nur aus BACKOFFICE_STATIONEN_SCHREIBEN, Gründung, Dokumente, Fristen, Notiz),
//     ohne Kundenlink, Vertrag/Rechnung und Beträge in der Akte (Nachbesserung 08.12.). Die
//     Ansichts-Sitzung eines Vorgesetzten schreibt nie (nurLesenWand in routes.ts;
//     hier zusätzlich geprüft, wie in fiaon-app-antraege.ts).
//
// ── DATEIEN ───────────────────────────────────────────────────────────────
// Hausmuster für Uploads (fiaon-app-antraege.ts, fiaon-antrag.ts): multer im
// Arbeitsspeicher, feste Obergrenzen, deutsche Sätze statt Multer-Englisch.
// Der ZUTRITT wird geprüft, BEVOR multer den Körper liest — wer kein gültiges
// Token hat, lädt keine 15 MB in den Speicher. Den Typ bestimmt der Inhalt, nie
// die Behauptung des Browsers; ausgeliefert wird nur inline, mit dem erkannten
// Typ, `no-store` und `nosniff`.
//
// Antworten an den Kunden: Sätze in Sie-Form (deutsch oder englisch nach der
// Sprache des Auftrags). Antworten ans Office: Du-Form.
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { requireAgent, type AgentRequest } from "./fiaon-agent";
import { tageslauf } from "../lib/fiaon-crons";
import { readChef } from "./fiaon-chef-zugang";
import { hasAdminCode } from "./fiaon-admin-zugang";
import { globalTokenPruefen, globalTokenErzeugen, globalVertragPdfLesen, globalRechnungPdf, GLOBAL_PORTAL_TAGE, GLOBAL_PORTAL_ERNEUERN_TAGE } from "../lib/fiaon-global-auftrag";
import {
  globalBereichKundenSicht, globalBereichOfficeSicht, globalBereichListe, globalBereichZustaendig, globalKundenDokument, globalOfficeDokument,
  globalDokumentLesen, globalDokumentEntfernen, globalKundenNachricht, globalZugangAnfordern, globalEtappeSetzen, globalNaechsterSchrittSetzen,
  globalGesellschaftSetzen, globalFristAnlegen, globalFristAendern, globalFristLoeschen, globalNotizSchreiben, globalTelefonSetzen, globalBereichStichtag,
  globalZugangSenden, globalAbschliessen, globalBereichRaumLage, globalDokumentKopf, type BereichAgent, type DateiEin,
} from "../lib/fiaon-global-bereich";
import {
  GLOBAL_DATEI_MAX_BYTES, fensterDrossel, globalDateinameKopf, globalMimeAuslieferbar, globalOfficeRaumZugriff, globalOfficeAktenAlle, globalOfficeZugriff,
  globalOfficeSiehtAlle, globalBackofficeSeite, globalAngeboteZugriff, globalBackofficeDarf, globalBackofficeDarfStation,
  officeSichtBeschraenken, stationenSichtBeschraenken, globalBackofficeDarfDokumentArt, globalBackofficeDarfUnterschrift, globalBackofficeDarfScan,
  globalBackofficeDarfEntfernen, BACKOFFICE_DOKUMENT_GESPERRT, type GlobalOfficeWer, type GlobalOfficeGrund,
} from "../lib/fiaon-global-bereich-regeln";
import { istBackoffice } from "../lib/fiaon-global-backoffice";

const router = Router();

function clientIp(req: Request): string {
  return ((req.headers["x-forwarded-for"] as string) || "").split(",")[0].trim() || req.socket?.remoteAddress || "";
}

// ── Zutritt des Kunden ───────────────────────────────────────────────────────
/**
 * Sitzung des persönlichen Zugangs (E-423) ODER Token aus `?t=` — und bei einem Fehler gleich die Antwort schreiben.
 * `code` sagt der Seite, was sie anbieten soll (ungueltig/abgelaufen → neuer Link, anmelden → Anmeldeseite).
 * Die Regel steht EINMAL in globalPortalZutritt (server/lib/fiaon-global-konto.ts): Ist zur Akte ein Zugang
 * eingerichtet, öffnet der Link das Portal nicht mehr — er führt zur Anmeldung. Die Vorschau der Leitung bleibt.
 */
async function zutritt(req: Request, res: Response): Promise<string | null> {
  const { globalPortalZutritt } = await import("../lib/fiaon-global-konto");
  const z = await globalPortalZutritt(req, res, {
    vorschau: istVorschau(req),
    ungueltig: "Dieser Link ist ungültig. Bitte öffnen Sie den Link aus Ihrer letzten E-Mail von FIAON Global — oder fordern Sie mit Ihrer E-Mail-Adresse einen neuen an.",
    abgelaufen: "Dieser Link ist abgelaufen. Fordern Sie mit Ihrer E-Mail-Adresse einen neuen an — er kommt sofort per E-Mail.",
  });
  if (!z) return null;
  (req as any).globalZutritt = z;
  return z.ref;
}

// ── Drosseln (im Arbeitsspeicher der Instanz, wie jede Drossel im Haus) ──────
/**
 * E-338: Die Leitung öffnet das neue Portal als Vorschau (Link aus Chefbüro › Global mit `vorschau=neu|1`).
 * Gilt NUR mit gültiger Chefbüro-Anmeldung im selben Browser — ein Kunde, der das Wort an seinen Link hängt,
 * bekommt nichts anderes. In der Vorschau wird nichts als „vom Kunden gelesen" vermerkt.
 */
function istVorschau(req: Request): boolean {
  const v = String(req.query.vorschau ?? "");
  return (v === "neu" || v === "1") && (!!readChef(req) || hasAdminCode(req));
}

const unterschriftJeRef = fensterDrossel(10, 10 * 60_000);
const uploadJeRef = fensterDrossel(20, 10 * 60_000);
const uploadJeIp = fensterDrossel(30, 10 * 60_000);
const nachrichtJeRef = fensterDrossel(5, 10 * 60_000);
const nachrichtJeIp = fensterDrossel(10, 10 * 60_000);
const ZU_VIEL = "Das waren gerade viele Anfragen in kurzer Zeit. Bitte versuchen Sie es in einigen Minuten noch einmal.";

// ── Upload: EINE Datei, im Arbeitsspeicher, bis 15 MB ────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: GLOBAL_DATEI_MAX_BYTES, files: 1, fields: 8, parts: 12 },
}).fields([{ name: "datei", maxCount: 1 }, { name: "file", maxCount: 1 }]);

/** multer mit Sätzen statt Fehlercodes — `anrede` entscheidet über Sie oder du. */
function dateiAnnehmen(anrede: "sie" | "du") {
  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err: any) => {
      if (!err) return next();
      const sie = anrede === "sie";
      if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ ok: false, error: sie ? "Die Datei ist größer als 15 MB. Bitte speichern Sie sie kleiner oder teilen Sie sie auf." : "Die Datei ist größer als 15 MB." });
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") return res.status(400).json({ ok: false, error: sie ? "Bitte laden Sie die Dateien einzeln hoch — eine je Schritt." : "Bitte eine Datei je Schritt hochladen." });
      return res.status(400).json({ ok: false, error: sie ? "Die Datei konnte nicht angenommen werden. Bitte versuchen Sie es noch einmal." : "Die Datei konnte nicht angenommen werden." });
    });
  };
}
function dateiAus(req: Request): DateiEin | null {
  const files = (req as any).files as Record<string, Express.Multer.File[]> | undefined;
  const f = files?.datei?.[0] ?? files?.file?.[0];
  return f?.buffer ? { buffer: f.buffer, originalname: String(f.originalname || "") } : null;
}

/** Nur inline, mit dem ERKANNTEN Typ, nie zwischengespeichert, nie neu geraten. */
function dateiSenden(res: Response, d: { inhalt: Buffer; mime: string; dateiname: string }) {
  const typ = globalMimeAuslieferbar(d.mime);
  if (!typ) return res.status(415).json({ ok: false, error: "Dieses Dokument lässt sich nicht anzeigen." });
  res.setHeader("Content-Type", typ);
  res.setHeader("Content-Disposition", `inline; filename="${globalDateinameKopf(d.dateiname)}"; filename*=UTF-8''${encodeURIComponent(d.dateiname)}`);
  res.setHeader("Content-Length", String(d.inhalt.length));
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  // Die Adresse des Kunden-Downloads trägt das Token (?t=). Ein Link IN einem PDF darf sie nicht als Referer weiterreichen.
  res.setHeader("Referrer-Policy", "no-referrer");
  res.end(d.inhalt);
}
function pdfSenden(res: Response, pdf: Buffer, dateiname: string) {
  dateiSenden(res, { inhalt: pdf, mime: "application/pdf", dateiname });
}

// ═══ DER KUNDE ═══════════════════════════════════════════════════════════════
router.get("/global/mein-auftrag/:ref", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    // E-332: Läuft der Link in weniger als GLOBAL_PORTAL_ERNEUERN_TAGE ab, gibt der Besuch einen frischen (ein Jahr) aus —
    // die Seite setzt ihn in die Adresse. So bleibt das Portal offen, solange der Kunde es wenigstens alle paar Monate öffnet.
    const tag = 24 * 60 * 60 * 1000;
    const z = (req as any).globalZutritt as import("../lib/fiaon-global-konto").PortalZutritt;
    // E-423: Mit SITZUNG gibt es keinen Link in der Adresse. Die Adressen in der Antwort (Vertrag, Rechnung, Dokumente)
    // tragen dann ein kurzes Token für diese Seite — es öffnet allein nichts mehr (eingerichteter Zugang ⇒ Anmeldung),
    // die Tür ist die Sitzung. Es geht NICHT in die Adresszeile (sitzungZugang statt zugang).
    const sitzungZugang = z?.weg === "sitzung" ? globalTokenErzeugen(ref, tag) : null;
    const exp = Number(String(req.query.t ?? "").split(".")[0]);
    const zugang = !sitzungZugang && Number.isFinite(exp) && exp - Date.now() < GLOBAL_PORTAL_ERNEUERN_TAGE * tag ? globalTokenErzeugen(ref, GLOBAL_PORTAL_TAGE * tag) : null;
    const token = sitzungZugang ?? zugang ?? String(req.query.t);
    const auftrag = await globalBereichKundenSicht(ref, token);
    if (!auftrag) return res.status(404).json({ ok: false, error: "Wir finden zu diesem Link keinen Auftrag." });
    // E-338: das NEUE Portal — für diesen Kunden freigeschaltet, oder die Leitung sieht die Vorschau (?vorschau=neu + Chefbüro-Anmeldung).
    const vorschau = istVorschau(req);
    const { globalPortalNeuFrei, globalMandatKundenZusatz } = await import("../lib/fiaon-global-mandat");
    if (vorschau || await globalPortalNeuFrei(ref)) {
      // E-571: angemeldet → der Gruß nennt bei mehreren Zugängen am Mandat die angemeldete Person.
      Object.assign(auftrag, await globalMandatKundenZusatz(ref, token, (auftrag.sprache as "de" | "en") ?? "de", vorschau,
        { kontoId: z?.weg === "sitzung" && z.sitzung ? z.sitzung.kontoId : null }));
      // E-456 (29.10.2026): „Neu für Sie" — was FIAON seit dem letzten „Gesehen" bereitgestellt hat. Lesen schreibt nie;
      // ein Fehler hier leert nur das Fenster, das Portal lädt trotzdem.
      const { globalNeuigkeitenKunde } = await import("../lib/fiaon-global-neuigkeiten");
      const neuigkeiten = await globalNeuigkeitenKunde(ref, (auftrag.sprache as "de" | "en") ?? "de")
        .catch((e) => { console.error(`[GLOBAL-BEREICH] ${ref}: Neuigkeiten nicht gelesen:`, e); return null; });
      if (neuigkeiten) auftrag.neuigkeiten = neuigkeiten;
    }
    res.json({
      ok: true, auftrag, ...(zugang && !vorschau ? { zugang } : {}),
      // E-423: angemeldet → wer (für die Leiste „Angemeldet als … · Abmelden“); mit Link und ohne Zugang → das Banner „Zugang einrichten“.
      ...(z?.weg === "sitzung" && z.sitzung ? { sitzungZugang, konto: { email: z.sitzung.email, name: z.sitzung.name } } : {}),
      ...(z?.weg === "token" && !vorschau ? { zugangEinrichten: true } : {}),
    });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] mein-auftrag:", err);
    res.status(500).json({ ok: false, error: "Ihr Auftrag lässt sich gerade nicht laden — bitte versuchen Sie es gleich noch einmal." });
  }
});

// E-332: eine Unterlage aus dem Individualangebot — derselbe Zutritt wie das Portal, nie zwischengespeichert, nie indexiert.
router.get("/global/mein-auftrag/:ref/unterlage/:id", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noimageindex");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const id = Number(req.params.id);
    const { unterlageDateiFuerAuftrag } = await import("../lib/fiaon-global-angebot-unterlagen");
    const d = Number.isInteger(id) && id > 0 ? await unterlageDateiFuerAuftrag(ref, id) : null;
    if (!d) return res.status(404).json({ ok: false, error: "Diese Unterlage gibt es nicht." });
    const name = d.dateiname.replace(/["\\\r\n]/g, "");
    const ascii = name.normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim() || "Unterlage";
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("Content-Type", d.mime);
    res.setHeader("Content-Length", String(d.daten.length));
    res.setHeader("Content-Disposition", `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`);
    res.end(d.daten);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] unterlage:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Die Unterlage lässt sich gerade nicht laden — bitte versuchen Sie es gleich noch einmal." });
  }
});

router.post("/global/mein-auftrag/:ref/dokument", async (req: Request, res: Response, next: NextFunction) => {
  // Erst der Zutritt, dann die Drossel, DANN der Körper.
  const ref = await zutritt(req, res).catch((e) => { console.error("[GLOBAL-BEREICH] dokument (Zutritt):", e); if (!res.headersSent) res.status(500).json({ ok: false, error: "Serverfehler" }); return null; });
  if (!ref) return;
  if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — hochladen kann hier nur der Kunde." });
  if (uploadJeRef(ref) || uploadJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
  next();
}, dateiAnnehmen("sie"), async (req: Request, res: Response) => {
  try {
    const erg = await globalKundenDokument(String(req.params.ref).trim(), { art: req.body?.art, datei: dateiAus(req) });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, dokument: erg.dokument });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] dokument hochladen:", err);
    res.status(500).json({ ok: false, error: "Das Dokument konnte gerade nicht gespeichert werden. Bitte versuchen Sie es gleich noch einmal." });
  }
});

router.get("/global/mein-auftrag/:ref/dokument/:id", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    const d = await globalDokumentLesen(ref, req.params.id, "kunde");
    if (!d) return res.status(404).json({ ok: false, error: "Dieses Dokument gibt es nicht." });
    // E-338: geöffnet = gelesen (Post, Antworten-Anhänge, Unterschriften) — nie in der Vorschau der Leitung.
    if (!istVorschau(req)) {
      const { globalKundeHatGelesen } = await import("../lib/fiaon-global-mandat");
      await globalKundeHatGelesen(ref, { dokument: Number(req.params.id) }).catch(() => {});
    }
    dateiSenden(res, d);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] dokument lesen:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Das Dokument lässt sich gerade nicht laden." });
  }
});

// ── E-341: DIE FACHBEREICHE (Strategie & Wachstum · Recht & Verträge · Steuern & Pflichten) ──
const fachJeIp = fensterDrossel(40, 10 * 60_000);
router.get("/global/mein-auftrag/:ref/fach", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    const v = istVorschau(req);
    const F = await import("../lib/fiaon-global-fach");
    const [vorbelegung, strategie, recht, steuern] = await Promise.all([
      F.fachVorbelegung(ref), F.fachChatVerlauf(ref, "strategie", v), F.fachChatVerlauf(ref, "recht", v), F.fachChatVerlauf(ref, "steuern", v),
    ]);
    res.json({ ok: true, vorbelegung, chats: { strategie, recht, steuern } });
  } catch (err) {
    console.error("[GLOBAL-FACH] lesen:", err);
    res.status(500).json({ ok: false, error: "Dieser Bereich lässt sich gerade nicht laden." });
  }
});
router.post("/global/mein-auftrag/:ref/fach/chat", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (fachJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const { fachChat } = await import("../lib/fiaon-global-fach");
    const erg = await fachChat(ref, req.body?.bereich, req.body?.frage, istVorschau(req));
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, antwort: erg.antwort, hinweis: erg.hinweis });
  } catch (err) {
    console.error("[GLOBAL-FACH] chat:", err);
    res.status(500).json({ ok: false, error: "Der Assistent ist gerade nicht erreichbar — bitte gleich noch einmal." });
  }
});
/** Vorlage → PDF. Kunde: in den Tresor (JSON). Vorschau der Leitung: das PDF selbst, nichts wird abgelegt. */
router.post("/global/mein-auftrag/:ref/fach/vorlage", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (fachJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const vorschau = istVorschau(req);
    const { fachVorlageErstellen } = await import("../lib/fiaon-global-fach");
    const erg = await fachVorlageErstellen(ref, { vorlage: req.body?.vorlage, werte: req.body?.werte, unterschrift: req.body?.unterschrift }, vorschau);
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    if (erg.pdf) return pdfSenden(res, erg.pdf, erg.dateiname);
    res.json({ ok: true, id: erg.id, meldung: erg.meldung });
  } catch (err) {
    console.error("[GLOBAL-FACH] vorlage:", err);
    res.status(500).json({ ok: false, error: "Das Dokument ließ sich gerade nicht erstellen — bitte gleich noch einmal." });
  }
});
router.post("/global/mein-auftrag/:ref/fach/expose", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (fachJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const vorschau = istVorschau(req);
    const { fachExpose } = await import("../lib/fiaon-global-fach");
    const erg = await fachExpose(ref, (req.body ?? {}) as Record<string, unknown>, vorschau);
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    if (erg.pdf) return pdfSenden(res, erg.pdf, erg.dateiname);
    res.json({ ok: true, id: erg.id, meldung: erg.meldung });
  } catch (err) {
    console.error("[GLOBAL-FACH] expose:", err);
    res.status(500).json({ ok: false, error: "Das Exposé ließ sich gerade nicht erstellen — bitte gleich noch einmal." });
  }
});
router.post("/global/mein-auftrag/:ref/fach/einzelfall", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — Anfragen schickt hier nur der Kunde." });
    if (nachrichtJeRef(ref) || nachrichtJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const { fachEinzelfall } = await import("../lib/fiaon-global-fach");
    const erg = await fachEinzelfall(ref, req.body?.bereich, req.body?.text);
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, meldung: erg.meldung });
  } catch (err) {
    console.error("[GLOBAL-FACH] einzelfall:", err);
    res.status(500).json({ ok: false, error: "Ihre Anfrage konnte gerade nicht zugestellt werden — bitte gleich noch einmal." });
  }
});

// E-338: Der Kunde hat die Antworten im Faden gesehen (nie in der Vorschau der Leitung).
router.post("/global/mein-auftrag/:ref/gelesen", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (!istVorschau(req)) {
      const { globalKundeHatGelesen } = await import("../lib/fiaon-global-mandat");
      await globalKundeHatGelesen(ref, "nachrichten");
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] gelesen:", err);
    res.status(500).json({ ok: false });
  }
});

// E-456 (29.10.2026): „Neu für Sie" — der Kunde hat das Fenster geschlossen („Verstanden") oder ein Ziel geöffnet („Ansehen").
// `bis` = der Stand, mit dem die Seite das Fenster zeigte. In der Vorschau der Leitung wird NIE etwas vermerkt.
router.post("/global/mein-auftrag/:ref/neuigkeiten/gesehen", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (istVorschau(req)) return res.json({ ok: true, vorschau: true });
    const { globalNeuigkeitenGesehen } = await import("../lib/fiaon-global-neuigkeiten");
    await globalNeuigkeitenGesehen(ref, req.body?.bis);
    res.json({ ok: true });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] neuigkeiten gesehen:", err);
    res.status(500).json({ ok: false });
  }
});

// E-338: Der Kunde unterschreibt ein angefordertes PDF (Vollmacht u. a.). In der Vorschau der Leitung nie.
// 22.10.2026: Von Hand unterschrieben — der Scan als PDF (IRS SS-4/8821). Zutritt → Vorschau-Wand → Drossel → Körper → nur PDF.
router.post("/global/mein-auftrag/:ref/unterschrift/:id/scan", async (req: Request, res: Response, next: NextFunction) => {
  const ref = await zutritt(req, res);
  if (!ref) return;
  if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — hochladen kann hier nur der Kunde." });
  if (uploadJeRef(ref) || uploadJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
  next();
}, dateiAnnehmen("sie"), async (req: Request, res: Response) => {
  try {
    const { globalScanHochladen } = await import("../lib/fiaon-global-akte-komplett");
    const erg = await globalScanHochladen(String(req.params.ref).trim(), req.params.id, dateiAus(req), { kunde: { ip: clientIp(req), userAgent: String(req.headers["user-agent"] || "").slice(0, 300) } });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, meldung: erg.meldung, id: erg.id });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] scan hochladen:", err);
    res.status(500).json({ ok: false, error: "Das Formular konnte gerade nicht gespeichert werden. Bitte versuchen Sie es gleich noch einmal." });
  }
});

// 22.10.2026: DIGITAL UNTERSCHREIBEN — eigener, E-SIGN-konformer Weg (server/lib/fiaon-global-unterschrift.ts), ohne
// Fremdanbieter: Zustimmung + getippter Name → Code per E-Mail → Unterschrift mit Nachweis, Zertifikat und Siegel.
// Ersetzt das Zeichenfeld. IRS-Formulare nie (Wand am Server). Reihenfolge je Route: Zutritt → Vorschau → Drossel → Arbeit.
function zutrittInfo(req: Request): { weg: "sitzung" | "token" | "vorschau"; kontoEmail: string | null } {
  const z = (req as any).globalZutritt as import("../lib/fiaon-global-konto").PortalZutritt | undefined;
  return { weg: istVorschau(req) ? "vorschau" : (z?.weg ?? "token"), kontoEmail: z?.weg === "sitzung" ? (z.sitzung?.email ?? null) : null };
}
const signaturJeIp = fensterDrossel(20, 10 * 60_000);
router.get("/global/mein-auftrag/:ref/unterschrift/:id/ansicht", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    const { unterschriftAnsicht } = await import("../lib/fiaon-global-unterschrift");
    const d = await unterschriftAnsicht(ref, req.params.id);
    if (!d) return res.status(404).json({ ok: false, error: "Dieses Dokument gibt es nicht." });
    pdfSenden(res, d.inhalt, d.dateiname);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] unterschrift ansicht:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Das Dokument lässt sich gerade nicht laden." });
  }
});
router.post("/global/mein-auftrag/:ref/unterschrift/:id/start", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — hier unterschreibt nur der Kunde." });
    if (unterschriftJeRef(ref) || signaturJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const { unterschriftStarten } = await import("../lib/fiaon-global-unterschrift");
    const erg = await unterschriftStarten(ref, req.params.id, { zustimmung: req.body?.zustimmung, name: req.body?.name }, zutrittInfo(req),
      { ip: clientIp(req), userAgent: String(req.headers["user-agent"] || "").slice(0, 300) });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, vorgang: erg.vorgang, maske: erg.maske });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] unterschrift start:", err);
    res.status(500).json({ ok: false, error: "Das Unterschreiben ließ sich gerade nicht starten. Bitte versuchen Sie es gleich noch einmal." });
  }
});
router.post("/global/mein-auftrag/:ref/unterschrift/:id/code-neu", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — hier unterschreibt nur der Kunde." });
    if (signaturJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const { unterschriftCodeNeu } = await import("../lib/fiaon-global-unterschrift");
    const erg = await unterschriftCodeNeu(ref, req.params.id, { vorgang: req.body?.vorgang });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, meldung: erg.meldung });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] unterschrift code neu:", err);
    res.status(500).json({ ok: false, error: "Der Code ließ sich gerade nicht senden." });
  }
});
router.post("/global/mein-auftrag/:ref/unterschrift/:id", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — hier unterschreibt nur der Kunde." });
    if (signaturJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    const { unterschriftAbschliessen } = await import("../lib/fiaon-global-unterschrift");
    const erg = await unterschriftAbschliessen(ref, req.params.id, { vorgang: req.body?.vorgang, code: req.body?.code }, zutrittInfo(req),
      { ip: clientIp(req), userAgent: String(req.headers["user-agent"] || "").slice(0, 300) });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, meldung: erg.meldung, id: erg.id, vollstaendig: erg.vollstaendig });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] unterschrift:", err);
    res.status(500).json({ ok: false, error: "Ihre Unterschrift konnte gerade nicht gespeichert werden. Bitte versuchen Sie es gleich noch einmal." });
  }
});

// ── SCHEIBE 1 „IHR US-BÜRO“ (22.10.2026): ZUSATZDIENSTE PER KLICK ──────────────────
// Der Kunde fügt einen Dienst hinzu: Buchung, Rechnung mit Nummer, Mail mit PDF, Verlauf, Aufgabe
// (server/lib/fiaon-global-zusatz.ts). Wiederholbar — ein zweiter Klick gibt die bestehende Buchung zurück.
// Erst Zutritt, dann Vorschau-Sperre, dann Drossel; in der Vorschau der Leitung entsteht nie eine Buchung.
const zusatzJeRef = fensterDrossel(6, 10 * 60_000);
const zusatzJeIp = fensterDrossel(12, 10 * 60_000);
router.post("/global/mein-auftrag/:ref/zusatz", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    const { ZUSATZ_WOERTER } = await import("@shared/fiaon-global-zusatz");
    const en = String(req.body?.sprache ?? "") === "en";
    if (istVorschau(req)) return res.status(409).json({ ok: false, error: ZUSATZ_WOERTER[en ? "en" : "de"].vorschau });
    if (zusatzJeRef(ref) || zusatzJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZUSATZ_WOERTER[en ? "en" : "de"].zuViel });
    const { zusatzBuchen } = await import("../lib/fiaon-global-zusatz");
    const erg = await zusatzBuchen(ref, { key: req.body?.key, angabe: req.body?.angabe }, { ip: clientIp(req), userAgent: String(req.headers["user-agent"] || "").slice(0, 300) });
    res.status(erg.status).json(erg.body);
  } catch (err) {
    console.error("[GLOBAL-ZUSATZ] buchen:", err);
    res.status(500).json({ ok: false, error: "Der Dienst ließ sich gerade nicht hinzufügen. Bitte versuchen Sie es gleich noch einmal." });
  }
});
router.get("/global/mein-auftrag/:ref/zusatz/:id/rechnung.pdf", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    const { zusatzRechnungPdf } = await import("../lib/fiaon-global-zusatz");
    const r = await zusatzRechnungPdf(ref, req.params.id);
    if (!r) return res.status(404).json({ ok: false, error: "Diese Rechnung gibt es nicht." });
    pdfSenden(res, r.pdf, r.dateiname);
  } catch (err) {
    console.error("[GLOBAL-ZUSATZ] rechnung:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Die Rechnung lässt sich gerade nicht laden." });
  }
});

// ── DIE VOLLSTÄNDIGE AKTE (22.10.2026): jede Rechnung, jeder Vertrag, alles als ZIP — derselbe Zutritt wie das Portal ──
async function akteZutritt(req: Request, res: Response): Promise<string | null> {
  const ref = await zutritt(req, res);
  if (!ref) return null;
  const { globalPortalNeuFrei } = await import("../lib/fiaon-global-mandat");
  if (!istVorschau(req) && !(await globalPortalNeuFrei(ref))) { res.status(404).json({ ok: false, error: "Nicht gefunden." }); return null; }
  return ref;
}
const zipJeRef = fensterDrossel(6, 10 * 60_000);
router.get("/global/mein-auftrag/:ref/rechnung/:bestell", async (req: Request, res: Response) => {
  try {
    const ref = await akteZutritt(req, res);
    if (!ref) return;
    const { globalAkteRechnungPdf } = await import("../lib/fiaon-global-akte-komplett");
    const r = await globalAkteRechnungPdf(ref, String(req.params.bestell || ""));
    if (!r) return res.status(404).json({ ok: false, error: "Diese Rechnung gibt es nicht." });
    pdfSenden(res, r.pdf, r.dateiname);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] akte rechnung:", err);
    res.status(500).json({ ok: false, error: "Die Rechnung lässt sich gerade nicht laden." });
  }
});
router.get("/global/mein-auftrag/:ref/vertrag/:id", async (req: Request, res: Response) => {
  try {
    const ref = await akteZutritt(req, res);
    if (!ref) return;
    const roh = String(req.params.id || "");
    const art = roh === "auftrag" ? "auftrag" as const : Number(roh);
    if (art !== "auftrag" && !(Number.isInteger(art) && art > 0)) return res.status(404).json({ ok: false, error: "Diesen Vertrag gibt es nicht." });
    const { globalAkteVertragPdf } = await import("../lib/fiaon-global-akte-komplett");
    const r = await globalAkteVertragPdf(ref, art);
    if (!r) return res.status(404).json({ ok: false, error: "Diesen Vertrag gibt es nicht." });
    pdfSenden(res, r.pdf, r.dateiname);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] akte vertrag:", err);
    res.status(500).json({ ok: false, error: "Der Vertrag lässt sich gerade nicht laden." });
  }
});
router.get("/global/mein-auftrag/:ref/akte.zip", async (req: Request, res: Response) => {
  try {
    const ref = await akteZutritt(req, res);
    if (!ref) return;
    if (zipJeRef(ref) || zipJeRef(`ip:${clientIp(req)}`)) return res.status(429).json({ ok: false, error: "Bitte einen Moment warten und dann noch einmal." });
    res.setHeader("Referrer-Policy", "no-referrer");
    const { globalAkteZip } = await import("../lib/fiaon-global-akte-komplett");
    await globalAkteZip(ref, "kunde", res, { name: "Kunde", agentId: null, vorschau: istVorschau(req) });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] akte zip:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Das hat gerade nicht geklappt — bitte gleich noch einmal." });
  }
});

// Stationen-Editor (22.10.2026): Die ITIN des Kunden im Klartext — nur auf seinen Klick „Anzeigen“ im eigenen Portal
// (derselbe Zutritt wie das Portal), nie zwischengespeichert, gedrosselt. Die Seite zeigt sonst nur die Maske.
const itinJeRef = fensterDrossel(10, 10 * 60_000);
/**
 * E-553 Gegenprüfung: In der Kundenansicht (Vorschau mit Chefbüro-Zugang oder Admin-Code) läuft „Anzeigen“ über die
 * Kunden-Route. Damit der Blick auf ITIN oder Kontonummer trotzdem eine interne Spur hinterlässt (wie im Editor),
 * gilt er hier als Team-Zugriff: interne Verlaufszeile mit der Zugangs-Nummer, nie mit dem Wert.
 */
function vorschauTeam(req: Request): BereichAgent | null {
  if (!istVorschau(req)) return null;
  const c = readChef(req);
  return c ? { id: c.agentId, name: "Kundenansicht im Chefbüro" } : { id: 0, name: "Kundenansicht mit Admin-Code" };
}
router.post("/global/mein-auftrag/:ref/itin", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (itinJeRef(ref) || itinJeRef(`ip:${clientIp(req)}`)) return res.status(429).json({ ok: false, error: "Bitte einen Moment warten und dann noch einmal." });
    const { globalPortalNeuFrei, globalItinKlartext } = await import("../lib/fiaon-global-mandat");
    if (!istVorschau(req) && !(await globalPortalNeuFrei(ref))) return res.status(404).json({ ok: false, error: "Nicht gefunden." });
    const itin = await globalItinKlartext(ref, { team: vorschauTeam(req) });
    if (!itin) return res.status(404).json({ ok: false, error: "Für Ihre Gesellschaft ist noch keine ITIN hinterlegt." });
    res.json({ ok: true, itin });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] itin:", err);
    res.status(500).json({ ok: false, error: "Das hat gerade nicht geklappt — bitte gleich noch einmal." });
  }
});

// E-553: Die Kontonummer der US-Bankverbindung im Klartext — wie die ITIN: nur auf den Klick „Anzeigen“ im eigenen
// Portal (derselbe Zutritt), nie zwischengespeichert, gedrosselt. Sonst zeigt die Seite nur die Maske •••• 1234.
const kontoNummerJeRef = fensterDrossel(10, 10 * 60_000);
router.post("/global/mein-auftrag/:ref/kontonummer", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (kontoNummerJeRef(ref) || kontoNummerJeRef(`ip:${clientIp(req)}`)) return res.status(429).json({ ok: false, error: "Bitte einen Moment warten und dann noch einmal." });
    const { globalPortalNeuFrei, globalKontoNummerKlartext } = await import("../lib/fiaon-global-mandat");
    if (!istVorschau(req) && !(await globalPortalNeuFrei(ref))) return res.status(404).json({ ok: false, error: "Nicht gefunden." });
    const kontoNummer = await globalKontoNummerKlartext(ref, { team: vorschauTeam(req) });
    if (!kontoNummer) return res.status(404).json({ ok: false, error: "Für Ihre Gesellschaft ist noch keine Kontonummer hinterlegt." });
    res.json({ ok: true, kontoNummer });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] kontonummer:", err);
    res.status(500).json({ ok: false, error: "Das hat gerade nicht geklappt — bitte gleich noch einmal." });
  }
});

router.post("/global/mein-auftrag/:ref/nachricht", async (req: Request, res: Response) => {
  try {
    const ref = await zutritt(req, res);
    if (!ref) return;
    if (istVorschau(req)) return res.status(409).json({ ok: false, error: "Vorschau — Nachrichten schreibt hier nur der Kunde." });
    if (nachrichtJeRef(ref) || nachrichtJeIp(clientIp(req))) return res.status(429).json({ ok: false, error: ZU_VIEL });
    // E-571: Wer angemeldet schreibt, steht mit Namen an der Nachricht (Chefbüro) — mit dem Link bleibt es wie bisher.
    const z = (req as any).globalZutritt as import("../lib/fiaon-global-konto").PortalZutritt | undefined;
    const autor = z?.weg === "sitzung" && z.sitzung ? (z.sitzung.name || z.sitzung.email) : null;
    const erg = await globalKundenNachricht(ref, { text: req.body?.text, art: req.body?.art, autor });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true, meldung: erg.meldung, ...(erg.dokument ? { dokument: erg.dokument } : {}) });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] nachricht:", err);
    res.status(500).json({ ok: false, error: "Ihre Nachricht konnte gerade nicht zugestellt werden — bitte versuchen Sie es in einer Minute noch einmal." });
  }
});

/** Antwortet IMMER gleich — wer fragt, erfährt nicht, ob es zu einer Adresse einen Auftrag gibt. Honigtopf: Feld `falle`. */
router.post("/global/zugang", (req: Request, res: Response) => {
  try {
    if (!String(req.body?.falle ?? "").trim()) globalZugangAnfordern(req.body?.email, clientIp(req));
  } catch (err) {
    console.error("[GLOBAL-BEREICH] zugang:", err);
  }
  res.setHeader("Cache-Control", "private, no-store");
  res.json({ ok: true });
});

// ═══ DAS OFFICE ══════════════════════════════════════════════════════════════
/**
 * Wer fragt? Der angemeldete Mitarbeiter (requireAgent) — dazu, ob derselbe Browser zusätzlich als
 * Chef (E-053/E-155) oder Verwaltung ausgewiesen ist. requireAgent selbst lässt weder Chef-Token noch
 * Verwaltungs-Code ohne Mitarbeiter-Anmeldung durch; die Leitung ohne Office-Konto arbeitet über
 * /chef/s/global-auftraege. In einer ANSICHTS-Sitzung („mit den Augen eines Mitarbeiters") zählen die
 * Ausweise des Betrachters nicht: Er soll sehen, was der Mitarbeiter sieht — nicht mehr.
 * E-554: Back Office hängt an der Person (Einstellung), nicht am Browser — es gilt deshalb auch in der Ansicht.
 */
async function wer(req: AgentRequest): Promise<GlobalOfficeWer> {
  const ansicht = !!req.agent?.ansicht;
  return {
    agentId: req.agent?.id, rolle: req.agent?.rolle, chef: !ansicht && !!readChef(req), adminCode: !ansicht && hasAdminCode(req),
    backoffice: await istBackoffice(req.agent?.id).catch(() => false),
  };
}

/**
 * Zugriff auf EINEN Auftrag. Wer nicht alle sehen darf, bekommt für fremde und für unbekannte
 * Nummern dieselbe Antwort (403) — eine Antragsnummer lässt sich so nicht erfragen.
 * `aktion` (E-554): der Name der Handlung — entscheidet nur beim Back Office (BACKOFFICE_AKTIONEN).
 */
type OfficeZugang = { ref: string; agent: BereichAgent; grund: GlobalOfficeGrund | "gruendung"; beschraenkt: boolean };
async function office(req: AgentRequest, res: Response, schreibt: boolean, aktion: string): Promise<OfficeZugang | null> {
  const ref = String(req.params.ref || "").trim();
  const person = await wer(req);
  const zustaendig = ref ? await globalBereichZustaendig(ref) : undefined;
  const urteil = globalOfficeZugriff(person, zustaendig ?? null, aktion);
  // E-520 (17.11.2026): Wer den offenen Auftrag „Gründung bestellen“ zu dieser Akte hat, darf hinein — sonst könnte er nicht bestellen.
  // E-554 Nachbesserung: aber nur für die Handgriffe der Erlaubnisliste (BACKOFFICE_AKTIONEN). Vorher öffnete der Gründungs-Weg
  // ALLES (Etappe mit Kundenmail, Zugang, Kapital, ITIN/Kontonummer im Klartext, ZIP) — und das Back Office bekommt genau diese Aufträge.
  const gruendung = !urteil.erlaubt && globalBackofficeDarf(aktion) && !!req.agent?.id && !!ref
    && await import("../lib/fiaon-global-gruendung-auftrag").then((g) => g.gruendungDarf(req.agent!.id, ref)).catch(() => false);
  if (!urteil.erlaubt && !gruendung) {
    res.status(403).json({ ok: false, error: urteil.grund === "backoffice"
      ? "Das macht die zuständige Person oder die Leitung — im Back Office geht es hier nicht."
      : "Diesen Auftrag führt jemand anderes. Zugriff haben die zuständige Person und die Leitung." });
    return null;
  }
  if (zustaendig === undefined) { res.status(404).json({ ok: false, error: "Diesen Auftrag gibt es nicht." }); return null; }
  if (schreibt && req.agent?.ansicht) { res.status(403).json({ ok: false, error: "In der Ansicht lässt sich nichts ändern." }); return null; }
  const grund: OfficeZugang["grund"] = urteil.erlaubt && urteil.grund ? urteil.grund : "gruendung";
  // Beschränkt = in einer FREMDEN Akte nur mit der Erlaubnisliste (Back Office oder Gründungs-Weg).
  return { ref, agent: { id: req.agent!.id, name: req.agent!.name }, grund, beschraenkt: grund === "backoffice" || grund === "gruendung" };
}


/** Die Standardform einer schreibenden Office-Route: Zugriff, Aktion, Antwort. `z` sagt u. a., ob die Sicht beschränkt ist. */
function aktion(name: string, tun: (ref: string, body: any, agent: BereichAgent, req: AgentRequest, z: OfficeZugang) => Promise<{ ok: true; [k: string]: unknown } | { ok: false; status: number; error: string }>) {
  return async (req: AgentRequest, res: Response) => {
    try {
      const z = await office(req, res, true, name);
      if (!z) return;
      const erg = await tun(z.ref, req.body ?? {}, z.agent, req, z);
      if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
      res.json(erg);
    } catch (err) {
      console.error(`[GLOBAL-BEREICH] office ${name}:`, err);
      res.status(500).json({ ok: false, error: "Serverfehler" });
    }
  };
}

// Die Office-Leiste entscheidet an DIESER Antwort, ob sie den Raum „Global" zeigt: 403 = ausblenden.
// Eine leere Liste mit 200 bekäme jeder Mitarbeiter — dann sähen alle den Raum (globalOfficeRaumZugriff).
router.get("/agent/global/auftraege", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const person = await wer(req);
    // E-554: Leitung UND Back Office sehen alle Aufträge — ohne die Raum-Abfrage.
    const siehtAlle = !!globalOfficeAktenAlle(person);
    const urteil = globalOfficeRaumZugriff(person, siehtAlle ? { fuehrtAuftraege: false, istEingestellt: false } : await globalBereichRaumLage(req.agent!.id));
    // E-520: offene Aufträge „Gründung bestellen“ öffnen den Raum — mit genau diesen Akten (zusätzlich zu den eigenen).
    const gruendungRefs = urteil.alle ? [] : await import("../lib/fiaon-global-gruendung-auftrag").then((g) => g.gruendungRefsVon(req.agent!.id)).catch(() => [] as string[]);
    if (!urteil.erlaubt && !gruendungRefs.length) return res.status(403).json({ ok: false, error: "Dieser Raum gehört der Person, die FIAON Global führt, und der Leitung." });
    res.setHeader("Cache-Control", "private, no-store");
    let zeilen = urteil.erlaubt ? await globalBereichListe({ agentId: req.agent!.id, alle: urteil.alle }) : [];
    if (gruendungRefs.length) {
      const schon = new Set(zeilen.map((z) => String((z as any).ref)));
      const dazu = (await globalBereichListe({ agentId: req.agent!.id, alle: true })).filter((z) => gruendungRefs.includes(String((z as any).ref)) && !schon.has(String((z as any).ref)));
      zeilen = [...dazu, ...zeilen];
    }
    // E-554 Nachbesserung: Wer nicht Leitung ist, sieht bei FREMDEN Aufträgen (Back Office, Gründungs-Weg) keinen Betrag.
    if (!globalOfficeSiehtAlle(person)) {
      zeilen = zeilen.map((z) => {
        const r = z as Record<string, any>;
        if (Number(r.zustaendig?.id) === req.agent!.id) return r;
        const { betragCents: _b, jahresbetreuungPreisCents: _j, ...rest } = r;
        return { ...rest, ohneBetrag: true };
      });
    }
    res.json({ ok: true, alle: urteil.alle, zeilen });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office liste:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ── E-554 (08.12.2026): BACK OFFICE UND OFFENE ANGEBOTE ──────────────────────────────────────────────────────
// (A) Die Seite „Back Office“: alle laufenden Aufträge mit Stationen, nächstem Schritt und eigenen Aufgaben. Für die
//     Leitung und wer in der Einstellung global_backoffice_agent_ids steht — sonst 403 (daran blendet die Leiste den
//     Raum aus). Keine Beträge, keine Kontaktdaten des Kunden.
router.get("/agent/global/backoffice", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const person = await wer(req);
    if (!globalBackofficeSeite(person)) return res.status(403).json({ ok: false, error: "Diese Seite gehört dem Back Office und der Leitung." });
    const { backofficeListe } = await import("../lib/fiaon-global-backoffice");
    res.setHeader("Cache-Control", "private, no-store");
    res.json({ ok: true, zeilen: await backofficeListe(req.agent!.id) });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] backoffice:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// (B) Offene Angebote mit Kontakt und letztem Ergebnis — für die Leitung und die in global_zustaendig_agent_id eingestellte
//     Person (Nachbesserung 2: „führt irgendeinen Global-Auftrag“ reicht nicht mehr). Das Back Office allein reicht hier nicht.
// E-578 (17.12.2026): exportiert — dieselbe Wand gilt für den Knopf „Persönliches Angebot erstellen“ im Raum Firmen
// (POST /agent/firmen/:id/angebot, server/routes/fiaon-firmen.ts). Vorher nur hier im Haus.
export async function angeboteDarf(req: AgentRequest): Promise<boolean> {
  const person = await wer(req);
  if (globalOfficeSiehtAlle(person)) return true;
  const lage = await globalBereichRaumLage(req.agent!.id);
  return globalAngeboteZugriff(person, { istEingestellt: lage.istEingestellt });
}
router.get("/agent/global/angebote", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    if (!(await angeboteDarf(req))) return res.status(403).json({ ok: false, error: "Die offenen Angebote sieht die zuständige Person für FIAON Global und die Leitung." });
    const { angeboteOffen } = await import("../lib/fiaon-global-backoffice");
    res.setHeader("Cache-Control", "private, no-store");
    res.json({ ok: true, zeilen: await angeboteOffen() });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] angebote:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.post("/agent/global/angebote/:id/kontakt", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    if (!(await angeboteDarf(req))) return res.status(403).json({ ok: false, error: "Die offenen Angebote sieht die zuständige Person für FIAON Global und die Leitung." });
    if (req.agent?.ansicht) return res.status(403).json({ ok: false, error: "In der Ansicht lässt sich nichts ändern." });
    const { angebotKontaktSpeichern } = await import("../lib/fiaon-global-backoffice");
    const b = req.body ?? {};
    const erg = await angebotKontaktSpeichern(Number(req.params.id), { ergebnis: b.ergebnis, notiz: b.notiz, tag: b.tag, zeit: b.zeit }, { id: req.agent!.id, name: req.agent!.name });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error, ...(erg.feld ? { feld: erg.feld } : {}) });
    res.json(erg);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] angebot kontakt:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.get("/agent/global/auftraege/:ref", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "lesen");
    if (!z) return;
    const auftrag = await globalBereichOfficeSicht(z.ref);
    if (!auftrag) return res.status(404).json({ ok: false, error: "Diesen Auftrag gibt es nicht." });
    res.setHeader("Cache-Control", "private, no-store");
    // E-554 Nachbesserung: Back Office und Gründungs-Weg ohne Kundenlink, Vertrag/Rechnung und Beträge.
    res.json({ ok: true, auftrag: z.beschraenkt ? officeSichtBeschraenken(auftrag) : { ...auftrag, rechte: { eingeschraenkt: false } } });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office auftrag:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/agent/global/auftraege/:ref/etappe", requireAgent, aktion("etappe", (ref, b, agent) => globalEtappeSetzen(ref, { etappe: b.etappe, text: b.text, mitteilen: b.mitteilen }, agent)));
router.post("/agent/global/auftraege/:ref/naechster-schritt", requireAgent, aktion("naechster-schritt", (ref, b, agent) => globalNaechsterSchrittSetzen(ref, { text: b.text, bis: b.bis }, agent)));
// E-554 Nachbesserung 2: Der ITIN-Stand ist kundensichtbar und gehört zur gesperrten Station ITIN — die beschränkte Sicht
// (Back Office, Gründungs-Weg) schreibt ihn nicht. Fehlt das Feld, bleibt der gespeicherte Stand (globalGesellschaftSetzen).
router.post("/agent/global/auftraege/:ref/gesellschaft", requireAgent, aktion("gesellschaft", (ref, b, agent, _req, z) => {
  const { itinStand: _itin, ...ohneItin } = (b ?? {}) as Record<string, unknown>;
  return globalGesellschaftSetzen(ref, z.beschraenkt ? ohneItin : b, agent);
}));
router.post("/agent/global/auftraege/:ref/frist", requireAgent, aktion("frist", (ref, b, agent) => globalFristAnlegen(ref, { titel: b.titel, faelligAm: b.faelligAm, hinweis: b.hinweis }, agent)));
router.post("/agent/global/auftraege/:ref/frist/:id", requireAgent, aktion("frist ändern", (ref, b, agent, req) => globalFristAendern(ref, req.params.id, b, agent)));
router.delete("/agent/global/auftraege/:ref/frist/:id", requireAgent, aktion("frist löschen", (ref, _b, agent, req) => globalFristLoeschen(ref, req.params.id, agent)));
// ── Stationen-Editor (22.10.2026): dieselben Wege wie im Chefbüro (fiaon-global-mandat.ts) — Status, Werte, Karten ──
router.get("/agent/global/auftraege/:ref/stationen", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "stationen");
    if (!z) return;
    const { globalStationenSicht } = await import("../lib/fiaon-global-mandat");
    const sicht = await globalStationenSicht(z.ref);
    if (!sicht) return res.status(404).json({ ok: false, error: "Diesen Auftrag gibt es nicht." });
    res.setHeader("Cache-Control", "private, no-store");
    // E-554 Nachbesserung: Die beschränkte Sicht bekommt kein Kapital (Institut, Betrag) und erfährt, welche Stationen sie schreiben darf.
    // Nachbesserung 2: auch keine Dokumente der gesperrten Arten (ITIN-Bescheid, Bank, Karten, Kredit, Einkommen, Kontoauszug)
    // und keine Konto-/ITIN-Werte in gesellschaftPlus (stationenSichtBeschraenken).
    res.json(z.beschraenkt
      ? { ok: true, ...stationenSichtBeschraenken(sicht as Record<string, any>) }
      : { ok: true, ...sicht });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office stationen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.post("/agent/global/auftraege/:ref/station", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, true, "station");
    if (!z) return;
    // E-554 Nachbesserung: In einer fremden Akte nur die Stationen der Liste — nie Konto, ITIN, Karten, Kreditrahmen.
    if (z.beschraenkt && !globalBackofficeDarfStation(req.body?.schluessel)) {
      return res.status(403).json({ ok: false, error: "Diese Station pflegt die zuständige Person oder die Leitung — im Back Office geht es hier nicht." });
    }
    const { globalStationSpeichern } = await import("../lib/fiaon-global-mandat");
    const erg = await globalStationSpeichern(z.ref, req.body ?? {}, z.agent);
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error, ...(typeof (erg as any).feld === "string" ? { feld: (erg as any).feld } : {}) });
    res.json(erg);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office station:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
// ── E-520 (17.11.2026): Reiter „Gründung bestellen“ — die Bestell-Anleitung mit Werten und der Beleg (Bestellnummer) ──
router.get("/agent/global/auftraege/:ref/gruendung", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "gruendung");
    if (!z) return;
    const { gruendungSicht } = await import("../lib/fiaon-global-gruendung-auftrag");
    const sicht = await gruendungSicht(z.ref);
    if (!sicht) return res.status(404).json({ ok: false, error: "Diesen Auftrag gibt es nicht." });
    res.setHeader("Cache-Control", "private, no-store");
    res.json({ ok: true, gruendung: sicht });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office gruendung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.post("/agent/global/auftraege/:ref/gruendung/bestellt", requireAgent, aktion("gruendung bestellt", async (ref, b, agent) =>
  (await import("../lib/fiaon-global-gruendung-auftrag")).gruendungBestellt(ref, { bestellnummer: b.bestellnummer }, agent)));
router.post("/agent/global/auftraege/:ref/gruendung/haken", requireAgent, aktion("gruendung haken", async (ref, b, agent) => {
  const { GRUENDUNG_HAKEN } = await import("../../shared/fiaon-global-gruendung-auftrag");
  if (!(GRUENDUNG_HAKEN as readonly string[]).includes(String(b.schritt ?? ""))) return { ok: false as const, status: 400, error: "Diesen Schritt gibt es hier nicht." };
  return (await import("../lib/fiaon-global-mandat")).globalArbeitsablaufHaken(ref, { schritt: b.schritt, erledigt: b.erledigt }, agent);
}));

router.post("/agent/global/auftraege/:ref/itin", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "itin");
    if (!z) return;
    const { globalItinKlartext } = await import("../lib/fiaon-global-mandat");
    res.setHeader("Cache-Control", "private, no-store");
    const itin = await globalItinKlartext(z.ref, { team: z.agent });
    if (!itin) return res.status(404).json({ ok: false, error: "Für diesen Auftrag ist keine ITIN hinterlegt." });
    res.json({ ok: true, itin });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office itin:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
// E-553: die Kontonummer im Klartext für den Editor — dieselbe Wand wie /itin; der Verlauf vermerkt intern, wer sie ansah.
router.post("/agent/global/auftraege/:ref/kontonummer", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "kontonummer");
    if (!z) return;
    const { globalKontoNummerKlartext } = await import("../lib/fiaon-global-mandat");
    res.setHeader("Cache-Control", "private, no-store");
    const kontoNummer = await globalKontoNummerKlartext(z.ref, { team: z.agent });
    if (!kontoNummer) return res.status(404).json({ ok: false, error: "Für diesen Auftrag ist keine Kontonummer hinterlegt." });
    res.json({ ok: true, kontoNummer });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office kontonummer:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
// Die vollständige Akte als ZIP — für die zuständige Person und die Leitung (dieselbe Wand wie die Akte).
router.get("/agent/global/auftraege/:ref/akte.zip", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "akte.zip");
    if (!z) return;
    const { globalAkteZip } = await import("../lib/fiaon-global-akte-komplett");
    await globalAkteZip(z.ref, "team", res, { name: z.agent.name, agentId: z.agent.id });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office akte zip:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
// Den von Hand unterschriebenen Scan im Namen des Kunden hochladen (nur PDF).
router.post("/agent/global/auftraege/:ref/dokument/:id/scan", requireAgent, async (req: AgentRequest, res: Response, next: NextFunction) => {
  try {
    const z = await office(req, res, true, "scan");
    if (!z) return;
    // E-554 Nachbesserung 2: Die beschränkte Sicht legt einen Scan im Namen des Kunden nur fürs SS-4 ab — geprüft VOR dem Körper.
    if (z.beschraenkt) {
      const kopf = await globalDokumentKopf(z.ref, req.params.id);
      if (!kopf) return res.status(404).json({ ok: false, error: "Dieses Dokument gibt es nicht (mehr)." });
      if (!globalBackofficeDarfScan(kopf.pflichtKey) || !globalBackofficeDarfDokumentArt(kopf.art)) {
        return res.status(403).json({ ok: false, error: "Diesen Scan legt die zuständige Person oder die Leitung ab — im Back Office nur das SS-4." });
      }
    }
    (req as any).globalOffice = z;
    next();
  } catch (err) { console.error("[GLOBAL-BEREICH] office scan (Zugriff):", err); res.status(500).json({ ok: false, error: "Serverfehler" }); }
}, dateiAnnehmen("du"), async (req: AgentRequest, res: Response) => {
  try {
    const z = (req as any).globalOffice as { ref: string; agent: BereichAgent };
    const { globalScanHochladen } = await import("../lib/fiaon-global-akte-komplett");
    const erg = await globalScanHochladen(z.ref, req.params.id, dateiAus(req), { team: z.agent });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) { console.error("[GLOBAL-BEREICH] office scan:", err); res.status(500).json({ ok: false, error: "Serverfehler" }); }
});
router.post("/agent/global/auftraege/:ref/kapital", requireAgent, aktion("kapital", async (ref, b, agent) => (await import("../lib/fiaon-global-mandat")).globalKapitalSpeichern(ref, b, agent)));
router.delete("/agent/global/auftraege/:ref/kapital/:id", requireAgent, aktion("kapital entfernen", async (ref, _b, agent, req) => (await import("../lib/fiaon-global-mandat")).globalKapitalEntfernen(ref, req.params.id, agent)));
router.post("/agent/global/auftraege/:ref/notiz", requireAgent, aktion("notiz", (ref, b, agent) => globalNotizSchreiben(ref, { text: b.text, sichtbar: b.sichtbar }, agent)));
// E-487 (09.11.2026): Telefon des Kunden in der Akte eintragen/ändern (vorher gab es dafür kein Feld).
router.post("/agent/global/auftraege/:ref/telefon", requireAgent, aktion("telefon", (ref, b, agent) => globalTelefonSetzen(ref, { telefon: b.telefon }, agent)));
router.post("/agent/global/auftraege/:ref/zugang-senden", requireAgent, aktion("zugang-senden", (ref, _b, agent) => globalZugangSenden(ref, agent)));
router.post("/agent/global/auftraege/:ref/abschliessen", requireAgent, aktion("abschliessen", (ref, b, agent) => globalAbschliessen(ref, { text: b.text, mitteilen: b.mitteilen }, agent)));
router.post("/agent/global/auftraege/:ref/stichtag", requireAgent, aktion("stichtag", async (ref, b, agent) => {
  // Dieselbe Funktion wie im Leitungs-Weg (globalStichtagSetzen) — hier mit der Zeile im Verlauf des Kunden.
  const erg = await globalBereichStichtag(ref, b.stichtag, agent.name, b.mitteilen !== false, agent.id);
  return erg.ok ? { ok: true as const, meldung: erg.meldung } : { ok: false as const, status: 400, error: erg.error || "Der Stichtag ließ sich nicht setzen." };
}));

router.post("/agent/global/auftraege/:ref/dokument", requireAgent, async (req: AgentRequest, res: Response, next: NextFunction) => {
  // Erst der Zugriff, dann der Körper.
  try {
    const z = await office(req, res, true, "dokument");
    if (!z) return;
    (req as any).globalOffice = z;
    next();
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office dokument (Zugriff):", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
}, dateiAnnehmen("du"), async (req: AgentRequest, res: Response) => {
  try {
    const z = (req as any).globalOffice as OfficeZugang;
    const wahr = (v: unknown) => v === true || ["true", "1", "on", "ja"].includes(String(v ?? "").trim().toLowerCase());
    // E-554 Nachbesserung 2: Die beschränkte Sicht (Back Office, Gründungs-Weg) legt keine Dokumente der gesperrten Arten ab
    // und stellt nichts zur Unterschrift außer dem SS-4 — sonst ließe sie den Kunden beliebige PDFs unterschreiben.
    if (z.beschraenkt) {
      if (!globalBackofficeDarfDokumentArt(req.body?.art)) {
        return res.status(403).json({ ok: false, error: "Diese Art legt die zuständige Person oder die Leitung ab — im Back Office geht es hier nicht." });
      }
      if (!globalBackofficeDarfUnterschrift({ unterschrift: wahr(req.body?.unterschrift), pflichtKey: req.body?.pflichtKey })) {
        return res.status(403).json({ ok: false, error: "Zur Unterschrift stellt das Back Office nur das Formular SS-4 — alles andere die zuständige Person oder die Leitung." });
      }
    }
    const sichtbar = wahr(req.body?.sichtbarFuerKunde);
    const erg = await globalOfficeDokument(z.ref, {
      art: req.body?.art, datei: dateiAus(req), sichtbarFuerKunde: sichtbar,
      mitteilen: sichtbar && (req.body?.mitteilen === undefined ? true : wahr(req.body?.mitteilen)),
    }, z.agent);
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    // 22.10.2026 (Stationen-Editor): direkt zur Unterschrift stellen, optional als Pflichtunterlage (z. B. SS-4 an der EIN).
    if (wahr(req.body?.unterschrift) || req.body?.pflichtKey) {
      const { globalDokumentZurUnterschrift } = await import("../lib/fiaon-global-akte-komplett");
      const id = Number((erg as any).dokument?.id);
      const u = Number.isInteger(id) && id > 0 ? await globalDokumentZurUnterschrift(z.ref, id, req.body?.pflichtKey || null, z.agent, req.body?.unterschriftArt) : { ok: false as const, status: 500, error: "Dokument ohne Nummer." };
      if (!u.ok) return res.status(u.status).json({ ok: false, error: `Abgelegt — aber nicht zur Unterschrift gestellt: ${u.error}` });
    }
    res.json(erg);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office dokument:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.get("/agent/global/auftraege/:ref/dokument/:id", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "dokument lesen");
    if (!z) return;
    // E-554 Nachbesserung 2: In der beschränkten Sicht erst die Art lesen — ITIN-Bescheid, Bank, Karten, Kredit, Einkommen,
    // Kontoauszug öffnet sie nicht (dort stehen ITIN und Kontonummer im Klartext).
    if (z.beschraenkt) {
      const kopf = await globalDokumentKopf(z.ref, req.params.id);
      if (!kopf) return res.status(404).json({ ok: false, error: "Dieses Dokument gibt es nicht (mehr)." });
      if (!globalBackofficeDarfDokumentArt(kopf.art)) return res.status(403).json({ ok: false, error: "Dieses Dokument sieht die zuständige Person oder die Leitung — im Back Office nicht." });
    }
    const d = await globalDokumentLesen(z.ref, req.params.id, "office");
    if (!d) return res.status(404).json({ ok: false, error: "Dieses Dokument gibt es nicht (mehr)." });
    dateiSenden(res, d);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office dokument lesen:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// E-554 Nachbesserung 2: Die beschränkte Sicht entfernt nur, was FIAON abgelegt hat — ohne Unterschrift, ohne unterschriebene
// Fassung, ohne Pflichtformular, keine gesperrte Art (globalBackofficeDarfEntfernen; dieselben Grenzen stehen im UPDATE).
router.delete("/agent/global/auftraege/:ref/dokument/:id", requireAgent, aktion("dokument entfernen", async (ref, _b, agent, req, z) => {
  if (!z.beschraenkt) return globalDokumentEntfernen(ref, req.params.id, agent);
  const kopf = await globalDokumentKopf(ref, req.params.id);
  if (!kopf) return { ok: false as const, status: 404, error: "Dieses Dokument gibt es nicht (mehr)." };
  if (!globalBackofficeDarfEntfernen(kopf)) return { ok: false as const, status: 403, error: "Dieses Dokument entfernt die zuständige Person oder die Leitung — im Back Office geht es hier nicht." };
  return globalDokumentEntfernen(ref, req.params.id, agent, { nurBeschraenkt: { gesperrteArten: BACKOFFICE_DOKUMENT_GESPERRT } });
}));

// Vertrag und Rechnung für das Office — die Adressen stehen in GET /agent/global/auftraege/:ref.
router.get("/agent/global/auftraege/:ref/vertrag.pdf", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "vertrag.pdf");
    if (!z) return;
    const pdf = await globalVertragPdfLesen(z.ref);
    if (!pdf) return res.status(404).json({ ok: false, error: "Zu diesem Auftrag liegt kein unterschriebener Vertrag vor." });
    pdfSenden(res, pdf, `FIAON_Global_Auftrag_${z.ref}.pdf`);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office vertrag.pdf:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.get("/agent/global/auftraege/:ref/rechnung.pdf", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "rechnung.pdf");
    if (!z) return;
    const r = await globalRechnungPdf(z.ref);
    if (!r) return res.status(404).json({ ok: false, error: "Zu diesem Auftrag liegt keine Rechnung vor." });
    pdfSenden(res, r.pdf, r.dateiname);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office rechnung.pdf:", err);
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ── E-606 (19.12.2026): KONTO ERÖFFNEN (Airwallex) · KREDITKARTE BEANTRAGEN (Mercury) ──────────────────────
// Dieselben Funktionen wie im Chefbüro. Zugriff wie die übrigen Handgriffe der Akte (zuständige Person, Leitung); das Back
// Office und der Gründungs-Weg nicht — „konto-mail“ steht nicht in BACKOFFICE_AKTIONEN (Konto und Karte sind gesperrt).
// In der Ansicht („als Mitarbeiter sehen“) liest die Vorschau nur (keine KI, nichts gespeichert) und Senden geht nicht.
router.get("/agent/global/auftraege/:ref/konto-mail", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "konto-mail");
    if (!z) return;
    if (z.beschraenkt) return res.status(403).json({ ok: false, error: "Konto und Karte macht die zuständige Person oder die Leitung." });
    const K = await import("../lib/fiaon-global-konto-mail");
    res.setHeader("Cache-Control", "private, no-store");
    res.json({ ok: true, status: await K.kontoMailStatus(z.ref), mercuryFrei: await K.kontoMercuryFrei(), darfFreigeben: false });
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office konto-mail status:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.get("/agent/global/auftraege/:ref/konto-mail/:anbieter", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "konto-mail");
    if (!z) return;
    if (z.beschraenkt) return res.status(403).json({ ok: false, error: "Konto und Karte macht die zuständige Person oder die Leitung." });
    const { kontoAnbieter } = await import("../../shared/fiaon-konto-partner");
    const a = kontoAnbieter(req.params.anbieter);
    if (!a) return res.status(404).json({ ok: false, error: "Diesen Anbieter gibt es hier nicht." });
    const K = await import("../lib/fiaon-global-konto-mail");
    const erg = await K.kontoMailVorschau(z.ref, a, z.agent, { nurLesen: !!req.agent?.ansicht });
    res.setHeader("Cache-Control", "private, no-store");
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office konto-mail vorschau:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.post("/agent/global/auftraege/:ref/konto-mail/:anbieter", requireAgent, aktion("konto-mail", async (ref, _b, agent, req, z) => {
  if (z.beschraenkt) return { ok: false as const, status: 403, error: "Konto und Karte macht die zuständige Person oder die Leitung." };
  const { kontoAnbieter } = await import("../../shared/fiaon-konto-partner");
  const a = kontoAnbieter(req.params.anbieter);
  if (!a) return { ok: false as const, status: 404, error: "Diesen Anbieter gibt es hier nicht." };
  return (await import("../lib/fiaon-global-konto-mail")).kontoMailSenden(ref, a, agent);
}));
router.post("/agent/global/auftraege/:ref/konto-taetigkeit", requireAgent, aktion("konto-mail", async (ref, _b, agent, _req, z) => {
  if (z.beschraenkt) return { ok: false as const, status: 403, error: "Konto und Karte macht die zuständige Person oder die Leitung." };
  return (await import("../lib/fiaon-global-konto-mail")).taetigkeitEnErzeugen(ref, { neu: true, agent });
}));

// ── E-690 (31.12.2026): KONTO-HILFE: jedes Feld im Antrag erklärt, ein Klick schickt dem Kunden die passende Hilfe ──────────────
// Dieselben Rechte wie die Konto-Mail darüber (Aktion „konto-mail“): zuständige Person und Leitung.
router.get("/agent/global/auftraege/:ref/konto-hilfe", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const z = await office(req, res, false, "konto-mail");
    if (!z) return;
    if (z.beschraenkt) return res.status(403).json({ ok: false, error: "Konto und Karte macht die zuständige Person oder die Leitung." });
    const erg = await (await import("../lib/fiaon-konto-hilfe")).kontoHilfeLesen(z.ref, z.agent);
    res.setHeader("Cache-Control", "private, no-store");
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) {
    console.error("[GLOBAL-BEREICH] office konto-hilfe:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.post("/agent/global/auftraege/:ref/konto-hilfe/:anbieter/:feld", requireAgent, aktion("konto-mail", async (ref, b, agent, req, z) => {
  if (z.beschraenkt) return { ok: false as const, status: 403, error: "Konto und Karte macht die zuständige Person oder die Leitung." };
  const { kontoAnbieter } = await import("../../shared/fiaon-konto-partner");
  const a = kontoAnbieter(req.params.anbieter);
  if (!a) return { ok: false as const, status: 404, error: "Diesen Anbieter gibt es hier nicht." };
  return (await import("../lib/fiaon-konto-hilfe")).kontoHilfeSenden(ref, a, req.params.feld, agent, b?.selbst === true);
}));

// ── E-520 (17.11.2026): DER WÄCHTER „GRÜNDUNG BESTELLEN“ (nur im Betrieb, CRONS_AN) ─────────────────────────────
// Alle 10 Minuten: bezahlte Gründung ohne Station „Gründung eingereicht“ → EIN Auftrag bei der Person, die bestellt;
// Station erledigt → Auftrag zu; am nächsten Werktag 10 Uhr noch offen → Ampel + Mail an die Leitung.
tageslauf("gruendung-auftrag", async () => {
  const { gruendungWaechter } = await import("../lib/fiaon-global-gruendung-auftrag");
  const e = await gruendungWaechter();
  return e.angelegt + e.geschlossen + e.eskaliert > 0;
}, 10 * 60_000, { beimStartNach: 5 * 60_000, nurMitErgebnis: true });

// ── E-680 (31.12.2026): DER GLÜCKWUNSCH-ANRUF NACH DER ANNAHME (nur im Betrieb, CRONS_AN) ─────────────────────────
// Alle 5 Minuten: Auftrag nachholen, kurz vor der Zwei-Stunden-Frist erinnern, danach die Leitung melden, Fertiges schließen;
// nach der EIN den Auftrag „Konto und Karte eröffnen“ anlegen (server/lib/fiaon-annahme-anruf.ts).
tageslauf("annahme-anruf", async () => {
  const { annahmeWaechter } = await import("../lib/fiaon-annahme-anruf");
  const e = await annahmeWaechter();
  return e.angelegt + e.erinnert + e.gemeldet + e.geschlossen + e.uebergeben + e.nachgeholt > 0;
}, 5 * 60_000, { beimStartNach: 3 * 60_000, nurMitErgebnis: true });

export default router;
