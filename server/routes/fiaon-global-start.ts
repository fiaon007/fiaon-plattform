// ═══════════════════════════════════════════════════════════════════════════
// E-561 (09.12.2026): DIE GLOBAL-STARTANSICHT IM OFFICE — die Türen
//
//   GET  /agent/global/start/ich      wer bin ich in FIAON Global? (Ansichten, eigene Ansicht, Wahl „alte Ansicht“)
//                                     — klein und schnell: Die Office-Leiste fragt es, um ihre Räume zu wählen.
//   GET  /agent/global/start          die Liste einer Ansicht (?ansicht=vertrieb|gespraeche|backoffice; ohne = die eigene)
//   POST /agent/global/start/ansicht  { alt: true|false } — die Wahl „Alte Ansicht“ / „Neue Ansicht“ für das eigene Konto
//
// Alles nur lesend bis auf die eine Wahl. Regeln: shared/fiaon-global-start.ts, Daten: server/lib/fiaon-global-start.ts.
// Wer keine Rolle in FIAON Global hat, bekommt bei /ich eine leere Liste (kein Fehler — die Leiste bleibt, wie sie ist)
// und bei der Liste 403. Eine fremde Ansicht (nicht in den eigenen Ansichten) gibt ebenfalls 403.
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Response } from "express";
import { requireAgent, type AgentRequest } from "./fiaon-agent";
import { readChef } from "./fiaon-chef-zugang";
import { hasAdminCode } from "./fiaon-admin-zugang";
import { berlinToday } from "../lib/fiaon-time";
import { startIch, startAltLesen, startAltSetzen, startAnsichtDaten, type StartWer } from "../lib/fiaon-global-start";
import { startAnsichtLesen } from "../../shared/fiaon-global-start";

const router = Router();

/** Wie in den Office-Routen von FIAON Global: In der Ansichts-Sitzung zählen Chef-Token und Verwaltungs-Code nicht. */
function wer(req: AgentRequest): StartWer {
  const ansicht = !!req.agent?.ansicht;
  return { agentId: Number(req.agent!.id), rolle: req.agent?.rolle, chef: !ansicht && !!readChef(req), adminCode: !ansicht && hasAdminCode(req) };
}

router.get("/agent/global/start/ich", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const ich = await startIch(wer(req));
    res.setHeader("Cache-Control", "private, no-store");
    res.json({
      ok: true, ansichten: ich.ansichten, vorgabe: ich.vorgabe,
      alt: ich.ansichten.length ? await startAltLesen(req.agent!.id) : false,
    });
  } catch (err) {
    console.error("[GLOBAL-START] ich:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.get("/agent/global/start", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const ich = await startIch(wer(req));
    if (!ich.ansichten.length || !ich.vorgabe) return res.status(403).json({ ok: false, error: "Für dieses Konto gibt es keine Ansicht zu FIAON Global." });
    const wunsch = req.query.ansicht == null || req.query.ansicht === "" ? ich.vorgabe : startAnsichtLesen(req.query.ansicht);
    if (!wunsch || !ich.ansichten.includes(wunsch)) return res.status(403).json({ ok: false, error: "Diese Ansicht gehört nicht zu deinem Konto." });
    const jetzt = new Date();
    const [daten, alt] = await Promise.all([startAnsichtDaten(wunsch, req.agent!.id, ich, jetzt), startAltLesen(req.agent!.id)]);
    res.setHeader("Cache-Control", "private, no-store");
    res.json({
      ok: true, stand: jetzt.toISOString(), heute: berlinToday(jetzt),
      ansichten: ich.ansichten, vorgabe: ich.vorgabe, ansicht: wunsch, alt,
      nurLesen: !!req.agent?.ansicht,
      satz: daten.satz, bloecke: daten.bloecke, luecken: daten.luecken,
    });
  } catch (err) {
    console.error("[GLOBAL-START] liste:", err);
    res.status(500).json({ ok: false, error: "Die Liste konnte gerade nicht geladen werden." });
  }
});

router.post("/agent/global/start/ansicht", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    if (req.agent?.ansicht) return res.status(403).json({ ok: false, error: "In der Ansicht lässt sich nichts ändern." });
    if (typeof req.body?.alt !== "boolean") return res.status(400).json({ ok: false, error: "Bitte „Neue Ansicht“ oder „Alte Ansicht“ wählen." });
    const ich = await startIch(wer(req));
    if (!ich.ansichten.length) return res.status(403).json({ ok: false, error: "Für dieses Konto gibt es keine Ansicht zu FIAON Global." });
    const alt = await startAltSetzen(req.agent!.id, req.body.alt);
    res.json({ ok: true, alt });
  } catch (err) {
    console.error("[GLOBAL-START] ansicht:", err);
    res.status(500).json({ ok: false, error: "Die Wahl konnte gerade nicht gespeichert werden." });
  }
});

export default router;
