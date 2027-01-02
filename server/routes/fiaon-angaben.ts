// ═══════════════════════════════════════════════════════════════════════════
// DIE NEUE E-MAIL-ADRESSE BESTÄTIGEN (E-401 4/6, 19.10.2026)
//
// Schreibt ein Kunde Mara „meine neue E-Mail-Adresse ist …“, ändert der Server sie NICHT sofort: Ein signierter
// Einmal-Link mit Ablauf (48 Stunden) geht an die NEUE Adresse (server/lib/fiaon-mara-angaben-aendern.ts). Erst der
// Klick hier ändert sie — über den einen Speicherweg der Akte (Bestellung, Person, Alias, Anmeldung).
//
//   GET  /angaben/email/:token   die Seite mit dem Knopf — ändert NICHTS (Link-Vorschauen und Virenscanner rufen
//                                Links aus Mails ungefragt auf; ein GET, das ändert, wäre ein Klick ohne Kunden)
//   POST /angaben/email/:token   der Klick — prüft den Link noch einmal und ändert genau einmal
//   GET/POST /angaben/email-stopp/:token  E-401 Nachbesserung: der Stopp-Knopf in der Hinweis-Mail an die BISHERIGE
//                                Adresse („Das war ich nicht“) — GET zeigt nur den Knopf, POST stoppt (oder schlägt Alarm)
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Request, type Response } from "express";
import { emailLinkPruefen, emailBestaetigen, stoppPruefen, emailStoppen } from "../lib/fiaon-mara-angaben-aendern";
import { kleineSeite, sicherText } from "../lib/fiaon-kleine-seite";

const router = Router();

/** Der gemeinsame Rahmen der Server-Seiten (E-699). Der Knopf ist ein Formular: Erst der Klick ändert etwas. */
const seite = (titel: string, text: string, knopf: string | null = null, bild = "schluessel"): string =>
  kleineSeite({ titel, text, bild, inhalt: knopf ? `<form method="post"><button type="submit">${sicherText(knopf)}</button></form>` : "" });

router.get("/angaben/email/:token", async (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  const p = await emailLinkPruefen(String(req.params.token ?? ""));
  if (p.art === "offen") {
    return res.send(seite("Neue E-Mail-Adresse bestätigen",
      `Sie haben uns gebeten, Ihre E-Mail-Adresse bei FIAON auf ${p.neuMaske ?? "die neue Adresse"} zu ändern. Mit einem Klick auf den Knopf bestätigen Sie, dass diese Adresse Ihnen gehört. Erst dann gilt sie.`,
      "Jetzt bestätigen"));
  }
  return res.status(p.art === "fehler" ? 500 : p.art === "ungueltig" ? 400 : 200)
    .send(seite(p.art === "schon" ? "Schon bestätigt" : "Link nicht mehr gültig", p.text));
});

router.post("/angaben/email/:token", async (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  const p = await emailBestaetigen(String(req.params.token ?? ""));
  const titel = p.art === "bestaetigt" ? "Ihre neue Adresse ist bestätigt" : p.art === "schon" ? "Schon bestätigt" : "Das hat nicht geklappt";
  return res.status(p.art === "fehler" ? 500 : p.art === "ungueltig" ? 400 : 200).send(seite(titel, p.text, null, p.art === "bestaetigt" ? "siegel" : undefined));
});

router.get("/angaben/email-stopp/:token", async (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  const p = await stoppPruefen(String(req.params.token ?? ""));
  if (p.art === "offen") return res.send(seite("Änderung stoppen", p.text, "Änderung stoppen"));
  return res.status(p.art === "fehler" ? 500 : p.art === "ungueltig" ? 400 : 200).send(seite(p.art === "schon_gestoppt" ? "Schon gestoppt" : "Link nicht mehr gültig", p.text));
});

router.post("/angaben/email-stopp/:token", async (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  const p = await emailStoppen(String(req.params.token ?? ""));
  const titel = p.art === "gestoppt" || p.art === "schon_gestoppt" ? "Gestoppt" : p.art === "schon_bestaetigt" ? "Danke, wir kümmern uns" : "Das hat nicht geklappt";
  return res.status(p.art === "fehler" ? 500 : p.art === "ungueltig" ? 400 : 200).send(seite(titel, p.text));
});

export default router;
