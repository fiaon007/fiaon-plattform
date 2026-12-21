// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): LEADS ANRUFEN — die Routen zu /chef/s/global-anrufen
//
// Eine Lese-Antwort für die Reihe, eine für den Lead, eine für das Gespräch; dazu die Klicks nach dem Auflegen. Alles nur für den
// Inhaber: Hier stehen Gesprächsinhalte, Angebote und Nummern in einer Antwort. Die Arbeit macht server/lib/fiaon-global-dialer.ts.
//
// Keine dieser Routen sendet eine Mail oder WhatsApp. „entwurf“ legt einen Entwurf in js@ ab, senden kann ihn nur Justin in Gmail.
// Angebot verlängern und Nachfass-Entwurf bleiben bei /chef/global-lage/angebot/… (dieselbe Stufe, schon da).
// Mount: /api/fiaon — die Pfade beginnen mit /chef/, nie mit /admin (dort steht die alte Code-Wand davor).
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Response } from "express";
import { requireChef, chefProtokoll, type ChefRequest } from "./fiaon-chef-zugang";
import {
  dialerAnruf, dialerEinstellung, dialerEntwurf, dialerErgebnis, dialerHandelnder, dialerKeyLesen, dialerLead, dialerLeadErgebnis, dialerListe, dialerOffenMelden, dialerUebernehmen,
  dialerWebsite, type DialerErg,
} from "../lib/fiaon-global-dialer";

const router = Router();
const wache = requireChef("inhaber");

const ohneSpeicher = (res: Response) => res.setHeader("Cache-Control", "private, no-store");
function antwort(res: Response, erg: DialerErg<Record<string, unknown>>) {
  if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error, ...(erg.feld ? { feld: erg.feld } : {}) });
  return res.json(erg);
}
function fehler(res: Response, wo: string, err: unknown) {
  // Ohne Körper der Anfrage: Dort stehen Notizen über Menschen, die gehören nicht ins Protokoll des Servers.
  console.error(`[DIALER] ${wo}:`, String((err as Error)?.stack ?? err).slice(0, 600));
  if (!res.headersSent) res.status(500).json({ ok: false, error: "Das hat gerade nicht geklappt. Bitte noch einmal versuchen." });
}
const callId = (req: ChefRequest) => { const n = Number(req.params.callId); return Number.isInteger(n) && n > 0 ? n : 0; };
const wer = (req: ChefRequest) => dialerHandelnder(req.chef?.agentId);

// ── Lesen ───────────────────────────────────────────────────────────────────
router.get("/chef/global-anrufen", wache, async (req: ChefRequest, res: Response) => {
  try { ohneSpeicher(res); res.json(await dialerListe(await wer(req))); }
  catch (e) { fehler(res, "Liste", e); }
});
router.get("/chef/global-anrufen/lead/:key", wache, async (req: ChefRequest, res: Response) => {
  try {
    ohneSpeicher(res);
    const lead = await dialerLead(req.params.key);
    if (!lead) return res.status(404).json({ ok: false, error: "Diesen Lead gibt es hier nicht." });
    // `angefragt`: Ein Angebot, das inzwischen eine Karte hat, kommt unter seinem neuen Schlüssel zurück — die Seite stellt dann ihre Adresse um.
    res.json({ ok: true, lead, angefragt: dialerKeyLesen(req.params.key)?.key ?? null });
  } catch (e) { fehler(res, "Lead", e); }
});
router.get("/chef/global-anrufen/anruf/:callId", wache, async (req: ChefRequest, res: Response) => {
  try {
    ohneSpeicher(res);
    const a = await dialerAnruf(callId(req));
    if (!a) return res.status(404).json({ ok: false, error: "Diesen Anruf gibt es auf dieser Seite nicht." });
    res.json(a);
  } catch (e) { fehler(res, "Anruf", e); }
});

// ── Nach dem Gespräch ───────────────────────────────────────────────────────
router.post("/chef/global-anrufen/anruf/:callId/ergebnis", wache, async (req: ChefRequest, res: Response) => {
  try {
    const erg = await dialerErgebnis(callId(req), req.body ?? {}, await wer(req));
    if (erg.ok && !erg.doppelt) void chefProtokoll(req, `anruf:${callId(req)}`, `Ergebnis ${String(req.body?.ergebnis ?? "").slice(0, 40)}`);
    antwort(res, erg);
  } catch (e) { fehler(res, "Ergebnis", e); }
});
router.post("/chef/global-anrufen/anruf/:callId/uebernehmen", wache, async (req: ChefRequest, res: Response) => {
  try {
    const erg = await dialerUebernehmen(callId(req), req.body ?? {}, await wer(req));
    if (erg.ok && !erg.doppelt) void chefProtokoll(req, `anruf:${callId(req)}`, "Vorschläge übernommen");
    antwort(res, erg);
  } catch (e) { fehler(res, "Übernehmen", e); }
});
router.post("/chef/global-anrufen/anruf/:callId/entwurf", wache, async (req: ChefRequest, res: Response) => {
  try {
    const erg = await dialerEntwurf(callId(req), req.body ?? {}, await wer(req));
    if (erg.ok && !erg.doppelt) void chefProtokoll(req, `anruf:${callId(req)}`, "Mail-Entwurf in js@");
    antwort(res, erg);
  } catch (e) { fehler(res, "Entwurf", e); }
});

/** Liegt das Gespräch gerade vor Justin? Ohne Protokoll: Die Seite meldet sich alle 20 Sekunden. */
router.post("/chef/global-anrufen/anruf/:callId/offen", wache, async (req: ChefRequest, res: Response) => {
  try { antwort(res, await dialerOffenMelden(callId(req), req.body ?? {})); }
  catch (e) { fehler(res, "Offen", e); }
});
router.post("/chef/global-anrufen/einstellung", wache, async (req: ChefRequest, res: Response) => {
  try {
    const erg = await dialerEinstellung(req.body ?? {});
    if (erg.ok) void chefProtokoll(req, "leads-anrufen", `KI trägt allein ein: ${erg.kiAllein ? "an" : "aus"}`);
    antwort(res, erg);
  } catch (e) { fehler(res, "Einstellung", e); }
});

// ── Am Lead ohne Anruf über diese Seite ─────────────────────────────────────
router.post("/chef/global-anrufen/lead/:key/ergebnis", wache, async (req: ChefRequest, res: Response) => {
  try {
    const erg = await dialerLeadErgebnis(req.params.key, req.body ?? {}, await wer(req));
    if (erg.ok && !erg.doppelt) void chefProtokoll(req, `lead:${dialerKeyLesen(req.params.key)?.key ?? "?"}`, `Ergebnis ${String(req.body?.ergebnis ?? "").slice(0, 40)}`);
    antwort(res, erg);
  } catch (e) { fehler(res, "Lead-Ergebnis", e); }
});
router.post("/chef/global-anrufen/lead/:key/website", wache, async (req: ChefRequest, res: Response) => {
  try {
    const erg = await dialerWebsite(req.params.key, req.body ?? {}, await wer(req));
    if (erg.ok) void chefProtokoll(req, `lead:${dialerKeyLesen(req.params.key)?.key ?? "?"}`, `Website ${String(req.body?.aktion ?? "").slice(0, 20)}`);
    antwort(res, erg);
  } catch (e) { fehler(res, "Website", e); }
});

export default router;
