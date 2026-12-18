// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER DANKE-KNOPF FÜHRT IN DEN PRÜFUNGSRAUM (Register E-599, 18.12.2026)
//
// Der Danke-Knopf der Meta-Formulare (/gb?lid=…, server/routes/fiaon-kurzlink.ts) setzt ein gestempeltes Cookie (fiaon_gb, nur für
// /api/fiaon/global, zwei Stunden) und führt — ist die Selbst-Prüfung an — auf /business/bereit. Diese Seite fragt hier nach:
//   GET /api/fiaon/global/selbst-pruefung/bereit → { art: "pruefung", pfad } | { art: "warten" } | { art: "kalender" }
// „pruefung“: die Prüfungsseite dieses Leads (dieselbe, die später die Prüf-Mail verlinkt — selbstSeiteSichern legt sie einmal an).
// „warten“: die Anfrage ist noch unterwegs (Meta) — die Seite fragt gleich noch einmal. „kalender“: alles andere → wie bisher.
// Wer erkannt wird: nur über das gestempelte Danke-Cookie eines FRISCHEN Leads oder den persönlichen Link (fiaon_g) — nie über
// etwas, das jemand tippt. Dieselben Sperren wie die Prüf-Mail (Eignung, Stopp, Bestand der Adresse, Kontakt-Sperre, Tagesgrenze).
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Request, type Response } from "express";

const router = Router();

// Bremse: höchstens 30 Abfragen je Anschluss in zehn Minuten (die Seite fragt etwa alle 1,5 Sekunden, höchstens 20 Sekunden lang).
const jeIp = new Map<string, number[]>();
function zuViel(ip: string, jetzt = Date.now()): boolean {
  const liste = (jeIp.get(ip) ?? []).filter((z) => jetzt - z < 10 * 60_000);
  liste.push(jetzt); jeIp.set(ip, liste);
  if (jeIp.size > 5000) for (const [k, v] of Array.from(jeIp.entries())) if (!v.some((z) => jetzt - z < 10 * 60_000)) jeIp.delete(k);
  return liste.length > 30;
}

router.get("/selbst-pruefung/bereit", async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const kalender = () => res.json({ ok: true, art: "kalender" });
  try {
    const { aufrufClientIp } = await import("../lib/fiaon-global-angebot-aufrufe");
    if (zuViel(aufrufClientIp(req as any))) return kalender();
    const sp = await import("../lib/fiaon-lead-selbst-pruefung");
    if (!(await sp.selbstPruefungAn())) return kalender();
    const { LEAD_GB_COOKIE, LEAD_CODE_COOKIE, metaLeadKennung } = await import("@shared/fiaon-lead-weg");
    const lw = await import("../lib/fiaon-lead-weg");
    let anfrageId: number | null = null;
    const lid = metaLeadKennung(lw.gbCookieLesen((req as any).cookies?.[LEAD_GB_COOKIE]));
    if (lid) {
      const auf = await lw.metaDankeAufloesen(lid, { holen: false, nurFrisch: true }).catch(() => null);
      if (auf === "folgt") return res.json({ ok: true, art: "warten" });
      if (auf) anfrageId = auf.anfrageId;
    }
    if (!anfrageId) {
      const code = String((req as any).cookies?.[LEAD_CODE_COOKIE] ?? "");
      const v = code ? await lw.leadCodeLesen(code).catch(() => null) : null;
      if (v?.anfrageId) anfrageId = Number(v.anfrageId);
    }
    if (!anfrageId) return kalender();
    const lp = await import("../lib/fiaon-global-lead-post");
    const lage = await lp.leadLageLesen(anfrageId);
    if (!lage) return kalender();
    const { selbstPruefungEignung } = await import("@shared/fiaon-lead-selbst-pruefung");
    const eig = selbstPruefungEignung({ kanal: lage.kanal, sprache: lage.sprache, land: lage.land, name: lage.name, email: lage.email, antworten: lage.antworten, istTest: lage.istTest });
    if (!eig.ja) return kalender();
    // Dieselben Stopp-Regeln wie die Lead-Mails (Kunde, abgemeldet, unzustellbar, Termin, privat …) — dann der Kalender.
    const { leadStoppGrund } = await import("@shared/fiaon-global-lead-texte");
    if (leadStoppGrund(lage.stopp)) return kalender();
    const s = await sp.selbstSeiteSichern(lage, eig);
    if (!s.ok) return kalender();
    console.log(`[SELBST-PRUEFUNG] Anfrage #${anfrageId}: Danke-Knopf → Prüfungsraum ${s.seite.ref}${s.seite.neu ? " (neu angelegt)" : ""}`);
    return res.json({ ok: true, art: "pruefung", pfad: new URL(s.seite.link).pathname });
  } catch (e) {
    console.error("[SELBST-PRUEFUNG] bereit:", e);
    return kalender();
  }
});

export default router;
