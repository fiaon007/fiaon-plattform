// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER DANKE-KNOPF FÜHRT IN DEN PRÜFUNGSRAUM (Register E-599, 18.12.2026)
//
// Der Danke-Knopf der Meta-Formulare (/gb?lid=…, server/routes/fiaon-kurzlink.ts) setzt ein gestempeltes Cookie (fiaon_gb, nur für
// /api/fiaon/global, zwei Stunden) und führt — ist die Selbst-Prüfung an — auf /business/bereit. Diese Seite fragt hier nach:
//   GET /api/fiaon/global/selbst-pruefung/bereit → { art: "pruefung", pfad } | { art: "warten" } | { art: "kalender" }
// „pruefung“: die Prüfungsseite dieses Leads (dieselbe, die später die Prüf-Mail verlinkt — selbstSeiteSichern legt sie einmal an).
// „warten“: die Anfrage ist noch unterwegs (Meta) — die Seite fragt gleich noch einmal. „kalender“: alles andere → wie bisher.
// „handy“ (E-665, 30.12.2026): ohne Kennung im Danke-Link fragt die Seite nach der Handynummer; der Code aus der SMS öffnet die Anfrage:
//   POST /selbst-pruefung/handy-code { nummer } · POST /selbst-pruefung/handy-pruefen { nummer, code } → gestempeltes Cookie, dann „bereit“.
// Wer erkannt wird: nur über das gestempelte Danke-Cookie eines FRISCHEN Leads, den persönlichen Link (fiaon_g) oder den Code auf das
// eigene Handy — nie über etwas, das jemand nur tippt. Dieselben Sperren wie die Prüf-Mail (Eignung, Stopp, Bestand der Adresse, Kontakt-Sperre, Tagesgrenze).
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
    // E-665: das eigene Handy als Nachweis. Noch keine Anfrage zur Nummer? Meta liefert sie oft erst nach Sekunden.
    const nr = anfrageId ? null : sp.nrCookieLesen((req as any).cookies?.[sp.SELBST_NR_COOKIE]);
    if (nr) {
      anfrageId = await sp.selbstAnfrageZurNummer(nr);
      if (!anfrageId) return res.json({ ok: true, art: "warten" });
    }
    if (!anfrageId) return lid ? kalender() : res.json({ ok: true, art: "handy" });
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
    if (nr) await import("../lib/fiaon-pruef-daten").then((m) => m.pruefDatenSetzen(s.seite.id, { handy: { nummer: nr, bestaetigtAm: new Date().toISOString() } })).catch(() => false);
    console.log(`[SELBST-PRUEFUNG] Anfrage #${anfrageId}: Danke-Knopf → Prüfungsraum ${s.seite.ref}${s.seite.neu ? " (neu angelegt)" : ""}`);
    return res.json({ ok: true, art: "pruefung", pfad: new URL(s.seite.link).pathname });
  } catch (e) {
    console.error("[SELBST-PRUEFUNG] bereit:", e);
    return kalender();
  }
});

/** Code anfordern und prüfen — für beide gilt: Die Antwort verrät nie, ob es zu der Nummer eine Anfrage gibt. */
router.post("/selbst-pruefung/:was(handy-code|handy-pruefen)", async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    const sp = await import("../lib/fiaon-lead-selbst-pruefung");
    if (!(await sp.selbstPruefungAn())) return res.status(404).json({ ok: false, error: "Diese Seite gibt es gerade nicht." });
    if (String(req.body?.falle ?? "").trim()) return res.status(400).json({ ok: false, error: "Bitte laden Sie die Seite neu." });
    const { aufrufClientIp } = await import("../lib/fiaon-global-angebot-aufrufe");
    const S = await import("../lib/fiaon-sms-code");
    const { nummerE164, telefonMaske } = await import("@shared/fiaon-angaben-aendern");
    const ip = aufrufClientIp(req as any); const roh = String(req.body?.nummer ?? "").slice(0, 30);
    const { istMobilnummer } = await import("@shared/fiaon-pruef-phasen");
    const land = ["DE", "AT", "CH"].includes(String(req.body?.land)) ? (String(req.body.land) as "DE" | "AT" | "CH") : "DE";
    const nr = nummerE164(roh, land);
    if (!nr || !istMobilnummer(nr)) return res.status(400).json({ ok: false, error: S.SMS_TEXTE.nummer });
    if (req.params.was === "handy-code") {
      const r = await S.smsCodeSenden({ nummer: nr, ip, schluessel: `danke:${nr}` });
      return r.ok ? res.json({ ok: true, maske: telefonMaske(nr) }) : res.status(r.art === "bremse" ? 429 : 400).json({ ok: false, error: r.error, art: r.art });
    }
    const r = await S.smsCodePruefen({ nummer: nr, code: req.body?.code, ip });
    if (!r.ok) return res.status(r.art === "bremse" ? 429 : 400).json({ ok: false, error: r.error, art: r.art });
    const { LEAD_COOKIE_PFAD } = await import("@shared/fiaon-lead-weg");
    res.cookie(sp.SELBST_NR_COOKIE, sp.nrCookieWert(nr), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: sp.SELBST_NR_MINUTEN * 60_000, path: LEAD_COOKIE_PFAD });
    return res.json({ ok: true });
  } catch (e) {
    console.error("[SELBST-PRUEFUNG] handy:", String((e as Error)?.message ?? e).slice(0, 200));
    return res.status(500).json({ ok: false, error: "Das hat gerade nicht geklappt. Bitte versuchen Sie es noch einmal." });
  }
});

/** E-665: die Vorführung des ganzen Wegs — nur mit gestempeltem Schlüssel, speichert nichts (server/lib/fiaon-pruef-vorfuehrung.ts). */
router.post("/vorfuehrung/:key/:was", async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  try {
    const V = await import("../lib/fiaon-pruef-vorfuehrung");
    if (!V.vorfuehrungGueltig(req.params.key)) return res.status(403).json({ ok: false, error: "Dieser Link gilt nicht mehr." });
    const { aufrufClientIp } = await import("../lib/fiaon-global-angebot-aufrufe");
    const r = await V.vorfuehrungSchritt(req.params.was, req.body ?? {}, { ip: aufrufClientIp(req as any), userAgent: String(req.headers["user-agent"] ?? "") } as any);
    return res.status(r.status).json(r.body);
  } catch (e) {
    console.error("[VORFUEHRUNG]", String((e as Error)?.stack ?? e).slice(0, 400));
    return res.status(500).json({ ok: false, error: "Das hat gerade nicht geklappt. Bitte versuchen Sie es noch einmal." });
  }
});

export default router;
