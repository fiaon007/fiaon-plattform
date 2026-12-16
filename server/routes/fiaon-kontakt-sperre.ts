// ═══════════════════════════════════════════════════════════════════════════
// KONTAKT-SPERRE „NICHT MEHR KONTAKTIEREN“ — DIE ROUTEN (E-580 Punkt 1, 17.12.2026)
//
// Office (jeder aktive Mitarbeiter, an Karte bzw. Akte; Aufheben nur die Leitung):
//   GET  /agent/kontakt-sperre?firma=<id>|person=<id>|angebot=<id>   → { sperre | null, darfAufheben }
//   POST /agent/kontakt-sperre                     { firmaId? | personId?, grundArt, grundText }
//   POST /agent/kontakt-sperre/:id/aufheben        { grund }                       (nur vertriebsleiter/admin)
// Chefbüro (Stufe „leitung“):
//   GET  /chef/kontakt-sperren?alle=1              aktive (+ zuletzt aufgehobene)
//   POST /chef/kontakt-sperren                     { email? | telefon? | personId? | firmaId?, name?, grundArt, grundText }
//   POST /chef/kontakt-sperren/:id/aufheben        { grund }
// Schreiben nur über server/lib/fiaon-kontakt-sperre.ts. Regeln: shared/fiaon-kontakt-sperre.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Response } from "express";
import { sqlPool } from "../lib/db-pool";
import { requireAgent, type AgentRequest } from "./fiaon-agent";
import { requireChef, type ChefRequest } from "./fiaon-chef-zugang";
import { darfAufheben } from "@shared/fiaon-kontakt-sperre";

const router = Router();
const lib = () => import("../lib/fiaon-kontakt-sperre");
const zahl = (v: unknown): number | null => { const n = Number(v); return v != null && v !== "" && Number.isInteger(n) && n > 0 ? n : null; };

async function rolle(agentId: number): Promise<string> {
  const { rolleVon } = await import("../lib/fiaon-kundenzugriff");
  return String(await rolleVon(agentId).catch(() => ""));
}

/** Darf dieser Mitarbeiter die Person sehen? (Leitung: alle; sonst dieselbe Prüfung wie die Akte.) */
async function darfAnPerson(agentId: number, personId: number): Promise<boolean> {
  const r = await rolle(agentId);
  if (darfAufheben(r)) return true;
  const { darfAnKunde } = await import("../lib/fiaon-kundenzugriff");
  return darfAnKunde(agentId, r, personId).catch(() => false);
}

router.get("/agent/kontakt-sperre", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const firmaId = zahl(req.query.firma); const personId = zahl(req.query.person); const angebotId = zahl(req.query.angebot);
    const L = await lib();
    let sperre = null;
    if (firmaId) sperre = await L.kontaktSperreZurKarte(firmaId);
    else if (personId) {
      if (!(await darfAnPerson(req.agent!.id, personId))) return res.status(403).json({ ok: false, error: "Diese Akte ist nicht deine." });
      sperre = await L.kontaktSperreFinden({ personId });
    } else if (angebotId) {
      const [a] = (await sqlPool`SELECT person_id, kunde->>'email' AS email, kunde->>'telefon' AS telefon FROM fiaon_global_angebote WHERE id = ${angebotId}`) as any[];
      sperre = a ? await L.kontaktSperreFinden({ personId: a.person_id, email: a.email, telefon: a.telefon }) : null;
    } else return res.status(400).json({ ok: false, error: "Firma, Person oder Angebot fehlt." });
    res.json({ ok: true, sperre, darfAufheben: darfAufheben(await rolle(req.agent!.id)) });
  } catch (err) {
    console.error("[KONTAKT-SPERRE] lesen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/agent/kontakt-sperre", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const firmaId = zahl(req.body?.firmaId); const personId = zahl(req.body?.personId);
    if (!firmaId && !personId) return res.status(400).json({ ok: false, error: "Firma oder Person fehlt." });
    // Raum Firmen ist für alle Mitarbeiter offen (wie die Karte selbst); eine Akte nur, wer sie sehen darf.
    if (!firmaId && personId && !(await darfAnPerson(req.agent!.id, personId))) {
      return res.status(403).json({ ok: false, error: "Diese Akte ist nicht deine." });
    }
    const erg = await (await lib()).kontaktSperreSetzen(
      { firmaId, personId: firmaId ? null : personId, grundArt: req.body?.grundArt, grundText: req.body?.grundText, quelle: "office" },
      { id: req.agent!.id, name: req.agent!.name },
    );
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error, feld: erg.feld });
    res.json(erg);
  } catch (err) {
    console.error("[KONTAKT-SPERRE] setzen (Office):", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/agent/kontakt-sperre/:id/aufheben", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    if (!darfAufheben(await rolle(req.agent!.id))) return res.status(403).json({ ok: false, error: "Aufheben kann nur die Leitung." });
    const erg = await (await lib()).kontaktSperreAufheben(Number(req.params.id), req.body?.grund, { id: req.agent!.id, name: req.agent!.name });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) {
    console.error("[KONTAKT-SPERRE] aufheben (Office):", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

async function chefWer(req: ChefRequest): Promise<{ id: number | null; name: string }> {
  const id = req.chef?.agentId ?? null;
  if (id) {
    const [a] = (await sqlPool`SELECT name FROM fiaon_agents WHERE id = ${id} LIMIT 1`.catch(() => [])) as any[];
    if (a?.name) return { id, name: String(a.name) };
  }
  return { id, name: "Chefbüro" };
}

router.get("/chef/kontakt-sperren", requireChef("leitung"), async (req: ChefRequest, res: Response) => {
  try {
    res.json({ ok: true, ...(await (await lib()).kontaktSperrenListe({ mitAufgehobenen: String(req.query.alle ?? "") === "1" })) });
  } catch (err) {
    console.error("[KONTAKT-SPERRE] Liste:", err);
    res.status(500).json({ ok: false, error: "Die Sperren ließen sich nicht laden." });
  }
});

router.post("/chef/kontakt-sperren", requireChef("leitung"), async (req: ChefRequest, res: Response) => {
  try {
    const b = req.body ?? {};
    const erg = await (await lib()).kontaktSperreSetzen({
      email: b.email ? String(b.email) : null, telefon: b.telefon ? String(b.telefon) : null, name: b.name ? String(b.name).slice(0, 200) : null,
      personId: zahl(b.personId), firmaId: zahl(b.firmaId), grundArt: b.grundArt, grundText: b.grundText, quelle: "chef",
    }, await chefWer(req));
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error, feld: erg.feld });
    res.json(erg);
  } catch (err) {
    console.error("[KONTAKT-SPERRE] setzen (Chefbüro):", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/chef/kontakt-sperren/:id/aufheben", requireChef("leitung"), async (req: ChefRequest, res: Response) => {
  try {
    const erg = await (await lib()).kontaktSperreAufheben(Number(req.params.id), req.body?.grund, await chefWer(req));
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) {
    console.error("[KONTAKT-SPERRE] aufheben (Chefbüro):", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

export default router;
