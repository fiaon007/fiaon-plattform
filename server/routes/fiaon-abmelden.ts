// ═══════════════════════════════════════════════════════════════════════════
// ABMELDELINK JE PERSON — der zweite Ausstieg neben „Stopp“ (02.09.2026)
//
// Prüfung der Dauerpflege: Ein Antwort-„Stopp“ allein reicht nicht. Gmail und
// Yahoo werten Massenmails ohne One-Click-Unsubscribe seit 2024 ab, und wer
// keinen Abmeldelink findet, klickt „Spam“ — das trifft die Domain für ALLE
// Mails des Hauses. Deshalb: ein signierter Link je Person (Muster wie der
// Termin-Token), der werbung_gesperrt_am setzt — dieselbe Sperre, die auch
// der Postmeister bei „Stopp“ setzt und die die Frequenzbremse liest. Dazu
// die Kopfzeilen List-Unsubscribe / List-Unsubscribe-Post (RFC 8058), damit
// der Postfach-Anbieter den Abmeldeknopf oben zeigen kann.
//
// Justins Grundsatz „niemand fällt aus dem Marketing“ endet genau hier: Wer
// sich abmeldet, hat widersprochen (UWG § 7, DSGVO Art. 21). Das ist Gesetz.
// ═══════════════════════════════════════════════════════════════════════════
import { Router, type Request, type Response } from "express";
import { createHmac } from "crypto";
import { sqlPool } from "../lib/db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { kleineSeite } from "../lib/fiaon-kleine-seite";

const router = Router();

function geheim(): string {
  return process.env.SESSION_SECRET || process.env.PORTAL_SESSION_SECRET || "fiaon-dev-abmelden-secret";
}
function signatur(personId: number): string {
  return createHmac("sha256", geheim()).update(`abmelden.${personId}`).digest("hex").slice(0, 32);
}
/** Der Link in jeder werbenden Mail — ohne Ablauf, denn Abmelden darf nie scheitern. */
export function abmeldeLinkPerson(personId: number): string {
  return absoluteUrl(`/api/fiaon/abmelden/p/${personId}.${signatur(personId)}`);
}
function pruefen(token: string): number | null {
  const [id, sig] = String(token || "").split(".");
  const personId = Number(id);
  if (!Number.isInteger(personId) || personId <= 0 || !sig) return null;
  return signatur(personId) === sig ? personId : null;
}

async function sperren(personId: number): Promise<boolean> {
  return werbesperreSetzen(personId, "Abmeldelink geklickt — Werbesperre gesetzt. Keine werbenden Mails mehr.");
}

/**
 * Die Werbesperre der Person setzen (einmal; ein späterer Klick ändert den Zeitpunkt nicht) und im Verlauf vermerken.
 * Mara-Topsales 08.10.2026 (Prüfung): exportiert — auch die Abmeldung aus einer LEAD-Mail (POST /abmelden/:schluessel,
 * fiaon-leads.ts) setzt sie jetzt an der verknüpften Person. Vorher stoppte sie nur die Lead-Strecke, und die Seite
 * versprach „Du bekommst keine weiteren E-Mails von uns.“ (gemessen 08.10.: 70 Menschen ohne Werbesperre).
 * Zahlungspost-Freigabe (zweite Prüfung, 08.10.2026): Die Abmeldung ist der Wunsch des Menschen — werbesperre_quelle =
 * 'mensch', auch auf eine stehende Werbesperre der Freigabe (dann enden Erstzahlungs-Erinnerung und Raten-WhatsApp, die
 * sie durchließ; fiaon-mail-frequenz.ts, FREIGABE_WERBESPERRE_PERSONEN_SQL).
 */
export async function werbesperreSetzen(personId: number, notiz: string): Promise<boolean> {
  const rows = (await sqlPool`
    UPDATE fiaon_persons SET werbung_gesperrt_am = COALESCE(werbung_gesperrt_am, NOW()), werbesperre_quelle = 'mensch', updated_at = NOW()
     WHERE id = ${personId} RETURNING id`) as any[];
  if (rows.length) {
    await sqlPool`
      INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note)
      SELECT a.ref, ${personId}, NULL, 'System', 'system', ${notiz}
        FROM fiaon_applications a WHERE a.person_id = ${personId} AND a.merged_into IS NULL
       ORDER BY a.created_at DESC LIMIT 1`.catch(() => {});
  }
  return rows.length > 0;
}

/** Der gemeinsame Rahmen der Server-Seiten (E-699): dasselbe Kleid wie /abmelden im Browser. */
const seite = (titel: string, text: string): string => kleineSeite({ titel, text, bild: "briefkasten" });

/** GET — der Klick aus der Mail. */
router.get("/abmelden/p/:token", async (req: Request, res: Response) => {
  const personId = pruefen(String(req.params.token || ""));
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (!personId) return res.status(400).send(seite("Dieser Link ist ungültig", "Bitte antworten Sie stattdessen einfach mit „Stopp“ auf unsere E-Mail. Dann nehmen wir Sie ebenfalls aus dem Verteiler."));
  try {
    await sperren(personId);
    return res.send(seite("Sie sind abgemeldet", "Wir schicken Ihnen keine werbenden E-Mails mehr. Nachrichten zu einer laufenden Bestellung, etwa Zugangsdaten oder Terminbestätigungen, erhalten Sie weiterhin."));
  } catch (err) {
    console.error("[ABMELDEN]", err);
    return res.status(500).send(seite("Das hat gerade nicht geklappt", "Bitte antworten Sie mit „Stopp“ auf unsere E-Mail. Das wirkt genauso."));
  }
});

/** POST — One-Click-Abmeldung durch den Postfach-Anbieter (RFC 8058), ohne Seite. */
router.post("/abmelden/p/:token", async (req: Request, res: Response) => {
  const personId = pruefen(String(req.params.token || ""));
  if (!personId) return res.status(400).end();
  try { await sperren(personId); return res.status(200).end(); }
  catch (err) { console.error("[ABMELDEN] one-click:", err); return res.status(500).end(); }
});

export default router;
