// ═══════════════════════════════════════════════════════════════════════════
// TELEFONIE, DOKUMENTE, GESPRÄCHSBLATT — Routen
//
// Die Regeln stehen in den Bibliotheken. Hier steht, wer was darf — und die
// Twilio-Rückrufe, die von außen kommen.
// ═══════════════════════════════════════════════════════════════════════════

import { Router, type Request, type Response } from "express";
import { tageslauf } from "../lib/fiaon-crons";
import { sqlPool } from "../lib/db-pool";
import { darfAnKunde, rolleVon } from "../lib/fiaon-kundenzugriff";
import { requireAgent, type AgentRequest } from "./fiaon-agent";
import { ensureRolleSpalte } from "./fiaon-vertrieb";
import {
  ansageText, aufnahmeFrist, aufnahmenAufraeumen, einrichtungsStand, MAX_MINUTEN, offeneAnrufe, telefonBereit,
  twimlAusgehend, wahlProtokoll, wahlPruefen, zugangsAusweis,
  nummerKontingent, nummerWarnungMelden, absenderFuerZiel, absenderGewaehlt, absenderAngebot,
} from "../lib/fiaon-softphone";
import { DOKUMENTE, dokumentInhalt, dokumentStand, istDokumentArt } from "../lib/fiaon-dokumente";
import { gespraechsblatt } from "../lib/fiaon-gespraechsblatt";
import { anrufNachbereiten, istDialerAnruf, istTwilioAufnahme } from "../lib/fiaon-transkript";
import type { NummernPerson } from "../lib/fiaon-anruf-zuordnung";
import { landAusTelefon } from "@shared/fiaon-global-lead";
import { angebotKontakt } from "@shared/fiaon-global-backoffice";
import { DIALER_QUELLE } from "@shared/fiaon-global-dialer";
import { ergebnisNachbereiten, istErgebnis } from "../lib/fiaon-kontakt-ergebnis";
import { absoluteUrl } from "../fiaon-base-url";
import { sorgeFuerAkte } from "../lib/fiaon-akte-anker";

const router = Router();

// ── DIE ROLLE KOMMT AUS fiaon-kundenzugriff.ts ───────────────────────────
// Hier stand eine eigene Fassung. Die in fiaon-mail.ts deutete „inkasso"
// stillschweigend zu „agent" um — eine Erlaubnisliste aus drei Namen, die
// niemand erweiterte. Der Inkasso-Mitarbeiter bekam beim Senden 403.

/**
 * Darf dieses Konto NICHT telefonieren?
 *
 * ── ATTRAPPE ODER PRÜFKONTO (11.08.2026) ───────────────────────────────────
 * Eine Attrappe (`is_test_account`) hat keinen Menschen dahinter — sie darf
 * nicht wählen, weil am anderen Ende ein echter Kunde abhebt und ins Leere
 * spricht.
 *
 * Das PRÜFKONTO des Vorgesetzten hat sehr wohl einen Menschen dahinter. Es
 * trägt beide Merkmale, und bis heute gewann das falsche: Der Vorgesetzte
 * konnte über sein eigenes Konto nicht telefonieren.
 *
 * Die Regel ist nicht „ist es als Test markiert", sondern „sitzt jemand da".
 */
async function istTestkonto(agentId: number): Promise<boolean> {
  const [a] = (await sqlPool`
    SELECT is_test_account, pruefkonto FROM fiaon_agents WHERE id = ${agentId}
  `) as any[];
  return !!a?.is_test_account && !a?.pruefkonto;
}

/** Darf dieser Mensch diesen Kunden anfassen? Dieselbe Grenze wie beim Mailversand. */
// ── DIE ZUGRIFFSFRAGE STEHT IN fiaon-kundenzugriff.ts ─────────────────────
// Sie wurde hier UND in der jeweils anderen Datei beantwortet — zwei Kopien
// mit derselben Lücke: Das Forderungsmanagement fiel in den letzten Zweig
// (nach `assigned_agent_id`) und durfte niemanden anrufen und niemandem
// schreiben. Zweimal repariert wäre beim nächsten Mal wieder zweimal zu
// reparieren, und eine Stelle vergisst man.

// ═══════════════════════════════════════════════════════════════════════════
// SOFTPHONE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Die letzten Anrufe eines Mitarbeiters (14 Tage, höchstens 20) — für die Anrufliste im Telefon.
 * Verpasste Hotline-Anrufe stehen hier, weil die Hotline sie dem Zuständigen zuordnet (agent_id).
 */
async function anrufListe(agentId: number): Promise<any[]> {
  const zeilen = (await sqlPool`
    SELECT c.id, c.richtung, c.nummer, c.beginn, c.dauer_sek, c.status, c.person_id,
           (c.recording_url IS NOT NULL AND c.richtung = 'eingehend' AND c.status = 'verpasst') AS nachricht,
           COALESCE(NULLIF(TRIM(COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''), p.company_name, p.contact_name, '')), ''), f.firma) AS name,
           c.firma_id
      FROM fiaon_calls c LEFT JOIN fiaon_persons p ON p.id = c.person_id
      LEFT JOIN fiaon_firmen_leads f ON f.id = c.firma_id
     WHERE c.agent_id = ${agentId} AND c.beginn > NOW() - INTERVAL '14 days'
       AND c.status <> 'gewaehlt'
     ORDER BY c.beginn DESC
     LIMIT 20
  `.catch(() => [])) as any[];
  return zeilen.map((z) => ({
    id: Number(z.id), richtung: String(z.richtung ?? "ausgehend"), nummer: String(z.nummer ?? ""),
    name: z.name ?? null, personId: z.person_id != null ? Number(z.person_id) : null,
    firmaId: z.firma_id != null ? Number(z.firma_id) : null,
    beginn: z.beginn, dauer: z.dauer_sek != null ? Number(z.dauer_sek) : null,
    status: String(z.status ?? ""), nachricht: !!z.nachricht,
  }));
}

/** GET /telefon/stand — was die Oberfläche wissen muss, bevor sie etwas zeigt. */
router.get("/telefon/stand", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const stand = einrichtungsStand();
    res.json({
      ok: true,
      ...stand,
      // Die Liste der fehlenden Werte geht NUR an den Vorgesetzten. Ein
      // Teammitglied braucht die Namen von Umgebungsvariablen nicht.
      fehlend: [],
      maxMinuten: MAX_MINUTEN,
      offene: await offeneAnrufe(req.agent!.id),
      // E-585 Nachtrag 3: die Anrufliste im Telefon (eingehend, ausgehend, verpasst) — mit Rückruf-Knopf.
      zuletzt: await anrufListe(req.agent!.id),
      testkonto: await istTestkonto(req.agent!.id),
      // Fuer die gespeicherte Mikrofon-Wahl im Browser: Sie gilt je Mitarbeiter,
      // nicht je Browser-Profil (zwei Menschen an einem Rechner haben zwei
      // Headsets). Die Geraetekennung selbst bleibt im Browser — auf dem Server
      // gespeichert wuerde sie am zweiten Arbeitsplatz auf ein Geraet zeigen,
      // das es dort nicht gibt.
      agentId: req.agent!.id,
      // E-585: die eigene Handynummer (für „Über mein Handy" und die Hotline) — nur der Mensch selbst sieht sie.
      handy: await (async () => {
        const { handyNummer } = await import("../lib/fiaon-hotline");
        const [ag] = (await sqlPool`SELECT phone FROM fiaon_agents WHERE id = ${req.agent!.id}`.catch(() => [])) as any[];
        return handyNummer(ag?.phone);
      })(),
      // ── DER TAGESSTAND DER RUFNUMMER (19.08.2026) ─────────────────────
      // Sichtbar im Panel — aber nur, wenn es etwas zu sagen gibt. Der Stand
      // trägt seinen Satz selbst (`hinweis`); unter der Schwelle ist er `null`
      // und das Panel zeigt nichts. Eine Zahl, die immer dasteht, liest
      // niemand mehr.
      //
      // Hier stand früher „Wer bei 98 von 100 steht, soll es wissen, BEVOR der
      // Knopf nicht mehr geht." Der Knopf geht jetzt immer — der Hinweis ist
      // eine Information, keine Vorwarnung auf eine Sperre.
      kontingent: await nummerKontingent(process.env.TWILIO_CALLER_ID || ""),
    });
  } catch (err) {
    console.error("[TELEFON] stand:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** GET /admin/telefon/einrichtung — die Karte in den Einstellungen. */
router.get("/admin/telefon/einrichtung", async (_req: Request, res: Response) => {
  try {
    res.json({ ok: true, ...einrichtungsStand(), ansage: await ansageText(), maxMinuten: MAX_MINUTEN });
  } catch (err) {
    console.error("[TELEFON] einrichtung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /telefon/wem?nummer=… — „Du rufst [Name] an", VOR dem Wählen.
 *
 * Der Mensch muss sehen, wen er gleich am Apparat hat, BEVOR er drückt. Eine
 * Warnung nach dem Verbinden ist keine Warnung, sondern ein Protokoll.
 *
 * Absichtlich sparsam: Nur Name und ob die Nummer bekannt ist. Wer eine
 * fremde Nummer eintippt, soll nicht die halbe Akte eines Menschen sehen, zu
 * dem er keinen Auftrag hat.
 */
router.get("/telefon/wem", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const roh = String(req.query.nummer || "");
    const { wahlPruefen } = await import("../lib/fiaon-softphone");
    const pruefung = await wahlPruefen(roh);
    if (!pruefung.nummer) {
      return res.json({ ok: true, nummer: null, person: null, anzeige: "Noch keine gültige Rufnummer." });
    }
    const { personZurNummer, firmaZurNummer } = await import("../lib/fiaon-anruf-zuordnung");
    const z = await personZurNummer(pruefung.nummer);
    // E-595: Firmen-Lead ohne Person (FIAON Global) — „Du rufst <Firma> an.“
    const firma = !z.person ? await firmaZurNummer(pruefung.nummer) : null;
    res.json({
      ok: true,
      nummer: pruefung.nummer,
      waehlbar: pruefung.erlaubt,
      grund: pruefung.grund,
      person: z.person ? { id: z.person.personId, name: z.person.name } : null,
      firma: firma ? { id: firma.firmaId, name: firma.firma } : null,
      mehrdeutig: z.mehrdeutig,
      anzeige: firma ? `Du rufst ${firma.firma} an (Firmen-Lead).` : z.anzeige,
    });
  } catch (err) {
    console.error("[TELEFON] wem:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): DER ANRUF ZU EINER LEAD-KARTE — die Karte sagt, wem er gehört
//
// Seit dem 16.08.2026 folgt jeder Anruf der gewählten NUMMER, weil die offene Kundenkarte oft nicht zur Nummer passte. Für Leads von
// FIAON Global ist das die falsche Richtung: Dieselbe Handynummer steht oft auch an einer anderen Person (21.12.2026
// nachgesehen), und dann hing das Gespräch über die US-Firma an einer Privatakte — oder, ohne Bestellung, an gar keiner.
//
// NACHHER: Schickt die Oberfläche die Karte mit (firmaId, oder ein Angebot ohne Karte), gilt die KARTE — aber nur, wenn die gewählte
// Nummer wirklich ihre ist. Damit bleibt die Regel vom 16.08. gewahrt (nie eine Aufnahme an der falschen Akte): Passt die Nummer
// nicht, wird nicht gewählt. Die Person ist die der Karte oder niemand, nie eine fremde mit derselben Nummer; eine Akte (ref) gibt
// es nur beim Global-Mandat, nie die Privatbestellung.
// ═══════════════════════════════════════════════════════════════════════════
interface KartenZiel {
  ok: true;
  firma: { firmaId: number; firma: string } | null;
  person: NummernPerson | null;
  /** So heißt der Lead in der Anzeige. */
  name: string;
  /** Die Nummer, wie sie geprüft wird — international, sobald die Karte das hergibt („0049 …“, „+49 (0) …“). */
  nummer: string;
  /** Das Land für eine national geschriebene Nummer — nur, was irgendwo steht, nie geraten. */
  land: string | null;
}
type KartenFehler = { ok: false; code: number; grund: string };

/** Dieselbe Nummer? Die letzten neun Ziffern — bei kürzeren (Ortsnummern) die ganze ohne führende Null. Rein. */
export function gleicheNummer(a: unknown, b: unknown): boolean {
  const kern = (v: unknown) => String(v ?? "").replace(/\D/g, "").replace(/^0+/, "");
  const x = kern(a), y = kern(b);
  if (x.length < 6 || y.length < 6) return false;
  if (x.length >= 9 && y.length >= 9) return x.slice(-9) === y.slice(-9);
  return x.length > y.length ? x.endsWith(y) : y.endsWith(x);
}

async function kartenZiel(ein: { firmaId: number | null; angebotId: number | null; nummer: string }): Promise<KartenZiel | KartenFehler> {
  let firma: KartenZiel["firma"] = null;
  let name = "";
  let telefon = "";
  let email: string | null = null;
  let personRoh: number | null = null;
  let ort: string | null = null;
  if (ein.firmaId) {
    const [f] = (await sqlPool`SELECT id, firma, ansprechpartner, telefon, email, person_id, ort FROM fiaon_firmen_leads WHERE id = ${ein.firmaId}`) as any[];
    if (!f) return { ok: false, code: 404, grund: "Diesen Lead gibt es nicht mehr. Bitte lade die Seite neu." };
    firma = { firmaId: Number(f.id), firma: String(f.firma ?? "").trim() || "Firma" };
    name = String(f.ansprechpartner ?? "").trim() || firma.firma;
    telefon = String(f.telefon ?? "").trim();
    email = f.email ? String(f.email) : null;
    personRoh = f.person_id != null ? Number(f.person_id) : null;
    ort = f.ort ? String(f.ort) : null;
  } else {
    // Ein Angebot ohne Lead-Karte: der Kontakt steht im Angebot, sonst an seiner Person.
    const [a] = (await sqlPool`
      SELECT a.id, a.kunde, a.person_id, p.primary_phone, p.primary_email
        FROM fiaon_global_angebote a LEFT JOIN fiaon_persons p ON p.id = a.person_id WHERE a.id = ${ein.angebotId}`) as any[];
    if (!a) return { ok: false, code: 404, grund: "Dieses Angebot gibt es nicht mehr. Bitte lade die Seite neu." };
    const k = angebotKontakt(a.kunde);
    name = k.name !== "—" ? k.name : k.firma ?? "Kontakt zum Angebot";
    telefon = k.telefon ?? String(a.primary_phone ?? "").trim();
    email = k.email ?? (a.primary_email ? String(a.primary_email) : null);
    personRoh = a.person_id != null ? Number(a.person_id) : null;
  }
  if (!telefon) return { ok: false, code: 400, grund: `Bei ${name} steht keine Telefonnummer.` };
  if (!gleicheNummer(ein.nummer, telefon)) {
    return { ok: false, code: 400, grund: `Diese Nummer steht nicht bei ${name}. Bitte lade den Lead neu und ruf von dort an.` };
  }

  // „Nicht mehr kontaktieren“ (E-580) ist eine Wand. Lässt sich die Sperre nicht lesen, wird nicht gewählt: Ein zweiter Klick kostet
  // nichts, ein Anruf bei jemandem, der keinen mehr will, schon.
  try {
    const { kontaktSperreFinden } = await import("../lib/fiaon-kontakt-sperre");
    const sperre = await kontaktSperreFinden({ firmaId: ein.firmaId, personId: personRoh, email, telefon });
    if (sperre) return { ok: false, code: 403, grund: `Nicht mehr kontaktieren: ${sperre.satz}.` };
  } catch (e) {
    console.error("[TELEFON] Kontakt-Sperre vor dem Wählen:", String((e as Error)?.message ?? e).slice(0, 160));
    return { ok: false, code: 503, grund: "Die Kontakt-Sperre ließ sich gerade nicht prüfen. Bitte gleich noch einmal klicken." };
  }

  let person: KartenZiel["person"] = null;
  let personLand: string | null = null;
  if (personRoh) {
    const { personWurzel } = await import("../lib/fiaon-auftraege");
    const id = (await personWurzel(personRoh).catch(() => null)) ?? personRoh;
    const [p] = (await sqlPool`
      SELECT p.id, p.country,
             COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''), p.company_name, p.contact_name) AS name,
             (SELECT g.ref FROM fiaon_global_auftraege g
               WHERE g.person_id = p.id AND g.status <> 'storniert'
               ORDER BY (g.status = 'gestartet') DESC, g.created_at DESC LIMIT 1) AS ref
        FROM fiaon_persons p WHERE p.id = ${id}`) as any[];
    if (p) {
      person = { personId: Number(p.id), name: String(p.name ?? "").trim() || name, ref: p.ref ?? null, quelle: "global" };
      personLand = p.country ? String(p.country) : null;
    }
  }

  // Das Land zählt nur für eine national geschriebene Nummer („0170 …“): Anfrage, Karte (bei Global steht es im Feld „ort“), Person.
  const [anfrage] = ein.firmaId ? ((await sqlPool`
    SELECT a.land FROM fiaon_lead_weg w JOIN fiaon_anfragen a ON a.id = w.anfrage_id
     WHERE w.firma_id = ${ein.firmaId} AND COALESCE(a.land, '') <> '' ORDER BY a.created_at DESC LIMIT 1`.catch(() => [])) as any[]) : [];
  const land = [anfrage?.land, ort, personLand].map((l) => String(l ?? "").trim().toUpperCase()).find((l) => /^[A-Z]{2}$/.test(l)) ?? null;
  return {
    ok: true, firma, person, name, land,
    nummer: landAusTelefon(ein.nummer).e164 ?? landAusTelefon(telefon).e164 ?? ein.nummer,
  };
}

/**
 * POST /telefon/ausweis — der kurzlebige Zugang für das Browser-SDK.
 *
 * Vier Wände, in dieser Reihenfolge: eingerichtet, echte Rolle, kein
 * Testkonto, erlaubte Nummer. Jede Wahl wird protokolliert — auch die
 * abgelehnte, denn genau die will man später sehen.
 */
router.post("/telefon/ausweis", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const rolle = await rolleVon(req.agent!.id);
    const nummerRoh = String(req.body?.nummer || "");
    const personId = req.body?.personId ? Number(req.body.personId) : null;

    const ablehnen = async (grund: string, code = 403) => {
      await wahlProtokoll({
        agentId: req.agent!.id, agentName: req.agent!.name, nummer: nummerRoh,
        personId, erlaubt: false, grund,
      });
      return res.status(code).json({ ok: false, error: grund });
    };

    if (!telefonBereit()) return ablehnen(einrichtungsStand().hinweis, 503);
    if (await istTestkonto(req.agent!.id)) {
      return ablehnen("Testkonten können nicht telefonieren.");
    }

    // ── NUR VERLÄNGERN (25.08.2026) ───────────────────────────────────────
    // Der Ausweis gilt eine Stunde; ein langes Gespräch oder ein lange
    // offener Tab braucht rechtzeitig einen frischen. Hier wird KEINE Nummer
    // geprüft und KEIN Anruf angelegt — nur derselbe Ausweis neu ausgestellt.
    // Florentines Abbruch mitten im Kundengespräch („Zugangsausweis wurde
    // abgelehnt") ist genau der Fall, den das verhindert.
    if (req.body?.nurVerlaengern === true) {
      const a = await zugangsAusweis(req.agent!.id);
      if (!a.ok) return res.status(500).json({ ok: false, error: a.grund });
      return res.json({ ok: true, token: a.token, identitaet: a.identitaet });
    }
    // ══════════════════════════════════════════════════════════════════════
    // JEDER MITARBEITER DARF TELEFONIEREN
    //
    // ── DER BEFUND (11.08.2026) ───────────────────────────────────────────
    // Der Vorgesetzte: „Das Handy soll für JEDEN funktionieren, der
    // Mitarbeiter ist!"
    //
    // Hier stand eine Liste aus drei Rollen — „agent", „vertriebsleiter",
    // „onboarding". Das Forderungsmanagement fehlte. Ein Mensch, dessen
    // ganze Arbeit darin besteht, Kunden wegen offener Raten anzurufen,
    // bekam: „Deine Rolle darf nicht telefonieren."
    //
    // ── WARUM JETZT EINE SPERRLISTE STATT EINER ERLAUBNISLISTE ────────────
    // Eine Erlaubnisliste muss man bei jeder neuen Rolle erweitern — und
    // genau das vergisst man. Der Fehler fällt erst auf, wenn ein Mensch vor
    // einer verschlossenen Tür steht und nicht arbeiten kann.
    //
    // Umgekehrt herum ist die Voreinstellung richtig: Wer ein aktives Konto
    // hat, darf telefonieren. Wer NICHT darf, muss namentlich hier stehen —
    // und das fällt beim Eintragen auf, nicht Wochen später.
    //
    // Die eigentlichen Grenzen sind ohnehin andere und stehen weiter unten:
    // die Richtlinie (Wand), das Testkonto (Wand) und die Frage, ob dieser
    // Mensch an DIESEN Kunden darf.
    // ══════════════════════════════════════════════════════════════════════
    const OHNE_TELEFON: string[] = [];
    if (OHNE_TELEFON.includes(rolle)) {
      return ablehnen("Deine Rolle darf nicht telefonieren.");
    }

    // ── DIE RICHTLINIE IST EINE WAND, KEIN HINWEIS ────────────────────────
    // Serverseitig geprüft, nicht in der Oberfläche versteckt. Wer ein
    // Gespräch ohne Hinweis aufzeichnet, macht sich nach § 201 StGB
    // persönlich strafbar — und FIAON hat die Aufzeichnung eingeschaltet.
    // Ein Knopf, den man in der Konsole umgehen kann, wäre hier keine
    // Absicherung, sondern eine Ausrede.
    const { darfWaehlen } = await import("../lib/fiaon-telefon-zusage");
    const richtlinie = await darfWaehlen(req.agent!.id);
    if (!richtlinie.erlaubt) {
      await wahlProtokoll({
        agentId: req.agent!.id, agentName: req.agent!.name, nummer: nummerRoh,
        personId, erlaubt: false, grund: "Telefon-Richtlinie nicht angenommen",
      });
      return res.status(412).json({
        ok: false, richtlinieOffen: true,
        neufassung: richtlinie.neufassung, error: richtlinie.grund,
      });
    }
    // ── DAS LAND DES KUNDEN, BEVOR GEWÄHLT WIRD (31.08.2026) ──────────────
    // Ohne diese Zeilen ratet `wahlPruefen` bei einer national geschriebenen
    // Nummer die Vorwahl — und aus dem Schweizer Kunden 0797435749 wurde am
    // 19.08.2026 dreimal +49797435749, also Deutschland. Das Land steht in der
    // Akte; es muss nur mitgegeben werden.
    //
    // `personId` ist hier nur ein VORSCHLAG aus der offenen Karte (die Zuordnung
    // nach der gewählten Nummer passiert weiter unten). Für die Landfrage genügt
    // er: Er entscheidet nicht, WEM der Anruf gehört, sondern nur, welche
    // Vorwahl zu einer unvollständigen Nummer passt. Fehlt er, verweigert
    // `wahlPruefen` — und das ist die richtige Richtung.
    let kundenLand: string | null = null;
    // E-611: Kommt der Anruf von einer Lead-Karte (oder einem Angebot ohne Karte), gilt die Karte — geprüft in kartenZiel.
    const ausDialer = req.body?.quelle === DIALER_QUELLE && ["vertriebsleiter", "admin"].includes(rolle);
    const firmaIdBody = Number(req.body?.firmaId) || null;
    const angebotIdBody = Number(req.body?.angebotId) || null;
    const karte = firmaIdBody || angebotIdBody
      ? await kartenZiel({ firmaId: firmaIdBody, angebotId: angebotIdBody, nummer: nummerRoh }) : null;
    if (karte && !karte.ok) return ablehnen(karte.grund, karte.code);
    const vorschlagId = karte ? 0 : Number(req.body?.personId) || 0;
    if (karte) kundenLand = karte.land;
    if (vorschlagId > 0) {
      const [pl] = (await sqlPool`
        SELECT country FROM fiaon_persons WHERE id = ${vorschlagId}
      `.catch(() => [])) as any[];
      kundenLand = pl?.country ?? null;
    }
    const pruefung = await wahlPruefen(karte ? karte.nummer : nummerRoh, sqlPool, kundenLand);
    if (!pruefung.erlaubt) return ablehnen(pruefung.grund!, 400);

    // ══════════════════════════════════════════════════════════════════════
    // DER TAGESSTAND DER RUFNUMMER — WARNT, SPERRT NICHT (19.08.2026)
    //
    // ── HIER STAND EINE WAND, UND SIE HAT DEN VERTRIEB ANGEHALTEN ─────────
    // Bis heute antwortete diese Stelle bei Erreichen der Grenze mit HTTP 429,
    // und der Agent konnte nicht mehr wählen. Die Begründung von damals lautete
    // ausdrücklich: „ein Schutz in der Oberfläche wäre eine Bitte, dieser hier
    // ist eine Wand."
    //
    // Die Wand stand an der falschen Stelle. GEMESSEN am 19.08.2026
    // (scripts/mess-anrufgrenze.ts): Zwischen 13:18 und 15:14 Uhr hat sie
    // **26 Anrufe** verhindert — 18 bei Lucas Böhnert, 8 bei Nikita Boychenko,
    // 9 Kunden waren nicht erreichbar. Die Grenze lag bei 100, der gemessene
    // Normalbetrieb bei bis zu 252 Anrufen je Nummer und Tag. Der Betreiber
    // musste die Einstellung auf 0 setzen, um weiterarbeiten zu lassen.
    //
    // Der Schaden durch eine spam-markierte Rufnummer ist ein VERMUTETER
    // Zukunftsschaden. Der Schaden durch ein blockiertes Vertriebsteam ist
    // heute und zählbar. Deshalb gilt ab jetzt die Hausregel aus AGENTS.md:
    // Schutzmechanismen warnen den Betreiber, sie halten die Kernarbeit nicht
    // an. Hart gesperrt wird nur, was Sicherheit oder Recht verlangt — die
    // Berechtigung (darfAnKunde), die Richtlinien-Zusage (darfWaehlen) und eine
    // fehlende oder unwählbare Nummer (wahlPruefen). Alle drei stehen oben.
    //
    // Hier wird deshalb NUR GEZÄHLT: Der Stand geht an das Panel des Agenten
    // (dezenter Hinweis) und, ab dem 1,5-fachen, als Warnung an den Betreiber.
    // Es gibt in diesem Block keinen `return` mehr.
    // E-516: Schweizer Kunde → Schweizer Absendernummer (wenn eingetragen), sonst wie bisher.
    // E-585 Nachtrag 9: die im Telefon gewählte Absendernummer (nur eigene Hotlines), sonst nach Zielland.
    const absender = absenderGewaehlt(pruefung.nummer!, req.body?.absender);
    const kontingent = await nummerKontingent(absender);
    if (kontingent.stufe === "warnung") {
      // Fire-and-forget: Eine Warnung an den Betreiber darf einen Anruf nicht
      // verzögern — und schon gar nicht verhindern, wenn sie selbst scheitert.
      void nummerWarnungMelden(absender, kontingent).catch(() => {});
    }

    // ══════════════════════════════════════════════════════════════════════
    // DER ANRUF FOLGT DER GEWÄHLTEN NUMMER — NICHT DER OFFENEN KARTE
    //
    // ── DER BEFUND (16.08.2026) ───────────────────────────────────────────
    // Team: „Mehrfach ‚Diana — Mailbox gesprochen', aber die Aufnahme gehört
    // zu einer komplett anderen Person."
    //
    // Hier stand ausschließlich `req.body.personId` — also das, was in der
    // Oberfläche gerade als Kundenkarte offen war. Wer eine Karte offen
    // hatte und eine fremde Nummer eintippte, hängte Aufnahme, Transkript
    // und KI-Notiz an die falsche Akte. Ein Datenschutzproblem, kein
    // Anzeigefehler.
    //
    // Jetzt entscheidet die Nummer. Die Karte ist nur noch ein Vorschlag,
    // dem widersprochen werden darf — und der Widerspruch steht im
    // Wahlprotokoll, damit man sieht, wie oft nebenher gewählt wird.
    // ══════════════════════════════════════════════════════════════════════
    const { anrufZuordnen, nummerMerken, akteRefFuerPerson } = await import("../lib/fiaon-anruf-zuordnung");
    const zuordnung: Awaited<ReturnType<typeof anrufZuordnen>> = karte
      ? { person: karte.person, mehrdeutig: false, kandidaten: [], anzeige: `Du rufst ${karte.name} an.`, widerspruch: false, gemeint: personId }
      : await anrufZuordnen(pruefung.nummer!, personId);
    // E-595 (18.12.2026): Kennt das System die Nummer NICHT, aber die Karte eines Kunden ist offen, gehört der Anruf zur
    // Karte — und die Nummer wird gemerkt (vorher hing so ein Gespräch an keiner Akte). Kennt es die Nummer, gilt weiter
    // die Nummer (Fund 16.08.2026: nebenher gewählte Nummern).
    const ueberKarte = !karte && !zuordnung.person && !!personId && personId > 0;
    const echtePersonId = zuordnung.person?.personId ?? (ueberKarte ? personId : null);
    const akteRef = zuordnung.person?.ref ?? (ueberKarte ? await akteRefFuerPerson(personId!) : null);
    // E-595: Gehört die Nummer zu keiner Person, aber zu einem Firmen-Lead → das Protokoll geht in dessen Firmenverlauf.
    // E-611: ebenso, wenn die Person gar keine Akte hat (Lead mit Person, ohne Bestellung, ohne Mandat) — vorher stand das
    // Gespräch dann in keinem Verlauf. Mit Lead-Karte steht die Firma fest.
    const { firmaZurNummer } = await import("../lib/fiaon-anruf-zuordnung");
    const firmaTreffer = karte ? karte.firma : !echtePersonId || !akteRef ? await firmaZurNummer(pruefung.nummer!) : null;

    // Die Zugriffsprüfung gilt für die Person, die WIRKLICH angerufen wird.
    // Vorher wurde die offene Karte geprüft — man konnte also einen fremden
    // Kunden anrufen, solange man eine eigene Karte offen hatte.
    if (echtePersonId && !(await darfAnKunde(req.agent!.id, rolle, echtePersonId))) {
      // E-670: Steht genau diese Nummer auf der eigenen Anrufliste, hat die Leitung den Anruf aufgetragen — auch wenn die Akte jemand anderem gehört.
      const { anruflisteDarfWaehlen } = await import("../lib/fiaon-anrufliste");
      if (!(await anruflisteDarfWaehlen(req.agent!.id, pruefung.nummer!).catch(() => false))) return ablehnen("Dieser Kunde wird von jemand anderem betreut.");
    }
    if (zuordnung.widerspruch) {
      await wahlProtokoll({
        agentId: req.agent!.id, agentName: req.agent!.name, nummer: pruefung.nummer!,
        personId: echtePersonId, erlaubt: true,
        grund: `Kartenkontext war Person ${personId}, gewählt wurde die Nummer von `
          + `${zuordnung.person!.name} (Person ${echtePersonId}) — der Anruf folgt der Nummer.`,
      });
    }

    // ── E-585: „ÜBER MEIN HANDY ANRUFEN" ───────────────────────────────────
    // Dieselben Wände wie oben (Richtlinie, Nummer, Zugriff). Statt eines
    // Browser-Ausweises ruft die Plattform danach das Handy des Mitarbeiters an.
    const ueberHandy = req.body?.weg === "handy";
    let handy: string | null = null;
    if (ueberHandy) {
      const { handyNummer } = await import("../lib/fiaon-hotline");
      const [ag] = (await sqlPool`SELECT phone FROM fiaon_agents WHERE id = ${req.agent!.id}`) as any[];
      handy = handyNummer(ag?.phone);
      if (!handy) {
        return ablehnen("Für „Über mein Handy“ fehlt deine Handynummer. Trag sie unter Mehr › Profil ein (mit Ländervorwahl, z. B. +49 170 …).", 400);
      }
    }

    const ausweis = await zugangsAusweis(req.agent!.id);
    if (!ausweis.ok) return ablehnen(ausweis.grund!, 503);

    await wahlProtokoll({
      agentId: req.agent!.id, agentName: req.agent!.name, nummer: pruefung.nummer!,
      personId: echtePersonId, erlaubt: true, grund: null,
    });
    // Der Anruf-Datensatz entsteht JETZT, nicht erst beim Rückruf von Twilio:
    // Bricht die Verbindung ab, bevor Twilio sich meldet, gäbe es sonst gar
    // keine Spur — und die Ergebnis-Pflicht liefe ins Leere.
    //
    // `ref` kommt aus der Zuordnung, nicht aus dem Body: Sonst hinge der
    // Verlaufseintrag weiter an der Bestellung der offenen Karte, während der
    // Anruf schon der richtigen Person gehört.
    // ── DIE HERKUNFT DER ZUORDNUNG STEHT DABEI (19.08.2026) ───────────────
    // Hier ist sie unstrittig: Diese Sitzung hat gewählt, also gehört ihr der
    // Anruf. Der Wert wird trotzdem geschrieben — sonst ist „gewaehlt" nur die
    // Abwesenheit von „zustaendigkeit", und eine Abwesenheit kann man nicht
    // von einem Versehen unterscheiden.
    const [c] = (await sqlPool`
      INSERT INTO fiaon_calls (person_id, ref, agent_id, nummer, status, von_nummer,
                               zuordnung_herkunft, firma_id)
      VALUES (${echtePersonId}, ${akteRef}, ${req.agent!.id},
              ${pruefung.nummer!}, 'gewaehlt', ${absender || null}, ${ueberKarte || karte ? "karte" : "gewaehlt"},
              ${firmaTreffer?.firmaId ?? null})
      RETURNING id
    `) as any[];
    if (ueberKarte && echtePersonId) void nummerMerken(echtePersonId, pruefung.nummer!, `anruf:karte:${req.agent!.id}`).catch(() => {});
    // E-611: Von Justins Anrufseite? Dann bekommt der Anruf seine Zeile dort (KI, Ergebnis, Vorschläge). Sie entsteht VOR dem Wählen,
    // damit jeder spätere Schritt weiß, wohin er gehört — aber ein Anruf wartet nie länger als anderthalb Sekunden darauf.
    if (ausDialer) {
      const anlegen = import("../lib/fiaon-global-dialer")
        .then((m) => m.dialerAnrufAnlegen({
          callId: Number(c.id), firmaId: firmaTreffer?.firmaId ?? null, angebotId: angebotIdBody, agentId: req.agent!.id,
          ...(typeof req.body?.gruppe === "string" ? { gruppe: req.body.gruppe } : {}),
        }))
        .catch((e) => console.error(`[TELEFON] Anrufseite, Anruf ${Number(c.id)}:`, String((e as Error)?.message ?? e).slice(0, 200)));
      await Promise.race([anlegen, new Promise((r) => setTimeout(r, 1500))]);
    }
    const anruftFirma = firmaTreffer ? { id: firmaTreffer.firmaId, name: firmaTreffer.firma } : null;

    if (ueberHandy && handy) {
      try {
        const { twilioClient } = await import("../lib/fiaon-aras-twilio-client");
        const client = await twilioClient();
        const ruf = await client.calls.create({
          to: handy, from: String(process.env.TWILIO_CALLER_ID || "").trim(),
          url: `${absoluteUrl("/api/fiaon/telefon/bruecke/twiml")}?anruf=${Number(c.id)}`, method: "POST",
          statusCallback: `${absoluteUrl("/api/fiaon/telefon/bruecke/status")}?anruf=${Number(c.id)}`,
          statusCallbackMethod: "POST", statusCallbackEvent: ["completed"],
          timeout: 25, timeLimit: (MAX_MINUTEN + 2) * 60,
        });
        await sqlPool`UPDATE fiaon_calls SET twilio_sid = ${String(ruf.sid)}, updated_at = NOW() WHERE id = ${Number(c.id)}`;
        await sqlPool`UPDATE fiaon_calls SET weg = 'handy' WHERE id = ${Number(c.id)}`.catch(() => {});
      } catch (e) {
        console.error("[TELEFON] Handy-Brücke:", String((e as Error)?.message ?? e).slice(0, 200));
        await sqlPool`
          UPDATE fiaon_calls SET status = 'fehlgeschlagen', ende = NOW(),
                 transkript_grund = 'Über das Handy: Twilio hat den Ruf an das Mitarbeiter-Handy nicht angenommen.', updated_at = NOW()
           WHERE id = ${Number(c.id)}
        `.catch(() => {});
        return res.status(502).json({ ok: false, error: "Dein Handy konnte gerade nicht angerufen werden. Versuch es gleich noch einmal — oder ruf über den Browser an." });
      }
      return res.json({
        ok: true, weg: "handy", callId: Number(c.id), nummer: pruefung.nummer, maxMinuten: MAX_MINUTEN,
        handyEnde: handy.slice(-3),
        anruftPerson: zuordnung.person
          ? { id: zuordnung.person.personId, name: zuordnung.person.name, ref: zuordnung.person.ref }
          : null,
        anruftFirma,
        anzeige: zuordnung.anzeige, mehrdeutig: zuordnung.mehrdeutig, zuordnungPflicht: !karte && zuordnung.person == null,
      });
    }

    res.json({
      ok: true, token: ausweis.token, identitaet: ausweis.identitaet,
      nummer: pruefung.nummer, callId: Number(c.id), maxMinuten: MAX_MINUTEN,
      // Damit das Panel „Du rufst [Name] an" anzeigen kann — und bei einer
      // unbekannten Nummer ausdrücklich sagt, dass die Zuordnung im
      // Ergebnis-Schritt nachgeholt werden muss.
      anruftPerson: zuordnung.person
        ? { id: zuordnung.person.personId, name: zuordnung.person.name, ref: zuordnung.person.ref }
        : null,
      // E-611: die Lead-Karte, zu der das Gespräch gehört — auch wenn sie nur über die Nummer gefunden wurde.
      anruftFirma,
      anzeige: zuordnung.anzeige,
      mehrdeutig: zuordnung.mehrdeutig,
      zuordnungPflicht: !karte && zuordnung.person == null,
    });
  } catch (err) {
    console.error("[TELEFON] ausweis:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// EINGEHENDE ANRUFE
//
// ── EINRICHTUNG BEI TWILIO ─────────────────────────────────────────────────
// Console → Phone Numbers → die eigene Nummer → Voice Configuration:
//
//     A call comes in:  Webhook
//     URL:              https://www.fiaon.com/api/fiaon/telefon/eingehend
//     HTTP:             POST
//
// Das ist NICHT die TwiML-App (die ist für ausgehende Rufe aus dem Browser),
// sondern die Einstellung an der Nummer selbst.
// ═══════════════════════════════════════════════════════════════════════════

/**
 * POST /telefon/eingehend — ein Kunde ruft an.
 *
 * ── OFFEN, ABER NICHT UNGESCHÜTZT ─────────────────────────────────────────
 * Twilio ruft diese Adresse ohne Anmeldung auf, also muss sie offen sein. Sie
 * gibt aber NICHTS preis: Die Antwort ist TwiML, das Twilio ausführt — kein
 * Kundenname, keine Nummer, keine Historie steht darin. Wer die Adresse
 * fremd aufruft, bekommt eine Ansage für einen unbekannten Anrufer.
 *
 * Die Twilio-Signatur wird geprüft, wenn ein Auth-Token gesetzt ist.
 */
router.post("/telefon/eingehend", async (req: Request, res: Response) => {
  const b = (req.body ?? {}) as any;
  const von = String(b.From || b.Caller || "");
  const sid = String(b.CallSid || "");
  // Die angerufene FIAON-Nummer (089, später Wien/London) — sie bestimmt die Sprache der Ansage.
  const angerufen = String(b.To || b.Called || "");
  res.type("text/xml");

  try {
    const { eingehendProtokollieren } = await import("../lib/fiaon-anruf-eingehend");
    const { hotlineZustaendig, hotlineBesitzer, twimlHotlineStart, spracheFuer } = await import("../lib/fiaon-hotline");

    // ── E-585: PRÜFANRUFE ────────────────────────────────────────────────
    // Der Hotline-Wächter (HOTLINE_PRUEFANRUFER, keine echte Nummer) und
    // Testanrufe von unserer eigenen Prüfnummer (ENV TELEFON_PRUEFNUMMER, eine
    // FIAON-eigene Nummer — nie ein Kunde) hören Ansage und Mailbox-Ansage:
    // kein Protokoll, kein Klingeln beim Team, keine Aufgabe.
    const pruefnummer = String(process.env.TELEFON_PRUEFNUMMER || "").trim();
    const { HOTLINE_PRUEFANRUFER } = await import("../lib/fiaon-hotline");
    // E-585 Nachtrag 3: Mit TELEFON_PRUEFZIEL läuft der Prüfanruf den GANZEN Weg (Warteschleife,
    // Ruf an das Prüfziel statt ans Team, Annahme, Gespräch, Aufnahme) — auf dem Prüfkonto.
    const pruefDurchlauf = !!(pruefnummer && von === pruefnummer && pruefZiel());
    if (von === HOTLINE_PRUEFANRUFER || (pruefnummer && von === pruefnummer && !pruefDurchlauf)) {
      const { twiml, tonUrl, esc, spracheFuer } = await import("../lib/fiaon-hotline");
      const sp = spracheFuer(angerufen);
      return res.send(twiml(`<Play>${esc(tonUrl("begruessung", sp))}</Play>\n  <Play>${esc(tonUrl("mailbox", sp))}</Play>\n  <Hangup/>`));
    }

    // E-585: Privat wie bisher, dazu FIAON Global (Mandat oder Firmen-Lead mit Betreuer).
    const z = pruefDurchlauf
      ? { person: null, agentId: await pruefKonto(), agentName: "Prüfkonto", grundKennung: "pruefung" } as any
      : await hotlineZustaendig(von);

    // ── DER ANRUF STEHT IM PROTOKOLL, BEVOR ES KLINGELT ───────────────────
    // Auch wenn niemand rangeht: Ein verpasster Anruf ist die wichtigste
    // Information von allen — da wollte jemand etwas und hat es nicht
    // bekommen. Ohne Eintrag ruft niemand zurück.
    // E-585: `fiaon_calls.agent_id` ist NOT NULL. Ohne Zuständigen scheiterte der
    // Eintrag still (unbekannte Anrufer standen nirgends). Jetzt trägt ihn der,
    // der den Rückruf bekommt (Global-Zuständiger, sonst Vertriebsleitung).
    const besitzer = await hotlineBesitzer(z).catch(() => null);
    const callId = sid
      ? await eingehendProtokollieren({
        twilioSid: sid, von, personId: z.person?.id ?? null,
        agentId: z.agentId ?? besitzer, grundKennung: z.grundKennung,
      }).catch(() => null)
      : null;

    const start = await twimlHotlineStart({
      anrufId: callId, anrufer: von, hotlineNummer: angerufen || String(process.env.TWILIO_CALLER_ID || ""),
      sprache: spracheFuer(angerufen),
      aufnahmeCallback: absoluteUrl("/api/fiaon/telefon/aufnahme") + (callId ? `?anruf=${callId}` : ""),
      ziele: pruefDurchlauf ? await pruefZiele() : undefined,
    });

    console.log(`[TELEFON] Eingehend von ${von}: ${z.person?.name ?? "unbekannt"}`
      + ` → zuständig ${z.agentName ?? "niemand"} (${z.grundKennung})`
      + (start.mitAuswahl ? " · Sprachwahl" : ` · klingelt bei ${start.ziele.map((x) => `${x.art}:${x.agentId}`).join(",") || "niemandem → Mailbox"}`)
      + `${callId ? ` · Anruf #${callId}` : ""}`);

    res.send(start.xml);
    // Erst steht der Anrufer in der Schlange, dann klingeln die Telefone (Warteschleife).
    if (start.beineStarten) setImmediate(() => void start.beineStarten!().catch((e) => console.error("[HOTLINE] Rufe starten:", e)));
    return;
  } catch (err) {
    console.error("[TELEFON] eingehend:", err);
    // ── E-585: BEI EINEM FEHLER ÜBERNIMMT DER NOTFALL-WEG ────────────────
    // Vorher: „technische Störung" und Auflegen. Jetzt antwortet die Adresse
    // mit 500 — Twilio ruft dann die voice_fallback_url der Nummer auf (Studio-
    // Flow „FIAON Hotline Notfall-Weg": Ansage, Handys der Vertriebsleitung,
    // Mailbox). Ist kein Notfall-Weg eingetragen, spielt Twilio seine eigene
    // Fehlermeldung — der Hotline-Wächter meldet das stündlich.
    return res.status(500).type("text/plain").send("Hotline-Fehler");
  }
});

/** POST /telefon/eingehend/nach-dial — Twilio meldet, wie das Klingeln ausging. */
router.post("/telefon/eingehend/nach-dial", async (req: Request, res: Response) => {
  const b = (req.body ?? {}) as any;
  const stand = String(b.DialCallStatus || "");
  const sid = String(b.CallSid || "");
  const stufe = Number(req.query?.stufe) || 0;
  const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
  res.type("text/xml");
  try {
    const { wurdeVerbunden, twiml, twimlKlingeln, twimlMailbox, spracheFuer } = await import("../lib/fiaon-hotline");
    const verbunden = wurdeVerbunden(b);
    // ── E-585: VERBUNDEN → FERTIG. SONST RUNDE 2 ODER MAILBOX, NIE AUFLEGEN ──
    // Vorher kam hier bei „niemand ran" eine leere Antwort — und Twilio legte
    // auf (nach einem <Dial> mit `action` zählt nur diese Antwort).
    if (verbunden) {
      if (sid) {
        await sqlPool`
          UPDATE fiaon_calls SET status = 'beendet', ende = COALESCE(ende, NOW()), updated_at = NOW()
          WHERE twilio_sid = ${sid}
        `.catch(() => {});
      }
      return res.send(twiml("<Hangup/>"));
    }
    const sprache = req.query?.sprache === "en" ? "en" : req.query?.sprache === "de" ? "de" : spracheFuer(String(b.To || b.Called || ""));
    // Runde 1 „abgenommen, aber nicht verbunden" = eine private Handy-Mailbox (oder niemand drückte die 1).
    // Das beendet alle anderen Klingelnden — also noch einmal bei allen anderen (Runde 2).
    const dialSid = String(b.DialCallSid || "");
    if (stufe === 1 && String(b.DialCallStatus || "") === "completed" && dialSid) {
      let ohne: string[] = [];
      try {
        const { twilioClient } = await import("../lib/fiaon-aras-twilio-client");
        const kind = await (await twilioClient()).calls(dialSid).fetch();
        ohne = [String(kind?.to || "")].filter(Boolean);
      } catch { /* ohne Auskunft: alle noch einmal */ }
      const k = await twimlKlingeln({
        anrufId, sprache, runde: 2, ohne,
        anrufer: String(b.From || b.Caller || ""), hotlineNummer: String(b.To || b.Called || process.env.TWILIO_CALLER_ID || ""),
        aufnahmeCallback: absoluteUrl("/api/fiaon/telefon/aufnahme") + (anrufId ? `?anruf=${anrufId}` : ""),
      });
      if (k.ziele.length) return res.send(k.xml);
    }
    // Niemand ran (oder Runde 2 vorbei): Mailbox in der gewählten Sprache.
    if (sid) {
      await sqlPool`
        UPDATE fiaon_calls SET status = 'verpasst', ergebnis = COALESCE(ergebnis, 'nicht_angenommen'), updated_at = NOW()
        WHERE twilio_sid = ${sid} AND status IN ('laeuft', 'verpasst')
      `.catch(() => {});
    }
    console.warn(`[TELEFON] Hotline: niemand ran (${stand || "?"}, Stufe ${stufe || "alt"}) → Mailbox · ${sid}`);
    return res.send(twiml(twimlMailbox({ anrufId, sprache })));
  } catch (err) {
    console.error("[TELEFON] nach-dial:", err);
    // E-585: Nie auflegen, wenn zwischen zwei Stufen etwas klemmt (z. B. Datenbank) — die Mailbox braucht keine.
    try {
      const { twiml, twimlMailbox, spracheFuer } = await import("../lib/fiaon-hotline");
      return res.send(twiml(twimlMailbox({ anrufId, sprache: req.query?.sprache === "en" ? "en" : spracheFuer(String(b.To || b.Called || "")) })));
    } catch {
      return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response/>`);
    }
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// E-585 — HOTLINE: Rückfrage am Handy, Mailbox, verpasste Anrufe
//
// Alle diese Adressen ruft NUR Twilio auf. Sie prüfen deshalb die Twilio-
// Signatur (dieselbe Prüfung wie ARAS, URL aus APP_BASE_URL) — sie nennen
// Kundennamen oder schreiben in die Anruf-Zeile.
// ═══════════════════════════════════════════════════════════════════════════
async function nurTwilio(req: Request, res: Response): Promise<boolean> {
  const { twilioSignaturPruefen } = await import("../lib/fiaon-aras-twilio-client");
  const p = twilioSignaturPruefen(req);
  if (p.ok) return true;
  console.warn(`[TELEFON] Twilio-Signatur abgelehnt (${req.path}): ${p.grund}`);
  res.status(403).type("text/plain").send("Forbidden");
  return false;
}

/** Wie heißt der Mensch an dieser Anruf-Zeile? Name aus der Akte, sonst die Firma (Global), sonst null. */
async function anruferName(anrufId: number | null): Promise<{ name: string | null; nummer: string; personId: number | null; agentId: number | null } | null> {
  if (!anrufId) return null;
  const [c] = (await sqlPool`
    SELECT c.nummer, c.person_id, c.agent_id,
           NULLIF(TRIM(COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''), p.company_name, p.contact_name, '')), '') AS name
      FROM fiaon_calls c LEFT JOIN fiaon_persons p ON p.id = c.person_id
     WHERE c.id = ${anrufId}
  `.catch(() => [])) as any[];
  if (!c) return null;
  let name: string | null = c.name ?? null;
  if (!name) {
    const { hotlineZustaendig } = await import("../lib/fiaon-hotline");
    const z = await hotlineZustaendig(String(c.nummer || "")).catch(() => null);
    name = (z as any)?.firma || null;
  }
  return { name, nummer: String(c.nummer || ""), personId: c.person_id != null ? Number(c.person_id) : null, agentId: c.agent_id != null ? Number(c.agent_id) : null };
}

/** POST /telefon/hotline/frage — Twilio fragt, was das Handy des Mitarbeiters hören soll. */
router.post("/telefon/hotline/frage", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  try {
    const { twimlFrage } = await import("../lib/fiaon-hotline");
    const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
    const agentId = Number(String(req.query?.agent || "").replace(/\D/g, "")) || 0;
    const a = await anruferName(anrufId);
    res.send(twimlFrage({ wer: a?.name || "einer unbekannten Nummer", anrufId, agentId, sprache: req.query?.sprache === "en" ? "en" : "de" }));
  } catch (err) {
    console.error("[TELEFON] hotline/frage:", err);
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
  }
});

/**
 * POST /telefon/hotline/sprache — nach der Sprachwahl (1 Deutsch, 2 English; ohne Taste Deutsch):
 * Bei Englisch erst der englische Hinweis (Aufnahme, „one moment"), dann klingelt es bei allen.
 */
router.post("/telefon/hotline/sprache", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const b = (req.body ?? {}) as any;
  const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
  try {
    const { hotlineVerbinden, esc } = await import("../lib/fiaon-hotline");
    // 1 = Deutsch, 2 = English, keine Taste = die Sprache der angerufenen Nummer (`std`, US/London englisch).
    const std = req.query?.std === "en" ? "en" : "de";
    const ziffer = String(b.Digits || "");
    const sprache = ziffer === "2" ? "en" : ziffer === "1" ? "de" : std;
    const anrufer = String(b.From || b.Caller || "");
    const k = await hotlineVerbinden({
      anrufId, sprache, anrufer,
      hotlineNummer: String(b.To || b.Called || process.env.TWILIO_CALLER_ID || ""),
      aufnahmeCallback: absoluteUrl("/api/fiaon/telefon/aufnahme") + (anrufId ? `?anruf=${anrufId}` : ""),
      // In der Warteschleife sagt der erste Teil (warten_en_1) den Aufnahme-Hinweis auf Englisch selbst;
      // auf jedem anderen Weg (Mailbox, alter <Dial>) kommt er vorher als eigene Ansage.
      vorspannOhneSchleife: sprache === "en" && std === "de" ? `<Play>${esc(absoluteUrl("/ton/weiter_en.wav"))}</Play>` : undefined,
      // Englische Nummer, aber Deutsch gewählt: Der Aufnahme-Hinweis kam bisher nur auf Englisch — jetzt auf Deutsch.
      vorspann: sprache === "de" && std === "en" ? `<Play>${esc(absoluteUrl("/ton/hinweis_de.wav"))}</Play>` : undefined,
      ziele: pruefZiel() && anrufer === String(process.env.TELEFON_PRUEFNUMMER || "").trim() ? await pruefZiele() : undefined,
    });
    console.log(`[TELEFON] Hotline Sprache ${sprache} · ${k.weg} · ${k.ziele.map((x) => `${x.art}:${x.agentId}`).join(",") || "niemand → Mailbox"}${anrufId ? ` · Anruf #${anrufId}` : ""}`);
    if (!k.ziele.length && anrufId) {
      await sqlPool`UPDATE fiaon_calls SET status = 'verpasst', ergebnis = COALESCE(ergebnis, 'nicht_angenommen'), updated_at = NOW() WHERE id = ${anrufId} AND status = 'laeuft'`.catch(() => {});
    }
    res.send(k.xml);
    if (k.beineStarten) setImmediate(() => void k.beineStarten!().catch((e) => console.error("[HOTLINE] Rufe starten:", e)));
    return;
  } catch (err) {
    console.error("[TELEFON] hotline/sprache:", err);
    const { twiml, twimlMailbox } = await import("../lib/fiaon-hotline");
    const ziffer = String(b.Digits || "");
    return res.send(twiml(twimlMailbox({ anrufId, sprache: ziffer === "2" ? "en" : ziffer === "1" ? "de" : req.query?.std === "en" ? "en" : "de" })));
  }
});

/** POST /telefon/hotline/annehmen — der Mitarbeiter hat am Handy eine Taste gedrückt. Nur die 1 verbindet. */
router.post("/telefon/hotline/annehmen", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const ziffer = String((req.body as any)?.Digits ?? "");
  const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
  const agentId = Number(String(req.query?.agent || "").replace(/\D/g, "")) || null;
  if (ziffer !== "1") return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
  // Wer am Handy angenommen hat, führt das Gespräch — die Zeile gehört ihm (Nachbereitung, Ergebnis).
  if (anrufId && agentId) {
    await sqlPool`
      UPDATE fiaon_calls SET agent_id = ${agentId}, zuordnung_herkunft = 'angenommen', updated_at = NOW()
       WHERE id = ${anrufId} AND richtung = 'eingehend'
    `.catch((e) => console.error("[TELEFON] hotline/annehmen:", e));
  }
  // Leere Antwort = durchstellen.
  res.send(`<?xml version="1.0" encoding="UTF-8"?><Response/>`);
});

// ═══════════════════════════════════════════════════════════════════════════
// E-585 NACHTRAG 3 — DIE WARTESCHLEIFE (Twilio ruft diese Adressen; Signatur Pflicht)
// ═══════════════════════════════════════════════════════════════════════════
const anrufKennung = (req: Request) => Number(String(req.query?.anruf || "").replace(/\D/g, "")) || 0;
const xmlLeer = `<?xml version="1.0" encoding="UTF-8"?><Response/>`;
const xmlAuflegen = `<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`;

/** Das Prüfziel (eine FIAON-eigene Nummer, die selbst abnimmt und die 1 drückt) — nur mit ENV TELEFON_PRUEFZIEL. */
function pruefZiel(): string | null {
  const z = String(process.env.TELEFON_PRUEFZIEL || "").trim();
  return /^\+[1-9]\d{6,15}$/.test(z) ? z : null;
}
/** Prüfanrufe gehören dem Prüfkonto (kein Kunde, kein Mitarbeiter bekommt sie). */
async function pruefKonto(): Promise<number | null> {
  const [a] = (await sqlPool`SELECT id FROM fiaon_agents WHERE active AND COALESCE(pruefkonto, FALSE) ORDER BY id LIMIT 1`.catch(() => [])) as any[];
  return a ? Number(a.id) : null;
}
async function pruefZiele(): Promise<{ art: "handy"; agentId: number; nummer: string }[]> {
  const z = pruefZiel();
  return z ? [{ art: "handy", agentId: (await pruefKonto()) ?? 0, nummer: z }] : [];
}

/** POST /telefon/hotline/warten — Twilio fragt, was der wartende Anrufer hört (Musik-Teil oder <Leave/>). */
router.post("/telefon/hotline/warten", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const { twimlWarten, twiml } = await import("../lib/fiaon-hotline");
  try {
    const [c] = (await sqlPool`SELECT hotline_beine FROM fiaon_calls WHERE id = ${anrufKennung(req)}`) as any[];
    res.send(twimlWarten({
      wartezeit: Number((req.body as any)?.QueueTime ?? 0), sprache: req.query?.sprache === "en" ? "en" : "de",
      hb: c?.hotline_beine ?? null,
    }));
  } catch (err) {
    console.error("[HOTLINE] warten:", err);
    res.send(twiml("<Leave/>"));
  }
});

/** POST /telefon/hotline/nach-warten — der Anrufer verlässt die Schlange: verbunden, aufgelegt oder Mailbox. */
router.post("/telefon/hotline/nach-warten", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const b = (req.body ?? {}) as any;
  const anrufId = anrufKennung(req);
  const sprache = req.query?.sprache === "en" ? "en" : "de";
  const ergebnis = String(b.QueueResult || "");
  const { twiml, twimlMailbox, hotlineBeineBeenden } = await import("../lib/fiaon-hotline");
  // Die Schlange gehört nur diesem Anruf — danach weg damit (Twilio hebt Schlangen sonst auf).
  const schlange = String(b.QueueSid || "");
  setImmediate(() => void (async () => {
    if (anrufId) await hotlineBeineBeenden(anrufId, null).catch(() => {});
    if (schlange) {
      const { twilioClient } = await import("../lib/fiaon-aras-twilio-client");
      await (await twilioClient()).queues(schlange).remove().catch(() => {});
    }
  })().catch(() => {}));
  try {
    if (ergebnis === "bridged" || ergebnis === "bridging-in-process") {
      if (anrufId) await sqlPool`UPDATE fiaon_calls SET status = 'beendet', ende = COALESCE(ende, NOW()), updated_at = NOW() WHERE id = ${anrufId} AND status = 'laeuft'`.catch(() => {});
      return res.send(twiml("<Hangup/>"));
    }
    if (ergebnis === "hangup") {
      // Aufgelegt, bevor jemand dran war: verpasst → Rückruf-Auftrag (wie beim Auflegen ohne Warteschleife).
      if (anrufId) {
        const [c] = (await sqlPool`
          UPDATE fiaon_calls SET status = 'verpasst', ergebnis = COALESCE(ergebnis, 'nicht_angenommen'),
                 ende = COALESCE(ende, NOW()), updated_at = NOW()
           WHERE id = ${anrufId} AND status IN ('laeuft', 'beendet') AND recording_url IS NULL
           RETURNING id
        `.catch(() => [])) as any[];
        if (c) setTimeout(() => void hotlineRueckrufAuftrag(anrufId).catch((e) => console.error("[HOTLINE] Rückruf-Auftrag:", e)), 180_000);
      }
      console.warn(`[HOTLINE] Anruf #${anrufId}: aufgelegt in der Warteschleife (${b.QueueTime ?? "?"} s)`);
      return res.send(xmlLeer);
    }
    // leave (niemand frei / Höchstzeit), error, queue-full …: Mailbox in der gewählten Sprache.
    if (anrufId) await sqlPool`UPDATE fiaon_calls SET status = 'verpasst', ergebnis = COALESCE(ergebnis, 'nicht_angenommen'), updated_at = NOW() WHERE id = ${anrufId} AND status = 'laeuft'`.catch(() => {});
    console.warn(`[HOTLINE] Anruf #${anrufId}: niemand frei (${ergebnis || "?"}) → Mailbox`);
    return res.send(twiml(twimlMailbox({ anrufId: anrufId || null, sprache })));
  } catch (err) {
    console.error("[HOTLINE] nach-warten:", err);
    return res.send(twiml(twimlMailbox({ anrufId: anrufId || null, sprache })));
  }
});

/** POST /telefon/hotline/bein — ein Telefon im Team hat abgenommen (Browser: angenommen; Handy: Rückfrage). */
router.post("/telefon/hotline/bein", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const anrufId = anrufKennung(req);
  const agentId = Number(String(req.query?.agent || "").replace(/\D/g, "")) || 0;
  const sprache = req.query?.sprache === "en" ? "en" : "de";
  try {
    const { twimlFrage, twimlZurSchlange, hotlineAnnehmen } = await import("../lib/fiaon-hotline");
    const [c] = (await sqlPool`SELECT status, hotline_beine FROM fiaon_calls WHERE id = ${anrufId}`) as any[];
    if (!c || c.status !== "laeuft" || c.hotline_beine?.angenommen != null) {
      return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Say language="de-DE" voice="Polly.Vicki-Neural">Der Anruf wurde bereits angenommen.</Say><Hangup/></Response>`);
    }
    if (req.query?.art === "handy") {
      const a = await anruferName(anrufId);
      return res.send(twimlFrage({ wer: a?.name || a?.nummer || "einer unbekannten Nummer", anrufId, agentId, sprache, aktion: "/api/fiaon/telefon/hotline/bein-los" }));
    }
    // Im Browser war der Klick auf „Annehmen" die Zusage.
    if (await hotlineAnnehmen({ anrufId, agentId, beinSid: String((req.body as any)?.CallSid || "") })) {
      console.log(`[HOTLINE] Anruf #${anrufId}: angenommen im Browser von #${agentId}`);
      return res.send(twimlZurSchlange({ anrufId }));
    }
    return res.send(xmlAuflegen);
  } catch (err) {
    console.error("[HOTLINE] bein:", err);
    return res.send(xmlAuflegen);
  }
});

/** POST /telefon/hotline/bein-los — am Handy eine Taste gedrückt. Nur die 1 holt den Anrufer ab. */
router.post("/telefon/hotline/bein-los", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const anrufId = anrufKennung(req);
  const agentId = Number(String(req.query?.agent || "").replace(/\D/g, "")) || 0;
  if (String((req.body as any)?.Digits ?? "") !== "1") return res.send(xmlAuflegen);
  try {
    const { twimlZurSchlange, hotlineAnnehmen } = await import("../lib/fiaon-hotline");
    if (await hotlineAnnehmen({ anrufId, agentId, beinSid: String((req.body as any)?.CallSid || "") })) {
      console.log(`[HOTLINE] Anruf #${anrufId}: angenommen am Handy von #${agentId}`);
      return res.send(twimlZurSchlange({ anrufId }));
    }
    return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Say language="de-DE" voice="Polly.Vicki-Neural">Ein Kollege hat den Anruf bereits angenommen.</Say><Hangup/></Response>`);
  } catch (err) {
    console.error("[HOTLINE] bein-los:", err);
    return res.send(xmlAuflegen);
  }
});

/**
 * POST /telefon/hotline/bein-dial — das Abholen ist vorbei. War gar kein Gespräch (die Schlange war in
 * den ersten Sekunden noch leer), bis zu drei Versuche; sonst auflegen.
 */
router.post("/telefon/hotline/bein-dial", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const anrufId = anrufKennung(req);
  const versuch = Number(req.query?.versuch) || 1;
  const dauer = Number((req.body as any)?.DialCallDuration ?? 0) || 0;
  try {
    if (dauer > 0 || versuch >= 3 || !anrufId) return res.send(xmlAuflegen);
    const [c] = (await sqlPool`
      SELECT 1 FROM fiaon_calls
       WHERE id = ${anrufId} AND status = 'laeuft'
         AND (hotline_beine->>'angenommen_um')::timestamptz > NOW() - INTERVAL '15 seconds'
    `.catch(() => [])) as any[];
    if (!c) return res.send(xmlAuflegen);
    const { twiml, dialZurSchlange } = await import("../lib/fiaon-hotline");
    return res.send(twiml(`<Pause length="1"/>\n  ${dialZurSchlange({ anrufId, versuch: versuch + 1 })}`));
  } catch (err) {
    console.error("[HOTLINE] bein-dial:", err);
    return res.send(xmlAuflegen);
  }
});

/** POST /telefon/hotline/bein-ende — ein Ruf ans Team ist vorbei (egal wie). Die Warteschleife zählt mit. */
router.post("/telefon/hotline/bein-ende", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml").send(xmlLeer);
  const anrufId = anrufKennung(req);
  const sid = String((req.body as any)?.CallSid || "");
  if (!anrufId || !sid) return;
  await sqlPool`
    UPDATE fiaon_calls
       SET hotline_beine = jsonb_set(COALESCE(hotline_beine, '{}'::jsonb), '{ende}',
             COALESCE(hotline_beine->'ende', '[]'::jsonb) || to_jsonb(${sid}::text)),
           updated_at = NOW()
     WHERE id = ${anrufId} AND hotline_beine IS NOT NULL
  `.catch((e) => console.error("[HOTLINE] bein-ende:", e));
});

// ═══════════════════════════════════════════════════════════════════════════
// E-585 NACHTRAG 9 (Teil 2): WEITERLEITEN AN EINEN KOLLEGEN — siehe server/lib/fiaon-weiterleiten.ts
// ═══════════════════════════════════════════════════════════════════════════
/** GET /telefon/kollegen — wer kann übernehmen? „frei“ = Office-Telefon gerade offen. */
router.get("/telefon/kollegen", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const { kollegenFuerWeiterleitung } = await import("../lib/fiaon-weiterleiten");
    res.json({ ok: true, kollegen: await kollegenFuerWeiterleitung(req.agent!.id) });
  } catch (err) {
    console.error("[WEITER] kollegen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** POST /telefon/:id/weiterleiten {an} — das laufende Gespräch an einen Kollegen geben. */
router.post("/telefon/:id/weiterleiten", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const anrufId = Number(req.params.id) || 0;
    const an = Number(req.body?.an) || 0;
    if (!anrufId || !an) return res.status(400).json({ ok: false, error: "Wen? Bitte einen Kollegen wählen." });
    const [ich] = (await sqlPool`SELECT COALESCE(NULLIF(first_name, ''), name) AS name FROM fiaon_agents WHERE id = ${req.agent!.id}`.catch(() => [])) as any[];
    const { weiterleiten } = await import("../lib/fiaon-weiterleiten");
    const r = await weiterleiten({ anrufId, vonAgent: req.agent!.id, vonName: String(ich?.name ?? req.agent!.name ?? "Kollege"), anAgent: an });
    if (!r.ok) return res.status(409).json({ ok: false, error: r.fehler });
    res.json({ ok: true, name: r.name });
  } catch (err) {
    console.error("[WEITER] weiterleiten:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** POST /telefon/weiter/warten — die Schlange des weitergeleiteten Kunden: Musik oder <Leave/>. */
router.post("/telefon/weiter/warten", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  try {
    const { twimlWeiterWarten } = await import("../lib/fiaon-weiterleiten");
    const [c] = (await sqlPool`SELECT weiterleitung FROM fiaon_calls WHERE id = ${anrufKennung(req)}`.catch(() => [])) as any[];
    res.send(twimlWeiterWarten({ wartezeit: Number((req.body as any)?.QueueTime ?? 0), sprache: req.query?.sprache === "en" ? "en" : "de", stand: c?.weiterleitung ?? null }));
  } catch (err) {
    console.error("[WEITER] warten:", err);
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Leave/></Response>`);
  }
});

/** POST /telefon/weiter/nach — die Schlange ist vorbei: verbunden (fertig), aufgelegt, oder niemand → Mailbox. */
router.post("/telefon/weiter/nach", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const b = (req.body ?? {}) as any;
  const anrufId = anrufKennung(req);
  const sprache = req.query?.sprache === "en" ? "en" : "de";
  const ergebnis = String(b.QueueResult || "");
  const schlange = String(b.QueueSid || "");
  if (schlange) setImmediate(() => void (async () => {
    const { twilioClient } = await import("../lib/fiaon-aras-twilio-client");
    await (await twilioClient()).queues(schlange).remove().catch(() => {});
  })().catch(() => {}));
  try {
    if (ergebnis === "bridged" || ergebnis === "bridging-in-process") return res.send(xmlAuflegen);
    await sqlPool`UPDATE fiaon_calls SET weiterleitung = weiterleitung || ${sqlPool.json({ ende: true } as any)} WHERE id = ${anrufId} AND weiterleitung IS NOT NULL`.catch(() => {});
    if (ergebnis === "hangup") {
      console.warn(`[WEITER] Anruf #${anrufId}: Kunde legte in der Weiterleitung auf (${b.QueueTime ?? "?"} s)`);
      return res.send(xmlLeer);
    }
    console.warn(`[WEITER] Anruf #${anrufId}: niemand übernahm (${ergebnis || "?"}) → Mailbox`);
    const { twiml, twimlMailbox } = await import("../lib/fiaon-hotline");
    return res.send(twiml(twimlMailbox({ anrufId: anrufId || null, sprache })));
  } catch (err) {
    console.error("[WEITER] nach:", err);
    return res.send(xmlAuflegen);
  }
});

/** POST /telefon/weiter/bein — ein Telefon hat den weitergeleiteten Ruf angenommen → Kunden abholen. */
router.post("/telefon/weiter/bein", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const anrufId = anrufKennung(req);
  const neuId = Number(String(req.query?.neu || "").replace(/\D/g, "")) || 0;
  const agentId = Number(String(req.query?.agent || "").replace(/\D/g, "")) || 0;
  try {
    const { weiterAnnehmen, twimlWeiterAbholen } = await import("../lib/fiaon-weiterleiten");
    if (anrufId && neuId && await weiterAnnehmen({ anrufId, neuId, agentId })) {
      console.log(`[WEITER] Anruf #${anrufId}: übernommen von #${agentId} (Zeile #${neuId})`);
      return res.send(twimlWeiterAbholen(anrufId, neuId));
    }
    return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Say language="de-DE" voice="Polly.Vicki-Neural">Der Anruf wurde bereits übernommen.</Say><Hangup/></Response>`);
  } catch (err) {
    console.error("[WEITER] bein:", err);
    return res.send(xmlAuflegen);
  }
});

/** POST /telefon/weiter/bein-dial — das Gespräch des Übernehmenden ist vorbei (oder die Schlange war noch leer). */
router.post("/telefon/weiter/bein-dial", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const anrufId = anrufKennung(req);
  const neuId = Number(String(req.query?.neu || "").replace(/\D/g, "")) || 0;
  const versuch = Number(req.query?.versuch) || 1;
  const dauer = Number((req.body as any)?.DialCallDuration ?? 0) || 0;
  try {
    if (dauer > 0 || versuch >= 3) {
      if (neuId) await sqlPool`UPDATE fiaon_calls SET status = 'beendet', ende = COALESCE(ende, NOW()),
                                 dauer_sek = COALESCE(dauer_sek, ${dauer || null}), updated_at = NOW()
                                WHERE id = ${neuId} AND status = 'laeuft'`.catch(() => {});
      return res.send(xmlAuflegen);
    }
    const { twimlWeiterAbholen } = await import("../lib/fiaon-weiterleiten");
    const x = twimlWeiterAbholen(anrufId, neuId, versuch + 1).replace("<Response>\n  ", "<Response>\n  <Pause length=\"1\"/>\n  ");
    return res.send(x);
  } catch (err) {
    console.error("[WEITER] bein-dial:", err);
    return res.send(xmlAuflegen);
  }
});

/** POST /telefon/weiter/bein-ende — der Ruf ans Telefon ist vorbei. Niemand angenommen → Rückweg bzw. Mailbox. */
router.post("/telefon/weiter/bein-ende", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml").send(xmlLeer);
  const anrufId = anrufKennung(req);
  const neuId = Number(String(req.query?.neu || "").replace(/\D/g, "")) || 0;
  if (!anrufId || !neuId) return;
  try {
    const [c] = (await sqlPool`SELECT weiterleitung FROM fiaon_calls WHERE id = ${anrufId}`.catch(() => [])) as any[];
    const st = c?.weiterleitung;
    if (!st || st.angenommen != null || Number(st.neu) !== neuId) return;
    const { weiterNiemand } = await import("../lib/fiaon-weiterleiten");
    await weiterNiemand(anrufId, neuId);
  } catch (err) {
    console.error("[WEITER] bein-ende:", err);
  }
});

/**
 * POST /telefon/pruef-ziel — das Prüfziel (eine FIAON-eigene US-Nummer, ENV TELEFON_PRUEFZIEL) nimmt ab,
 * drückt die 1 und sagt einen Satz. Nur für Rufe von unserer Hotline-Nummer; alle anderen werden abgewiesen.
 */
router.post("/telefon/pruef-ziel", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  const von = String((req.body as any)?.From || "");
  const hotline = String(process.env.TWILIO_CALLER_ID || "").trim();
  if (!hotline || von !== hotline) return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Reject/></Response>`);
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Pause length="2"/>
  <Play digits="1"/>
  <Pause length="3"/>
  <Say language="de-DE" voice="Polly.Vicki-Neural">Hier ist der Prüfplatz der FIAON-Hotline. Die Verbindung steht. Ich lege gleich auf.</Say>
  <Pause length="4"/>
  <Hangup/>
</Response>`);
});

/** POST /telefon/hotline/mailbox-ende — nach der Nachricht auflegen. */
router.post("/telefon/hotline/mailbox-ende", (_req: Request, res: Response) => {
  res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
});

/**
 * Den Rückruf-Auftrag im Office anlegen — einmal je Anruf (Schlüssel `hotline:<id>`).
 * Mit Mailbox-Nachricht steht die Abschrift im Auftrag; ohne Nachricht heißt er „verpasst".
 */
async function hotlineRueckrufAuftrag(anrufId: number): Promise<void> {
  const [c] = (await sqlPool`
    SELECT id, person_id, agent_id, nummer, recording_url, transkript, zusammenfassung, beginn, created_at
      FROM fiaon_calls WHERE id = ${anrufId} AND richtung = 'eingehend'
  `) as any[];
  if (!c || !c.agent_id) return;
  // Prüfanrufe (unsere eigene Prüfnummer) erzeugen keine Aufgabe.
  const pruef = String(process.env.TELEFON_PRUEFNUMMER || "").trim();
  if (pruef && String(c.nummer || "") === pruef) return;
  const a = await anruferName(anrufId);
  const wer = a?.name ? `${a.name} (${c.nummer})` : String(c.nummer || "unbekannte Nummer");
  const mitNachricht = !!c.recording_url;
  const zeit = new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  }).format(new Date(c.beginn || c.created_at || Date.now()));
  const { berlinToday } = await import("../lib/fiaon-time");
  const { auftragFuerKunden } = await import("./fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: c.person_id != null ? Number(c.person_id) : null, ref: null,
    titel: mitNachricht ? `Hotline: Nachricht von ${wer} — bitte zurückrufen` : `Hotline: verpasster Anruf von ${wer} — bitte zurückrufen`,
    text: [
      `Anruf auf der FIAON-Hotline am ${zeit} Uhr. Niemand war frei.`,
      mitNachricht
        ? (c.transkript ? `Nachricht: „${String(c.transkript).slice(0, 900)}“` : "Die Nachricht ist aufgenommen — die Abschrift folgt im Anruf-Verlauf der Akte.")
        : "Keine Nachricht hinterlassen.",
      `Rückrufnummer: ${c.nummer}`,
    ].join("\n"),
    faelligAm: berlinToday(), dringend: true, schluessel: `hotline:${c.id}`,
    bereich: "sonstiges", quelle: "telefon", autorName: "FIAON-Hotline",
    link: c.person_id ? `/agent/kunden?person=${Number(c.person_id)}` : "/agent",
    agentId: Number(c.agent_id),
    anlageText: "Angelegt von der Hotline, weil niemand den Anruf angenommen hat.",
  });
}

/** POST /telefon/hotline/mailbox — Twilio meldet die fertige Mailbox-Nachricht. */
router.post("/telefon/hotline/mailbox", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.json({ ok: true });
  const b = (req.body ?? {}) as any;
  const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
  const url = String(b.RecordingUrl || "");
  if (!anrufId || !url) return;
  setImmediate(() => void (async () => {
    const [c] = (await sqlPool`
      UPDATE fiaon_calls
         SET recording_url = COALESCE(recording_url, ${`${url}.mp3`}),
             recording_sid = COALESCE(recording_sid, ${String(b.RecordingSid || "")}),
             dauer_sek = COALESCE(dauer_sek, ${Number(b.RecordingDuration ?? 0) || null}),
             status = CASE WHEN status IN ('laeuft', 'verpasst') THEN 'verpasst' ELSE status END,
             ergebnis = COALESCE(ergebnis, 'nicht_angenommen'),
             ende = COALESCE(ende, NOW()), updated_at = NOW()
       WHERE id = ${anrufId} AND richtung = 'eingehend'
         AND (recording_sid IS NULL OR recording_sid = ${String(b.RecordingSid || "")})
       RETURNING id
    `) as any[];
    if (!c) return;
    // Erst abschreiben (Whisper, wie jedes Gespräch), dann der Auftrag mit dem Text.
    await anrufNachbereiten(Number(c.id)).catch((e) => console.error("[TELEFON] Mailbox-Abschrift:", e));
    await hotlineRueckrufAuftrag(Number(c.id));
  })().catch((e) => console.error("[TELEFON] hotline/mailbox:", e)));
});

/**
 * POST /telefon/hotline/ende — der Status-Rückruf an der Hotline-Nummer (Twilio, Nummer › Call status changes).
 * Legt der Anrufer auf, bevor jemand abnimmt, wird die Zeile „verpasst" — und nach 3 Minuten entsteht der
 * Rückruf-Auftrag, falls bis dahin keine Mailbox-Nachricht kam (sie hat denselben Schlüssel).
 */
router.post("/telefon/hotline/ende", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?><Response/>`);
  const b = (req.body ?? {}) as any;
  const sid = String(b.CallSid || "");
  if (!sid || String(b.CallStatus || "") !== "completed" && !["busy", "no-answer", "failed", "canceled"].includes(String(b.CallStatus || ""))) return;
  setImmediate(() => void (async () => {
    const [c] = (await sqlPool`
      UPDATE fiaon_calls
         SET status = CASE WHEN status = 'laeuft' AND (hotline_beine->>'angenommen') IS NOT NULL THEN 'beendet'
                           WHEN status = 'laeuft' THEN 'verpasst' ELSE status END,
             ergebnis = CASE WHEN status IN ('laeuft', 'verpasst') AND (hotline_beine->>'angenommen') IS NULL
                             THEN COALESCE(ergebnis, 'nicht_angenommen') ELSE ergebnis END,
             ende = COALESCE(ende, NOW()), updated_at = NOW()
       WHERE twilio_sid = ${sid} AND richtung = 'eingehend'
       RETURNING id, status
    `) as any[];
    if (!c || c.status !== "verpasst") return;
    const id = Number(c.id);
    setTimeout(() => void hotlineRueckrufAuftrag(id).catch((e) => console.error("[TELEFON] Hotline-Rückruf-Auftrag:", e)), 180_000);
  })().catch((e) => console.error("[TELEFON] hotline/ende:", e)));
});

// ═══════════════════════════════════════════════════════════════════════════
// E-585 — „ÜBER MEIN HANDY ANRUFEN" (Handy-Brücke): die Twilio-Seite
// Angestoßen wird sie über POST /telefon/ausweis mit `weg: "handy"` (dieselben
// Wände wie beim Browser-Anruf: Richtlinie, Nummer, Zugriff, Protokoll).
// ═══════════════════════════════════════════════════════════════════════════
router.post("/telefon/bruecke/twiml", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  try {
    const { twimlBrueckeFrage } = await import("../lib/fiaon-hotline");
    const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || 0;
    const a = await anruferName(anrufId);
    res.send(twimlBrueckeFrage({ wen: a?.name || "deinem Kunden", anrufId }));
  } catch (err) {
    console.error("[TELEFON] bruecke/twiml:", err);
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
  }
});

router.post("/telefon/bruecke/los", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml");
  try {
    const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || 0;
    if (String((req.body as any)?.Digits ?? "") !== "1") {
      return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
    }
    const [c] = (await sqlPool`SELECT nummer, von_nummer FROM fiaon_calls WHERE id = ${anrufId} AND status IN ('gewaehlt', 'laeuft')`) as any[];
    const pruefung = c ? await wahlPruefen(String(c.nummer || "")) : { erlaubt: false } as any;
    if (!c || !pruefung.erlaubt) {
      return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Say language="de-DE" voice="Polly.Vicki-Neural">Diese Nummer kann nicht gewählt werden.</Say><Hangup/></Response>`);
    }
    await sqlPool`UPDATE fiaon_calls SET status = 'laeuft', updated_at = NOW() WHERE id = ${anrufId} AND status = 'gewaehlt'`.catch(() => {});
    const mitKennung = (pfad: string) => `${absoluteUrl(pfad)}?anruf=${anrufId}`;
    res.send(twimlAusgehend({
      an: pruefung.nummer!, von: absenderGewaehlt(pruefung.nummer!, c.von_nummer), ansage: await ansageText(),
      aufnahmeCallback: mitKennung("/api/fiaon/telefon/aufnahme"),
      statusCallback: mitKennung("/api/fiaon/telefon/status"),
      ansageUrl: absoluteUrl("/api/fiaon/telefon/ansage"),
      amdCallback: String(process.env.TELEFON_MAILBOX_ERKENNUNG || "").toLowerCase() === "aus" ? undefined : mitKennung("/api/fiaon/telefon/amd"),
    }));
  } catch (err) {
    console.error("[TELEFON] bruecke/los:", err);
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
  }
});

/** Der Status des Rufs an das Mitarbeiter-Handy. Kam der Kunde nie dran, ist der Anruf abgebrochen. */
router.post("/telefon/bruecke/status", async (req: Request, res: Response) => {
  if (!(await nurTwilio(req, res))) return;
  res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?><Response/>`);
  const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || 0;
  const st = String((req.body as any)?.CallStatus || "");
  if (!anrufId || !["completed", "busy", "no-answer", "failed", "canceled"].includes(st)) return;
  await sqlPool`
    UPDATE fiaon_calls
       SET status = 'abgebrochen', ende = COALESCE(ende, NOW()),
           transkript_grund = COALESCE(transkript_grund, ${st === "completed"
             ? "Über das Handy: abgenommen, aber keine 1 gedrückt — der Kunde wurde nicht gewählt."
             : `Über das Handy: dein Handy hat nicht abgenommen (${st}).`}),
           updated_at = NOW()
     WHERE id = ${anrufId} AND status = 'gewaehlt'
  `.catch((e) => console.error("[TELEFON] bruecke/status:", e));
});

/** GET /telefon/:id/lage — der Stand eines Anrufs über das Handy, für die Anzeige im Office. */
router.get("/telefon/:id/lage", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const [c] = (await sqlPool`
      SELECT status, dauer_sek, transkript_grund, angenommen_von FROM fiaon_calls WHERE id = ${Number(req.params.id)} AND agent_id = ${req.agent!.id}
    `) as any[];
    if (!c) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    res.json({
      ok: true, status: String(c.status), dauer: c.dauer_sek != null ? Number(c.dauer_sek) : null, grund: c.transkript_grund ?? null,
      // Mailbox-Erkennung: Wer beim Kunden abgenommen hat (mensch/mailbox/unklar) — ab dann läuft die Uhr.
      angenommen: c.angenommen_von ?? null,
    });
  } catch (err) {
    console.error("[TELEFON] lage:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /telefon/:id/auflegen — ein Gespräch über das Handy aus dem Office heraus beenden.
 * E-611: auch ein Wählversuch, der noch gar nicht bei Twilio ist (im Browser früh aufgelegt, Mikrofon verweigert). Die Zeile wird
 * „abgebrochen“ statt für immer „gewaehlt“ zu bleiben, und kommt der Ruf doch noch bei
 * Twilio an, legt /telefon/twiml auf — niemand wird angerufen, nachdem der Mensch schon aufgelegt hat.
 */
router.post("/telefon/:id/auflegen", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const [verworfen] = (await sqlPool`
      UPDATE fiaon_calls SET status = 'abgebrochen', ende = NOW(), updated_at = NOW()
       WHERE id = ${Number(req.params.id)} AND agent_id = ${req.agent!.id} AND status = 'gewaehlt' AND twilio_sid IS NULL
       RETURNING id`) as any[];
    if (verworfen) return res.json({ ok: true });
    const [c] = (await sqlPool`
      SELECT twilio_sid FROM fiaon_calls WHERE id = ${Number(req.params.id)} AND agent_id = ${req.agent!.id}
    `) as any[];
    if (!c?.twilio_sid) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    const { twilioClient } = await import("../lib/fiaon-aras-twilio-client");
    const client = await twilioClient();
    await client.calls(String(c.twilio_sid)).update({ status: "completed" }).catch((e: any) => {
      // Ist der Ruf schon vorbei, meldet Twilio einen Fehler — das ist kein Problem.
      console.warn("[TELEFON] auflegen:", String(e?.message ?? e).slice(0, 160));
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("[TELEFON] auflegen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /telefon/leitungstest — ein eigener Ausweis für den Leitungstest (Twilio Preflight).
 * Eigene Identität `leitungstest-agent-<id>`: Die TwiML-Adresse erkennt sie und spielt nur die Hotline-Ansage —
 * es wird nichts gewählt, nichts protokolliert, und eingehend ist dieser Ausweis nicht erreichbar.
 */
router.post("/telefon/leitungstest", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    if (!telefonBereit()) return res.status(503).json({ ok: false, error: einrichtungsStand().hinweis });
    const a = await zugangsAusweis(req.agent!.id, { leitungstest: true });
    if (!a.ok) return res.status(500).json({ ok: false, error: a.grund });
    res.json({ ok: true, token: a.token });
  } catch (err) {
    console.error("[TELEFON] leitungstest:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** POST /telefon/:id/qualitaet — die Messwerte eines Gesprächs (MOS, Laufzeit, Jitter, Verlust, Aufbauzeit). */
router.post("/telefon/:id/qualitaet", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const b = (req.body ?? {}) as any;
    const zahl = (v: unknown, nk = 2) => (Number.isFinite(Number(v)) ? Number(Number(v).toFixed(nk)) : null);
    const q = {
      mosSchnitt: zahl(b.mosSchnitt), mosMin: zahl(b.mosMin), rttMs: zahl(b.rttMs, 0), jitterMs: zahl(b.jitterMs, 1),
      verlustProzent: zahl(b.verlustProzent, 2), proben: zahl(b.proben, 0), warnungen: Array.isArray(b.warnungen) ? b.warnungen.slice(0, 20).map(String) : [],
      edge: b.edge ? String(b.edge).slice(0, 40) : null, codec: b.codec ? String(b.codec).slice(0, 20) : null,
    };
    const aufbau = Number.isFinite(Number(b.aufbauMs)) ? Math.max(0, Math.min(120_000, Math.round(Number(b.aufbauMs)))) : null;
    await sqlPool`
      UPDATE fiaon_calls SET qualitaet = ${sqlPool.json(q as any)}, aufbau_ms = COALESCE(aufbau_ms, ${aufbau}), updated_at = NOW()
       WHERE id = ${Number(req.params.id)} AND (agent_id = ${req.agent!.id} OR richtung = 'eingehend')
    `;
    res.json({ ok: true });
  } catch (err) {
    // Messwerte dürfen nie ein Gespräch stören — Fehler nur ins Protokoll.
    console.error("[TELEFON] qualitaet:", String((err as Error)?.message ?? err).slice(0, 200));
    res.json({ ok: false });
  }
});

/**
 * GET /telefon/eingehend/wer-ist-zustaendig — für die Anzeige im Browser.
 *
 * Wenn das Softphone klingelt, weiß es nur die Nummer. Diese Route sagt, WER
 * anruft und WARUM er bei mir landet — damit der Mensch beim Abnehmen schon
 * weiß, worum es geht.
 */
router.get("/telefon/eingehend/wer-ist-zustaendig", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    // E-585: dieselbe Zuständigkeit wie die Hotline — Privat und FIAON Global.
    const { hotlineZustaendig } = await import("../lib/fiaon-hotline");
    const z = await hotlineZustaendig(String(req.query.von || ""));
    // Nur was für die Anzeige gebraucht wird. Keine Adresse, keine Historie.
    res.json({
      ok: true,
      kunde: z.person ? {
        id: z.person.id, name: z.person.name, paket: z.person.paket,
        tageOffen: z.person.tageOffen, offenCents: z.person.offenCents,
      } : null,
      grund: z.grund,
      grundKennung: z.grundKennung,
      /** Bin ICH der Zuständige — oder klingelt es bei mir als Vertretung? */
      fuerMich: z.agentId === req.agent!.id,
      zustaendig: z.agentVorname,
    });
  } catch (err) {
    console.error("[TELEFON] wer-ist-zustaendig:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /telefon/kunde/:personId — die Stammdaten fürs laufende Gespräch.
 *
 * ── DER BEFUND (11.08.2026) ───────────────────────────────────────────────
 * Ein Agent: „Während des Anrufs kann ich die Stammdaten und Kundendetails
 * nicht vernünftig einsehen."
 *
 * Das Telefon zeigte Name, Dauer und Nummer. Wer gefragt wird „welches Paket
 * habe ich denn gebucht", musste das Gespräch verlassen.
 *
 * Diese Route liefert genau das, was am Telefon gebraucht wird — nicht die
 * ganze Akte: Buchungen, offener Betrag, Verwendungszweck, Ort. Wenige Felder,
 * damit die Antwort in Millisekunden da ist.
 */
// ═══════════════════════════════════════════════════════════════════════════
// WAS DAS ONBOARDING BEIM ANRUFEN BRAUCHT (21.08.2026)
//
// ── DIE MELDUNG ───────────────────────────────────────────────────────────
// „Onboarding ruft an und sieht weder Kundendaten noch die sieben Schritte."
//
// ── ZWEI URSACHEN, BEIDE HIER ─────────────────────────────────────────────
//  1. Die Antwort trug fünf Felder: Paket, offener Betrag, Verwendungszweck,
//     E-Mail, Ort. Für einen Verkäufer reicht das. Ein Startgespräch beginnt
//     aber mit „Sie haben bezahlt, jetzt richten wir Sie ein" — dafür braucht
//     es den Zahlungsstand, den Stand der Bonitätsauskunft und die offenen
//     Punkte. Nichts davon war dabei.
//  2. Der Termin fehlte. Das Cockpit mit den sieben Schritten
//     (`OnboardingCockpit`) braucht eine Termin-Kennung — und die gab es nur
//     auf der Seite /agent/startgespraeche. Wer aus dem Telefon heraus
//     arbeitete, kam nicht hin. Jetzt liegt der Termin in der Antwort, und das
//     Panel kann das Cockpit selbst öffnen.
//
// Die Bausteine kommen aus `fiaon-kundenlage.ts` — dieselben, die der
// Onboarding-Bereich und der Vertrieb benutzen. Eine eigene Fassung hier wäre
// die dritte Wahrheit über denselben Zahlungsstand.
// ═══════════════════════════════════════════════════════════════════════════
router.get("/telefon/kunde/:personId", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      // ── DER GRUND STATT „KEIN ZUGRIFF" ────────────────────────────────
      // Der Client hat diese Antwort bisher verschluckt und „Wird geladen …"
      // stehen lassen — für den Menschen am Telefon nicht von einem Ausfall
      // zu unterscheiden. Jetzt steht da, WARUM, und was er tun kann.
      return res.status(403).json({
        ok: false,
        error: rolle === "onboarding"
          ? "Zu diesem Kunden hast du kein Startgespräch — deshalb siehst du seine Daten nicht. "
            + "Wenn der Termin bei dir liegen soll, lass ihn dir von der Leitung übergeben."
          : "Dieser Kunde wird von jemand anderem betreut.",
        rolle,
      });
    }
    const { buchungenVon, offenCents } = await import("../lib/fiaon-buchungen");
    const [p] = (await sqlPool`
      SELECT COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
                      p.company_name, 'Ohne Namen') AS name,
             COALESCE(NULLIF(p.primary_email, ''), (
               SELECT NULLIF(COALESCE(a.email, a.contact_email, a.billing_email), '')
               FROM fiaon_applications a WHERE a.person_id = p.id AND a.merged_into IS NULL
               ORDER BY a.created_at DESC LIMIT 1)) AS email,
             NULLIF(TRIM(CONCAT_WS(' ', p.zip, p.city)), '') AS ort,
             (SELECT MIN(a.created_at)::date FROM fiaon_applications a
               WHERE a.person_id = p.id AND a.merged_into IS NULL) AS kunde_seit
      FROM fiaon_persons p WHERE p.id = ${personId}
    `) as any[];
    const buchungen = await buchungenVon(personId);

    // ── DER OFFENE TERMIN DIESES MITARBEITERS ─────────────────────────────
    // Er entscheidet, ob das Panel den Knopf „Gespräch führen" zeigt. Nur
    // eigene Termine: Ein Cockpit zu einem fremden Startgespräch wäre eine
    // Zuständigkeitsübernahme durch die Hintertür.
    const [termin] = (await sqlPool`
      SELECT id, beginn, dauer_min, status, quelle, vertretung
      FROM fiaon_termine
      WHERE person_id = ${personId} AND agent_id = ${req.agent!.id}
        AND quelle = 'onboarding_call' AND abgesagt_am IS NULL
        AND status IN ('gebucht', 'verpasst')
      ORDER BY ABS(EXTRACT(EPOCH FROM (beginn - NOW()))) LIMIT 1
    `) as any[];

    // ── WER IST ZUSTÄNDIG? EINE ABLEITUNG (21.08.2026) ────────────────────
    // Das Panel hat diese Frage bisher gar nicht gestellt. Wer angerufen hat,
    // wusste nicht, ob er der Zuständige ist oder einspringt — und ein Anruf
    // aus der falschen Rolle beginnt mit dem falschen Satz.
    //
    // Dieselbe Funktion, die Terminvergabe, Übergabe und die Admin-Liste
    // lesen (server/lib/fiaon-zustaendigkeit.ts).
    const { zustaendigeRolle, ROLLEN_FUER } = await import("../lib/fiaon-zustaendigkeit");
    const zust = await zustaendigeRolle(personId);

    // Zahlungsstand, Unterlagen und Bonität — nur wenn jemand sie braucht.
    // Für den Vertrieb wäre es eine Abfrage ohne Leser.
    let lage: any = null;
    if (rolle === "onboarding" || termin) {
      const { zahlungsLage, dokumentLage } = await import("../lib/fiaon-kundenlage");
      const [zahlung, dokumente] = await Promise.all([
        zahlungsLage(personId).catch(() => null),
        dokumentLage(personId).catch(() => null),
      ]);
      lage = { zahlung, dokumente };
    }

    res.json({
      ok: true,
      kunde: {
        name: p?.name ?? null,
        email: p?.email ?? null,
        ort: p?.ort ?? null,
        kundeSeit: p?.kunde_seit
          ? new Date(p.kunde_seit).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })
          : null,
        buchungen: buchungen.filter((b) => !b.erledigt),
        offenCents: offenCents(buchungen),
        // Der Verwendungszweck der ältesten offenen Buchung — den braucht man,
        // wenn der Kunde sagt „ich überweise gleich".
        verwendungszweck: buchungen.find((b) => b.offen)?.verwendungszweck ?? null,
        // ── FÜR DAS STARTGESPRÄCH ─────────────────────────────────────────
        paket: buchungen.find((b) => b.art === "paket")?.bezeichnung ?? null,
        zahlungsstand: buchungen.some((b) => b.offen)
          ? `Offen: ${(offenCents(buchungen) / 100).toFixed(2).replace(".", ",")} €`
          : buchungen.length > 0 ? "Bezahlt" : "Keine Bestellung",
        schufaStand: buchungen.find((b) => b.art === "bonitaet")
          ? (buchungen.find((b) => b.art === "bonitaet")!.bezahlt
              ? "Bonitätsauskunft bezahlt"
              : "Bonitätsauskunft bestellt, noch offen")
          : "Keine Bonitätsauskunft bestellt",
        offenePunkte: (lage?.dokumente?.fehlt ?? []) as string[],
        // ── DIE ZUSTÄNDIGKEIT, IM KLARTEXT ────────────────────────────────
        // `ichBinZustaendig` sagt dem Menschen am Telefon, ob er einspringt.
        // Es SPERRT nichts: Wer schon in der Leitung ist, soll das Gespräch
        // führen und nicht auf eine Rollenmeldung starren.
        zustaendig: zust
          ? {
              rolle: zust.rolle,
              grund: zust.grund,
              ichBinZustaendig: ROLLEN_FUER[zust.rolle].includes(String(rolle)),
              betreuerName: zust.agentName,
              betreuerRolle: zust.agentRolle,
              vertretung: zust.vertretung,
            }
          : null,
        termin: termin
          ? {
              id: Number(termin.id),
              beginn: new Date(termin.beginn).toISOString(),
              dauerMin: Number(termin.dauer_min ?? 15),
              status: String(termin.status),
              vertretung: termin.vertretung === true,
            }
          : null,
      },
    });
  } catch (err) {
    console.error("[TELEFON] kunde:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /telefon/ansage — was der ANGERUFENE hört, bevor verbunden wird.
 *
 * ── WARUM DAS EINE EIGENE ADRESSE BRAUCHT ─────────────────────────────────
 * Ein Agent: „Die angekündigte Durchsage scheint nur ich zu hören, nicht der
 * Kunde."
 *
 * Die Ansage stand als <Say> VOR dem <Dial> — bei einem Anruf aus dem Browser
 * ist der Agent der Anrufer, also hörte nur er sie. Der Kunde wurde ohne
 * Hinweis aufgezeichnet; §201 StGB verlangt aber, dass der Hinweis den
 * erreicht, der aufgezeichnet wird.
 *
 * Twilio ruft diese Adresse auf, sobald der Kunde abnimmt. Was hier steht,
 * hört er — dann werden beide Seiten verbunden.
 */
router.all("/telefon/ansage", async (_req: Request, res: Response) => {
  try {
    const text = await ansageText();
    res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<Response><Say language="de-DE" voice="Polly.Vicki">${
      String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    }</Say></Response>`);
  } catch (err) {
    console.error("[TELEFON] ansage:", err);
    // Lieber eine kurze Standardansage als gar keine: Ohne Hinweis darf nicht
    // aufgezeichnet werden.
    res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<Response><Say language="de-DE" voice="Polly.Vicki">Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet.</Say></Response>`);
  }
});

/**
 * POST /telefon/twiml — Twilio fragt, was zu tun ist.
 *
 * Kommt von außen. Deshalb wird die Nummer HIER noch einmal geprüft: Wer den
 * Ausweis abgreift, könnte sonst eine beliebige Nummer wählen.
 */
router.post("/telefon/twiml", async (req: Request, res: Response) => {
  try {
    const b = req.body as any;
    // Reihenfolge mit Absicht: `An` und `Ziel` sind unsere eigenen, nicht
    // reservierten Namen. `To` steht ganz hinten — Twilio setzt es bei
    // Browser-Anrufen selbst auf die Client-Identität und überschreibt dabei
    // einen gleichnamigen eigenen Parameter. Wer sich darauf verlässt,
    // bekommt eine leere Nummer.
    const an = String(b?.An || b?.Ziel || b?.PhoneNumber || b?.To || "");

    // ── E-585: DER LEITUNGSTEST ───────────────────────────────────────────
    // Der Ausweis aus /telefon/leitungstest trägt die Identität
    // „leitungstest-agent-<id>". Für ihn wird nichts gewählt und nichts
    // protokolliert: Er hört die Hotline-Ansage, und das SDK misst dabei
    // Sprachnote, Laufzeit und Schwankung der Leitung.
    if (/^client:leitungstest-agent-\d+$/.test(String(b?.From || ""))) {
      const { tonUrl, esc } = await import("../lib/fiaon-hotline");
      return res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?><Response><Play>${esc(tonUrl("begruessung", "de"))}</Play></Response>`);
    }

    // ══════════════════════════════════════════════════════════════════════
    // DIE ANRUF-ZEILE REIST MIT (22.08.2026)
    //
    // ── DER BEFUND ────────────────────────────────────────────────────────
    // Twilio meldete Status und Aufnahme nur mit seiner CallSid. Der Server
    // kannte die SID aber noch nicht und nahm ersatzweise „die jüngste
    // gewählte Zeile ohne SID" — von IRGENDEINEM Agenten. Wählten zwei
    // Kollegen binnen Sekunden, bekam der eine die SID (und damit Aufnahme,
    // Transkript und KI-Zusammenfassung) des anderen. Gemessen gegen Twilios
    // eigene Aufzeichnung: 194 von 1.613 Anrufen (12 %), 132 Aufnahmen am
    // falschen Kunden, 56 Akten mit fremder Gesprächszusammenfassung.
    //
    // ── DIE LÖSUNG ────────────────────────────────────────────────────────
    // Der Browser gibt die Kennung der Zeile (`Anruf`) mit. Twilio schickt
    // diese Parameter an die TwiML-Anfrage — zusammen mit der CallSid. Hier,
    // und nur hier, werden beide zum ersten Mal gemeinsam gesehen: Die SID
    // wird an GENAU diese Zeile gebunden, und die Kennung wandert als
    // `?anruf=` in beide Callback-URLs, damit auch Status und Aufnahme die
    // Zeile kennen, ohne raten zu müssen.
    //
    // `From` ist bei Browser-Anrufen `client:agent-<id>` — die Bindung gilt
    // nur, wenn die Zeile demselben Agenten gehört. Eine gefälschte Kennung
    // kann so keinen fremden Anruf kapern.
    // ══════════════════════════════════════════════════════════════════════
    const anrufId = Number(String(b?.Anruf || "").replace(/\D/g, "")) || null;
    const callSid = String(b?.CallSid || "");
    const vonClient = String(b?.From || "");
    if (anrufId && callSid) {
      await sqlPool`
        UPDATE fiaon_calls
        SET twilio_sid = COALESCE(twilio_sid, ${callSid}), updated_at = NOW()
        WHERE id = ${anrufId} AND status = 'gewaehlt'
          AND (${vonClient} = '' OR ${vonClient} = 'client:agent-' || agent_id::text)
      `.catch((e) => console.error("[TELEFON] twiml: SID-Bindung fehlgeschlagen", e));
    }
    const mitKennung = (pfad: string) => absoluteUrl(pfad) + (anrufId ? `?anruf=${anrufId}` : "");

    // ── WAS WIRKLICH ANKAM, WIRD AUFGESCHRIEBEN ─────────────────────────
    // Diese Route ist die einzige Stelle, an der man sieht, was Twilio
    // übergibt. Ohne diesen Vermerk bleibt „die To-Spalte ist leer" eine
    // Beobachtung ohne Ursache. Die Diagnose zeigt den letzten Aufruf.
    const { letztenTwimlAufrufMerken } = await import("../lib/fiaon-telefon-diagnose");
    await letztenTwimlAufrufMerken({
      an, roh: Object.fromEntries(
        Object.entries(b ?? {}).filter(([k]) => !/token|secret|signature/i.test(k)),
      ),
    }).catch(() => {});

    const pruefung = await wahlPruefen(an);
    res.type("text/xml");
    if (!pruefung.erlaubt) {
      console.error(`[TELEFON] TwiML ohne wählbare Nummer. Angekommen: ${JSON.stringify(Object.keys(b ?? {}))}`);
      return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response><Say language="de-DE">${an
        ? "Diese Nummer darf nicht gewählt werden."
        : "Es wurde keine Rufnummer übergeben. Bitte im Verwaltungsbereich die Telefon-Diagnose öffnen."
      }</Say><Hangup/></Response>`);
    }
    // E-585 Nachtrag 9: die Absendernummer, die /telefon/ausweis für DIESE Zeile festgehalten hat (im Telefon
    // gewählt, nur eigene Hotlines) — geprüft wird sie in absenderGewaehlt noch einmal gegen die Erlaubt-Liste.
    const [zeileVon] = anrufId
      ? ((await sqlPool`SELECT von_nummer, status, twilio_sid FROM fiaon_calls WHERE id = ${anrufId}
                          AND (${vonClient} = '' OR ${vonClient} = 'client:agent-' || agent_id::text)`.catch(() => [])) as any[])
      : [];
    // E-611: im Browser schon wieder aufgelegt, bevor Twilio fragte → nicht mehr wählen (siehe /telefon/:id/auflegen).
    if (zeileVon?.status === "abgebrochen" && !zeileVon.twilio_sid) {
      return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>`);
    }
    res.send(twimlAusgehend({
      an: pruefung.nummer!,
      // E-516: die Absendernummer nach Land des Kunden (+41 → TWILIO_CALLER_ID_CH, +43 → _AT, sonst TWILIO_CALLER_ID).
      von: absenderGewaehlt(pruefung.nummer!, zeileVon?.von_nummer),
      ansage: await ansageText(),
      aufnahmeCallback: mitKennung("/api/fiaon/telefon/aufnahme"),
      statusCallback: mitKennung("/api/fiaon/telefon/status"),
      // Die Ansage wird dem ANGERUFENEN vorgelesen, sobald er abnimmt.
      ansageUrl: absoluteUrl("/api/fiaon/telefon/ansage"),
      // Mensch oder Mailbox — Twilio meldet es hierher (27.08.2026).
      //
      // NOTSCHALTER: Diese Erkennung ist das einzige Stück am Wählweg, das ich
      // nicht mit einem echten Anruf prüfen konnte — dafür müsste ein Telefon
      // klingeln. Das erzeugte TwiML ist geprüft (elf Proben), aber wenn
      // morgen früh etwas klemmt, genügt TELEFON_MAILBOX_ERKENNUNG=aus in der
      // Umgebung und ein Neustart: Dann fällt das Attribut weg und der Weg ist
      // exakt der von gestern. Kein Deploy nötig, keine Codeänderung.
      amdCallback: String(process.env.TELEFON_MAILBOX_ERKENNUNG || "").toLowerCase() === "aus"
        ? undefined
        : mitKennung("/api/fiaon/telefon/amd"),
    }));
  } catch (err) {
    console.error("[TELEFON] twiml:", err);
    res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<Response><Say language="de-DE">Es ist ein Fehler aufgetreten.</Say><Hangup/></Response>`);
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// POST /telefon/amd — Mensch oder Mailbox? (27.08.2026)
//
// Twilio meldet hierher, WER abgenommen hat. `AnsweredBy` kennt:
//   human           — ein Mensch
//   machine_start   — eine Ansage beginnt (Mailbox, Firmenansage)
//   fax             — ein Faxgerät
//   unknown         — nicht sicher zu erkennen
//
// Warum das zählt: Ein Anruf, der auf einer Mailbox landet, steht sonst als
// „beendet" mit vierzig Sekunden Dauer in der Auswertung — wie ein geführtes
// Gespräch. Wer danach den Vorrat verteilt oder die Leistung eines Teams
// beurteilt, rechnet mit Zahlen, die es nicht gibt.
//
// Kommt von aussen: Es wird nichts geglaubt, was nicht zu einer bekannten
// Zeile passt.
// ═══════════════════════════════════════════════════════════════════════════
router.post("/telefon/amd", async (req: Request, res: Response) => {
  // Twilio erwartet umgehend 200 — was danach schiefgeht, ist unser Problem,
  // nicht seines.
  res.status(200).send("");
  try {
    const b = req.body as any;
    const sid = String(b?.CallSid || "");
    const wer = String(b?.AnsweredBy || "").toLowerCase();
    const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
    if (!wer) return;

    const deutsch =
      wer === "human" ? "mensch"
      : wer.startsWith("machine") ? "mailbox"
      : wer === "fax" ? "fax"
      : "unklar";

    const [ziel] = (await sqlPool`
      SELECT id FROM (
        SELECT id, 1 AS weg FROM fiaon_calls WHERE id = ${anrufId}
        UNION ALL
        SELECT id, 2 FROM fiaon_calls WHERE twilio_sid = ${sid}
        ORDER BY weg LIMIT 1
      ) t`) as any[];
    if (!ziel) {
      console.warn(`[TELEFON-AMD] Keine Zeile für SID ${sid} (Kennung ${anrufId ?? "—"})`);
      return;
    }

    await sqlPool`
      UPDATE fiaon_calls
         SET angenommen_von = ${deutsch}, updated_at = NOW()
       WHERE id = ${ziel.id}`;
    console.log(`[TELEFON-AMD] Anruf ${ziel.id}: ${deutsch} (${wer})`);
  } catch (err) {
    console.error("[TELEFON-AMD]", err);
  }
});

/** POST /telefon/status — Twilio meldet Ende und Dauer. */
router.post("/telefon/status", async (req: Request, res: Response) => {
  try {
    const b = req.body as any;
    const sid = String(b?.CallSid || "");
    const dauer = Number(b?.DialCallDuration ?? b?.CallDuration ?? 0);
    const status = String(b?.DialCallStatus || b?.CallStatus || "");
    // ── WELCHE ZEILE? IN DIESER REIHENFOLGE, NIE „IRGENDWER" ───────────────
    //   1. die Kennung aus der Callback-URL (seit 22.08.2026 immer dabei)
    //   2. die SID, falls sie schon gebunden ist
    //   3. Übergang für Browser mit altem Skript: die jüngste gewählte Zeile
    //      DESSELBEN Agenten (`From` = client:agent-<id>) — nicht mehr die
    //      jüngste von allen. Das war der Fehler, der 132 Aufnahmen an den
    //      falschen Kunden hängte.
    const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
    const agentAusClient = Number(/^client:agent-(\d+)$/.exec(String(b?.From || ""))?.[1] || 0) || null;
    if (sid) {
      // Erst die Zeile bestimmen, DANN schreiben — damit der Weg dorthin
      // aufgeschrieben werden kann. Weg 3 (jüngste Zeile desselben Agenten,
      // ohne Kennung) ist eine Vermutung: Er funktioniert, aber er wird als
      // solcher markiert, damit der Tagesabgleich ihn gegenprüft.
      const [ziel] = (await sqlPool`
        SELECT id, weg FROM (
          SELECT id, 1 AS weg FROM fiaon_calls WHERE id = ${anrufId} AND (twilio_sid IS NULL OR twilio_sid = ${sid})
          UNION ALL
          SELECT id, 2 FROM fiaon_calls WHERE twilio_sid = ${sid}
          UNION ALL
          SELECT id, 3 FROM fiaon_calls WHERE twilio_sid IS NULL AND status = 'gewaehlt'
            AND ${agentAusClient}::int IS NOT NULL AND agent_id = ${agentAusClient}
          ORDER BY weg, id DESC
        ) t ORDER BY weg LIMIT 1
      `) as any[];
      if (ziel) {
        // ── EHRLICHE STATUS (27.08.2026) ────────────────────────────────
        // Bis heute wurden Twilios `no-answer` und `busy` beide zu
        // „abgelehnt". Der Mitarbeiter las das als „der Kunde hat mich
        // weggedrückt" — bei 138 Anrufen in sieben Tagen. Tatsächlich sind
        // es drei verschiedene Dinge, und jedes verlangt etwas anderes:
        //   niemand_erreicht → es klingelte, später erneut versuchen
        //   besetzt          → in Minuten noch einmal
        //   abgebrochen      → der Anruf wurde vor dem Abnehmen beendet
        await sqlPool`
          UPDATE fiaon_calls
          SET twilio_sid = COALESCE(twilio_sid, ${sid}),
              ende = NOW(), dauer_sek = ${dauer || null},
              status = ${
                status === "completed" ? "beendet"
                : status === "no-answer" ? "niemand_erreicht"
                : status === "busy" ? "besetzt"
                : status === "canceled" ? "abgebrochen"
                : "fehlgeschlagen"},
              zuordnung_unklar_grund = CASE WHEN ${Number(ziel.weg) === 3} AND zuordnung_unklar_grund IS NULL
                THEN 'status-ohne-kennung (Fallback jüngste Zeile des Agenten)' ELSE zuordnung_unklar_grund END,
              updated_at = NOW()
          WHERE id = ${ziel.id}
        `;
        if (Number(ziel.weg) === 3) console.warn(`[TELEFON] Status ohne Kennung: SID ${sid} per Fallback an Anruf ${ziel.id} (Agent ${agentAusClient}) gebunden — bitte Abgleich beachten.`);
        // E-580 Punkt 3 (17.12.2026, Meeting 16.12.): Niemand abgenommen oder besetzt → bei einem Business-Lead mit Ja zu WhatsApp
        // einmal die freigegebene „nicht erreicht“-WhatsApp (Schalter, 8–20 Uhr, 1× in 24 h, nie bei Kontakt-Sperre — dieselbe Regel
        // wie der Ergebnis-Knopf). Läuft NACH der Antwort an Twilio weiter, wirft nie; Privat-Kunden haben keine Business-Nummer.
        if (status === "no-answer" || status === "busy") {
          const anrufId = Number(ziel.id);
          setImmediate(() => void (async () => {
            const [c] = (await sqlPool`SELECT person_id FROM fiaon_calls WHERE id = ${anrufId}`) as any[];
            if (!c?.person_id) return;
            // E-611: Bei einem Anruf von Justins Anrufseite schreibt niemand von allein — er entscheidet nach dem Versuch selbst.
            if (await istDialerAnruf(anrufId)) return;
            const [f] = (await sqlPool`SELECT id, telefon FROM fiaon_firmen_leads WHERE person_id = ${c.person_id} ORDER BY updated_at DESC LIMIT 1`.catch(() => [])) as any[];
            const { waNachAnrufNichtErreicht } = await import("../lib/fiaon-mara-business");
            await waNachAnrufNichtErreicht({ personId: Number(c.person_id), firmaId: f?.id ? Number(f.id) : null, telefon: f?.telefon ?? null, anlass: "telefon", wer: "FIAON-Telefon" });
          })().catch((e) => console.error("[TELEFON] „nicht erreicht“-WhatsApp:", String((e as Error)?.message ?? e).slice(0, 160))));
        }
      } else {
        console.error(`[TELEFON] Status-Callback ohne passende Zeile: SID ${sid}, anruf=${anrufId}, From=${String(b?.From || "")} — NICHT zugeordnet (kein Raten).`);
      }
    }
    res.type("text/xml").send('<?xml version="1.0" encoding="UTF-8"?><Response/>');
  } catch (err) {
    console.error("[TELEFON] status:", err);
    res.type("text/xml").send('<?xml version="1.0" encoding="UTF-8"?><Response/>');
  }
});

/** POST /telefon/aufnahme — Twilio meldet die fertige Aufnahme. */
router.post("/telefon/aufnahme", async (req: Request, res: Response) => {
  try {
    const b = req.body as any;
    const sid = String(b?.CallSid || "");
    const url = String(b?.RecordingUrl || "");
    // Dieselbe Reihenfolge wie im Status-Callback: Kennung vor SID. Eine
    // Aufnahme an der falschen Zeile ist ein Datenschutzfall — die
    // Zusammenfassung eines fremden Gesprächs in der Akte eines Kunden.
    const anrufId = Number(String(req.query?.anruf || "").replace(/\D/g, "")) || null;
    // E-611: Diese Adresse holt der Server später mit den Twilio-Zugangsdaten ab — und dieser Rückruf ist öffentlich. Deshalb kommt
    // nur eine Aufnahme hinein, die wirklich bei Twilio liegt; alles andere wird abgewiesen und nirgends gespeichert.
    if (url && !istTwilioAufnahme(url)) {
      console.error(`[TELEFON] Aufnahme-Rückruf mit fremder Adresse abgewiesen (CallSid ${sid.slice(0, 40)}, anruf=${anrufId ?? "—"}).`);
      return res.status(400).json({ ok: false });
    }
    if (sid && url) {
      // `recording_url` wird NIE überschrieben: Hängt an der Zeile schon eine
      // andere Aufnahme (anderer RecordingSid), ist das ein Konfliktfall —
      // dann lieber laut scheitern als leise die Akte eines Kunden mit einem
      // fremden Gespräch füllen (das war der Kern von E-012).
      const [c] = (await sqlPool`
        UPDATE fiaon_calls
        SET recording_url = COALESCE(recording_url, ${`${url}.mp3`}),
            recording_sid = COALESCE(recording_sid, ${String(b?.RecordingSid || "")}),
            twilio_sid = COALESCE(twilio_sid, ${sid}),
            dauer_sek = COALESCE(dauer_sek, ${Number(b?.RecordingDuration ?? 0) || null}),
            updated_at = NOW()
        WHERE id = COALESCE(
          -- E-585 Nachtrag 9: nach dem Weiterleiten läuft die Aufnahme am Kunden-Bein für die Zeile des Kollegen.
          (SELECT id FROM fiaon_calls WHERE id = ${anrufId} AND (twilio_sid IS NULL OR twilio_sid = ${sid} OR weiterleitung->>'kunde_sid' = ${sid})),
          (SELECT id FROM fiaon_calls WHERE twilio_sid = ${sid} ORDER BY id LIMIT 1)
        )
          AND (recording_sid IS NULL OR recording_sid = ${String(b?.RecordingSid || "")})
        RETURNING id
      `) as any[];
      if (!c) {
        // Eine Aufnahme ohne Zeile ist ein Datenschutz-Vorfall in Wartestellung:
        // Sie darf NIRGENDS hingeraten werden. Laut melden + in Justins Liste.
        console.error(`[TELEFON] AUFNAHME OHNE ZEILE: CallSid ${sid}, RecordingSid ${String(b?.RecordingSid || "")}, anruf=${anrufId} — nicht zugeordnet.`);
        // E-397 (19.10.2026): EINE Zeile in der Alarm-Tafel (Ampel im Lagezimmer) statt eines neuen Auftrags je
        // Aufnahme — jede Aufnahme hängt sich mit ihrer Kennung an; ohne neue Meldung geht der Alarm nach 72 h aus.
        const { alarmMelden } = await import("../lib/fiaon-system-alarme");
        await alarmMelden("telefon:aufnahme-ohne-zuordnung", {
          quelle: "telefon-abgleich", stufe: "rot", titel: "Telefon: Aufnahme ohne Zuordnung", link: "/chef/s/team",
          text: `Twilio meldete eine Aufnahme, die zu keiner Anruf-Zeile passt. CallSid ${sid}, RecordingSid ${String(b?.RecordingSid || "")}, anruf-Kennung ${anrufId ?? "fehlt"}. In Twilio prüfen und von Hand zuordnen — nichts raten.`,
          anhaengen: true, endetNachStunden: 72,
        });
      }
      // Nachbereitung im Hintergrund: Der Rückruf von Twilio darf nicht
      // minutenlang offen bleiben, sonst wiederholt Twilio ihn.
      if (c) {
        void anrufNachbereiten(Number(c.id)).catch((e) =>
          console.error("[TELEFON] Nachbereitung:", e));
      }
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("[TELEFON] aufnahme:", err);
    res.json({ ok: true });
  }
});

/**
 * POST /telefon/:id/ergebnis — das Gespräch dokumentieren.
 *
 * Läuft durch `ergebnisAnwenden` — denselben Weg wie der Handeintrag in der
 * Kundenliste. Kein zweiter Weg, der eines Tages anders rechnet.
 */
// ═══════════════════════════════════════════════════════════════════════════
// VERBINDUNGSZUSTÄNDE EINES LAUFENDEN ANRUFS
//
// ── WARUM DIESE ROUTE EXISTIERT ────────────────────────────────────────────
// Meldung: „Der Kunde nimmt ab, aber es spricht niemand." Bei Einweg-Audio ist
// meist der Medienpfad in eine Richtung nicht aufgebaut — sichtbar NUR im
// ICE-Zustand der Verbindung, und der lebt im Browser und ist nach dem Auflegen
// weg. Wer hinterher fragt, hat keine Daten.
//
// Die Zustände landen als Notiz am Anruf. Absichtlich KEINE eigene Tabelle: Es
// sind wenige Zeilen je Gespräch, sie gehören zum Anruf, und eine Tabelle für
// Diagnose-Schnipsel wäre eine Tabelle, die niemand pflegt.
//
// ── WAS HIER NICHT PASSIERT ────────────────────────────────────────────────
// Keine Deutung. Der Server schreibt auf, was der Browser gesehen hat. Ob es
// die Region, der Codec oder eine Firewall war, entscheidet ein Mensch mit
// Twilios Sicht daneben — die Vermutungen stehen im Report, nicht im Code.
// ═══════════════════════════════════════════════════════════════════════════
router.post("/telefon/:id/verbindung", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const art = String(req.body?.art || "").slice(0, 24);
    const wert = String(req.body?.wert || "").slice(0, 64);
    if (!id || !art || !wert) return res.status(400).json({ ok: false, error: "Unvollständig." });

    // Nur am EIGENEN Anruf. Ohne diese Bedingung könnte jeder Agent Notizen an
    // fremde Gespräche hängen.
    const pegel = req.body?.pegel;
    const zeile = `[${new Date().toISOString().slice(11, 19)}] ${art}=${wert}`
      + (typeof pegel === "number" ? ` pegel=${Math.round(pegel)}` : "");
    const rows = await sqlPool`
      UPDATE fiaon_calls
      SET transkript_grund = LEFT(COALESCE(transkript_grund || ' | ', '') || ${zeile}, 2000),
          updated_at = NOW()
      WHERE id = ${id} AND agent_id = ${req.agent!.id}
      RETURNING id
    `;
    if ((rows as any[]).length === 0) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    // Auch ins Log: Bei einem gehäuften Muster sucht man nicht 200 Anrufe
    // einzeln durch.
    if (art === "ice" && wert === "failed") {
      console.warn(`[TELEFON] ICE failed an Anruf ${id} (Agent ${req.agent!.id}) — Einweg-Audio-Verdacht.`);
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("[TELEFON] verbindung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/telefon/:id/ergebnis", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const ergebnis = String(req.body?.ergebnis || "");

    const [c] = (await sqlPool`
      SELECT id, person_id, ref, agent_id FROM fiaon_calls WHERE id = ${id}
    `) as any[];
    if (!c) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    if (Number(c.agent_id) !== req.agent!.id) {
      return res.status(403).json({ ok: false, error: "Das ist nicht dein Anruf." });
    }

    // ══════════════════════════════════════════════════════════════════════
    // EIN INKASSO-ANRUF BEKOMMT EIN RATEN-ERGEBNIS (22.08.2026, V-7)
    //
    // Kommt der Anruf aus dem Forderungsmanagement, trägt er die Rate mit
    // (`rateId`). Dann gilt hier NICHT die Vertriebskette (Übergabe bei
    // „blockiert", Nachschub, Tier) — sondern dieselbe Funktion wie der
    // Ergebnis-Knopf an der Rate. Ein Anruf, ein Ergebnis, eine Prämie.
    // ══════════════════════════════════════════════════════════════════════
    const rateId = Number(req.body?.rateId || 0);
    if (rateId > 0) {
      const { rolleVon } = await import("../lib/fiaon-kundenzugriff");
      const rolle = await rolleVon(req.agent!.id);
      if (!["inkasso", "vertriebsleiter", "admin"].includes(rolle)) {
        return res.status(403).json({ ok: false, error: "Raten-Ergebnisse hält nur das Forderungsmanagement fest." });
      }
      const { istRatenErgebnis, ratenErgebnisAnwenden } = await import("../lib/fiaon-inkasso");
      if (!istRatenErgebnis(ergebnis)) return res.status(400).json({ ok: false, error: "Unbekanntes Raten-Ergebnis." });
      const erg = await ratenErgebnisAnwenden({
        rateId, ergebnis, agentId: req.agent!.id, agentName: req.agent!.name,
        zusageDatum: req.body?.zusageDatum || null,
        notiz: req.body?.notiz ? String(req.body.notiz).trim() : null,
      });
      if (!erg.ok) return res.status(400).json({ ok: false, error: erg.fehler, brauchtNotiz: ergebnis === "eskalation" });
      await sqlPool`
        UPDATE fiaon_calls
        SET ergebnis = ${`rate_${ergebnis}`}, ergebnis_am = NOW(), updated_at = NOW(),
            status = CASE WHEN status = 'laeuft' THEN 'beendet' ELSE status END,
            ende = COALESCE(ende, NOW())
        WHERE id = ${id}
      `;
      return res.json({ ok: true, meldung: erg.meldung ?? "Ergebnis an der Rate festgehalten.", wiedervorlage: erg.wiedervorlage ?? null });
    }

    if (!istErgebnis(ergebnis)) return res.status(400).json({ ok: false, error: "Unbekanntes Ergebnis." });

    let ref = c.ref as string | null;
    if (!ref && c.person_id) {
      const [a] = (await sqlPool`
        SELECT ref FROM fiaon_applications
        WHERE person_id = ${c.person_id} AND merged_into IS NULL AND archived_at IS NULL
        ORDER BY created_at DESC LIMIT 1
      `) as any[];
      ref = a?.ref ?? null;
    }

    // ══════════════════════════════════════════════════════════════════════
    // DERSELBE WEG WIE DIE LISTE — NICHT NUR DERSELBE ZUSTAND
    //
    // ── DER BEFUND (16.08.2026) ───────────────────────────────────────────
    // Team: „‚Nicht erreicht' aus dem Panel wirkt nicht auf die Kundenliste;
    // über die Liste direkt schon."
    //
    // Hier stand `ergebnisAnwenden` — das ist der ZUSTAND (Zähler,
    // Wiedervorlage), aber nicht der VERLAUF. Den schrieben die Listenrouten
    // selbst. Also: Der Zähler stieg, die Akte blieb leer, die Karte sah
    // unverändert aus, und der Agent hielt das Panel für kaputt.
    //
    // GEMESSEN: 554 von 842 Anrufen mit Ergebnis hatten keinen
    // Verlaufseintrag. Drei vereinbarte Rückrufe hatten keinen
    // Kalendereintrag — sie wären nie fällig geworden.
    //
    // `ergebnisNachbereiten` ist ab jetzt die EINE Kette: Verlauf, Zustand,
    // Nummern-Mail, Übergabe, Nachschub. Panel und Liste rufen dieselbe.
    // ══════════════════════════════════════════════════════════════════════
    const notiz = req.body?.notiz ? String(req.body.notiz).trim() : null;

    // ── „ERREICHT — SONSTIGES" BRAUCHT EINE NOTIZ ────────────────────────
    // Ohne sie ist das Ergebnis ein erledigter Haken und keine Auskunft:
    // „Erreicht, Sonstiges" sagt dem nächsten Menschen am Telefon NICHTS.
    // GEMESSEN: siebenmal im Panel gedrückt — dort gab es gar kein Notizfeld.
    if (ergebnis === "erreicht_sonstiges" && (notiz ?? "").length < 10) {
      return res.status(400).json({
        ok: false,
        error: "Bei „Erreicht — Sonstiges“ ist eine Notiz Pflicht: Was wurde besprochen "
          + "oder vereinbart? (mindestens 10 Zeichen)",
        brauchtNotiz: true,
      });
    }

    const terminZeitpunkt = req.body?.terminDatum
      ? (/T\d{2}:\d{2}/.test(String(req.body.terminDatum))
          ? String(req.body.terminDatum)
          : `${String(req.body.terminDatum)}T10:00:00`)
      : null;

    const nach = c.person_id && ref
      ? await ergebnisNachbereiten({
          ref, personId: Number(c.person_id), ergebnis: ergebnis as any,
          notiz,
          zusageDatum: req.body?.zusageDatum || null,
          terminZeitpunkt,
          akteur: { id: req.agent!.id, name: req.agent!.name },
          herkunft: "telefon",
        })
      : null;
    const wirkung = nach?.wirkung
      ?? { meldung: nach?.meldung ?? "Ergebnis festgehalten.", wiedervorlage: null, zusage: null, gesperrt: false };

    // ══════════════════════════════════════════════════════════════════════
    // EIN ERGEBNIS GILT FÜR DAS GESPRÄCH, NICHT FÜR DEN VERBINDUNGSVERSUCH
    //
    // ── DER BEFUND (11.08.2026) ───────────────────────────────────────────
    // Ein Agent: „Trotz dass ich nach dem Telefonat ein Ergebnis gedrückt habe,
    // steht die Person ohne Ergebnis da. Beim Telefon steht dann 1 Person ohne
    // Ergebnis, obwohl ein Ergebnis festgehalten wurde."
    //
    // Gemessen: Von zwölf Anrufen ohne Ergebnis hatten FÜNF einen anderen
    // Anruf MIT Ergebnis beim selben Kunden im selben Zeitfenster. Der Agent
    // hat also festgehalten — nur an einem von zwei Einträgen.
    //
    // Woher die zwei kommen: Ein Wählversuch, der nach drei Sekunden abbricht
    // (besetzt, Mailbox, Fehlverbindung), erzeugt eine Zeile. Der zweite
    // Versuch, der klappt, eine weitere. Das Ergebnis landet am zweiten — der
    // erste bleibt für immer „offen".
    //
    // ── DAS ERGEBNIS GILT FÜR ALLE VERSUCHE DESSELBEN GESPRÄCHS ───────────
    // Zwei Stunden Fenster: Wer denselben Menschen morgens und nachmittags
    // anruft, hat zwei Gespräche und braucht zwei Ergebnisse. Wer es dreimal
    // in fünf Minuten versucht, hat EIN Gespräch.
    // ══════════════════════════════════════════════════════════════════════
    const mitErfasst = (await sqlPool`
      UPDATE fiaon_calls
      SET ergebnis = ${ergebnis}, ergebnis_am = NOW(), updated_at = NOW(),
          -- Ein Versuch, der auf „läuft" hängen blieb, ist mit dem Ergebnis
          -- beendet. Sonst steht er morgen noch in der Liste.
          status = CASE WHEN status = 'laeuft' THEN 'beendet' ELSE status END,
          ende = COALESCE(ende, NOW()),
          -- ── DIE ZUORDNUNG IST JETZT BELEGT (19.08.2026) ────────────────
          -- Diese Route hat oben geprueft, dass agent_id die eigene Kennung
          -- ist („Das ist nicht dein Anruf"). Wer hier ein Ergebnis setzt, hat
          -- das Gespraech also gefuehrt — aus der Ableitung wird ein Nachweis.
          -- Eine Herkunft „gewaehlt" bleibt stehen; sie ist nicht schwaecher.
          zuordnung_herkunft = CASE WHEN COALESCE(zuordnung_herkunft, '') = 'zustaendigkeit'
                                    THEN 'ergebnis' ELSE zuordnung_herkunft END
      WHERE id = ${id}
         OR (
           ergebnis IS NULL
           AND agent_id = ${req.agent!.id}
           AND person_id IS NOT NULL
           AND person_id = ${c.person_id}
           AND beginn BETWEEN
             (SELECT beginn FROM fiaon_calls WHERE id = ${id}) - INTERVAL '2 hours'
             AND (SELECT beginn FROM fiaon_calls WHERE id = ${id}) + INTERVAL '2 hours'
         )
      RETURNING id
    `) as any[];
    if (mitErfasst.length > 1) {
      console.log(`[TELEFON] Ergebnis „${ergebnis}" für ${mitErfasst.length} Versuche `
        + `desselben Gesprächs (Anruf #${id}, Person ${c.person_id}).`);
    }
    // Die Notiz gehört auch an den ANRUF: Wer die Aufnahme später anhört,
    // findet daneben, was der Agent verstanden hat.
    if (notiz) {
      await sqlPool`
        UPDATE fiaon_calls SET ergebnis_notiz = ${notiz.slice(0, 4000)}, updated_at = NOW()
        WHERE id = ${id}
      `.catch(() => {});
    }
    // E-406 C2 (19.10.2026): Mara macht die Nacharbeit — mit Häkchen (maraNacharbeit: true) merkt sie die passende Mail
    // vor; ohne nimmt ein anderes Ergebnis eine wartende zurück. Derselbe Weg wie Kundenkarte und Akte. Wirft nie.
    let maraNacharbeit: Awaited<ReturnType<typeof import("../lib/fiaon-mara-nacharbeit").nacharbeitNachErgebnis>> | null = null;
    if (c.person_id && ref && !nach?.uebergabe?.ok) {
      const { nacharbeitNachErgebnis } = await import("../lib/fiaon-mara-nacharbeit");
      maraNacharbeit = await nacharbeitNachErgebnis({
        personId: Number(c.person_id), ref, ergebnis, notiz, zusageDatum: req.body?.zusageDatum || null, terminZeitpunkt,
        akteur: { id: req.agent!.id, name: req.agent!.name }, gewaehlt: req.body?.maraNacharbeit === true,
        abgewaehlt: req.body?.maraNacharbeit === false, logId: nach?.logId ?? null,
      });
    }
    // E-397: „Daraus einen Termin machen?“ — auch am Telefon (Vorschlag nur; eingetragen wird nach dem Klick).
    const { terminVorschlagFuerNotiz } = await import("../lib/fiaon-termin-aus-notiz");
    const terminVorschlag = notiz && c.person_id && ergebnis !== "rueckruf_termin" && !nach?.uebergabe?.ok
      ? await terminVorschlagFuerNotiz({ personId: Number(c.person_id), notiz, schreiberId: req.agent!.id }) : null;
    res.json({
      ok: true, ...wirkung,
      meldung: `${nach?.meldung ?? (wirkung as any).meldung}${maraNacharbeit?.hinweis ? ` · ${maraNacharbeit.hinweis}` : ""}`,
      nummerMail: nach?.nummerMail,
      uebergabe: nach?.uebergabe,
      offene: await offeneAnrufe(req.agent!.id),
      terminVorschlag,
      maraNacharbeit,
    });
  } catch (err) {
    console.error("[TELEFON] ergebnis:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** GET /telefon/person/:personId/anrufe — für die Akte. */
router.get("/telefon/person/:personId/anrufe", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }
    res.json({
      ok: true,
      anrufe: await sqlPool`
        SELECT c.id, c.nummer, c.beginn, c.dauer_sek, c.status, c.ergebnis, c.ergebnis_am,
               c.transkript_status, c.transkript_grund, c.zusammenfassung, c.transkript,
               (c.transkript IS NOT NULL) AS hat_transkript,
               -- Die Twilio-URL selbst kommt NIE ins Frontend: Sie ist ohne
               -- Ablauf gültig und öffnet mit Basic-Auth die Aufnahme. Nach
               -- außen geht nur, OB es eine gibt.
               (c.recording_url IS NOT NULL AND c.aufnahme_geloescht_am IS NULL) AS hat_aufnahme,
               c.aufnahme_geloescht_am, c.ohne_aufzeichnung_am,
               COALESCE(NULLIF(a.first_name, ''), a.name) AS agent
        FROM fiaon_calls c LEFT JOIN fiaon_agents a ON a.id = c.agent_id
        WHERE c.person_id = ${personId}
        ORDER BY c.beginn DESC LIMIT 50
      `,
      // Die Frist muss in der Akte stehen: „Diese Aufnahme wird am 12.11.
      // gelöscht" ist eine Information, „Aufnahmen werden irgendwann
      // gelöscht" ist keine.
      fristTage: await aufnahmeFrist(),
    });
  } catch (err) {
    console.error("[TELEFON] anrufe:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /telefon/:id/aufnahme — die Aufnahme abspielen.
 *
 * ── WARUM DIE TWILIO-URL NIE INS FRONTEND GEHÖRT ───────────────────────────
 * Sie ist unbefristet gültig und öffnet mit den Konto-Zugangsdaten die
 * Aufnahme eines Kundengesprächs. Wer sie einmal aus dem Netzwerkprotokoll
 * kopiert, kann das Gespräch morgen noch abspielen — auch wenn er längst
 * keinen Zugang mehr hat.
 *
 * Deshalb wird sie hier SERVERSEITIG geholt und der Datenstrom durchgereicht.
 * Die Rechteprüfung sitzt vor dem Abruf, und der Abruf wird protokolliert:
 * Wer ein Gespräch anhört, soll das nachvollziehbar tun.
 */
router.get("/telefon/:id/aufnahme", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    // ── HERUNTERLADEN IST DERSELBE WEG (19.08.2026) ──────────────────────
    // Der Auftrag nannte eine „signierte URL". Sie wäre hier ein Rückschritt:
    // Eine signierte Adresse ist gültig, solange die Signatur gilt — auch für
    // den, der sie aus dem Netzwerkprotokoll kopiert und weitergibt.
    //
    // Diese Route ist an die SITZUNG gebunden (`requireAgent`), prüft bei jedem
    // Abruf die Zuständigkeit und reicht den Datenstrom serverseitig durch. Wer
    // die Adresse weitergibt, gibt nichts weiter. Der Unterschied zum Abspielen
    // ist deshalb nur die Kopfzeile — und der Protokolleintrag.
    const laden = String(req.query.laden || "") === "1";
    const [c] = (await sqlPool`
      SELECT c.id, c.recording_url, c.person_id, c.agent_id, c.aufnahme_geloescht_am,
             c.beginn,
             COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
                      p.company_name, p.contact_name) AS kunde
      FROM fiaon_calls c
      LEFT JOIN fiaon_persons p ON p.id = c.person_id
      WHERE c.id = ${id}
    `) as any[];
    if (!c) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    if (c.aufnahme_geloescht_am) {
      return res.status(410).json({
        ok: false,
        error: "Diese Aufnahme ist nach Ablauf der Aufbewahrungsfrist gelöscht worden.",
      });
    }
    if (!c.recording_url) {
      return res.status(404).json({ ok: false, error: "Zu diesem Anruf gibt es keine Aufnahme." });
    }

    const rolle = await rolleVon(req.agent!.id);
    if (c.person_id && !(await darfAnKunde(req.agent!.id, rolle, Number(c.person_id)))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }

    const sid = process.env.TWILIO_ACCOUNT_SID || "";
    const tok = process.env.TWILIO_AUTH_TOKEN || "";
    if (!sid || !tok) {
      return res.status(503).json({ ok: false, error: "Telefonie ist nicht eingerichtet." });
    }
    const quelle = String(c.recording_url).endsWith(".mp3")
      ? String(c.recording_url)
      : `${c.recording_url}.mp3`;
    // E-611: dieselbe Wand wie bei der Abschrift — die Zugangsdaten gehen nur an Twilio.
    if (!istTwilioAufnahme(quelle)) return res.status(502).json({ ok: false, error: "Diese Aufnahme liegt nicht bei Twilio und lässt sich nicht abspielen." });
    // ── DAS ZEITLIMIT GILT NUR BIS ZUR ANTWORT (30.08.2026) ──────────────
    // VORHER galt AbortSignal.timeout(25_000) fuer den ganzen fetch — also
    // AUCH fuer das Streamen des MP3-Koerpers. Eine 6-MB-Aufnahme uebers
    // Handynetz braucht laenger; der Abort feuerte MITTEN im Stream,
    // ausserhalb des try/catch, und stand als „uncaught_exception: The
    // operation was aborted due to timeout" in der Diagnose (3x am 30.08.,
    // jeweils neben einem langen Aufnahme-Abruf). NACHHER wird der Wecker
    // entschaerft, sobald die Antwort da ist — das Streamen selbst darf so
    // lange dauern, wie das Netz des Hoerers braucht.
    const abbruch = new AbortController();
    const wecker = setTimeout(() => abbruch.abort(), 25_000);
    const r = await fetch(quelle, {
      headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64") },
      signal: abbruch.signal,
    }).catch(() => null);
    clearTimeout(wecker);
    if (!r || !r.ok || !r.body) {
      return res.status(502).json({
        ok: false,
        error: `Die Aufnahme war bei Twilio nicht abrufbar (HTTP ${r?.status ?? "keine Antwort"}).`,
      });
    }

    // Wer hört zu? Das gehört in die Akte.
    // E-IT-C (08.10.2026): ref ist NOT NULL — ohne ref scheiterte dieser Eintrag still (0 Zeilen in 60 Tagen).
    // Die ref kommt von der Bestellung, die die Akte der Person trägt.
    await sqlPool`
      INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note, created_at)
      SELECT a.ref, ${c.person_id ?? null}, ${req.agent!.id}, ${req.agent!.name}, 'system',
             ${laden
               ? `Aufnahme von Anruf ${id} HERUNTERGELADEN.`
               : `Aufnahme von Anruf ${id} angehört.`}, NOW()
        FROM fiaon_applications a
       WHERE a.person_id = ${c.person_id ?? -1} AND a.gdpr_deleted_at IS NULL
       ORDER BY (a.merged_into IS NULL) DESC, (a.payment_status = 'paid') DESC, a.created_at DESC
       LIMIT 1
    `.catch(() => {});

    res.setHeader("Content-Type", "audio/mpeg");
    // Kein Zwischenspeichern: Die Aufnahme kann jederzeit gelöscht werden, und
    // ein Browser-Cache würde sie überleben.
    res.setHeader("Cache-Control", "no-store, private");

    if (laden) {
      // ── DER DATEINAME: kunde_datum.mp3 ────────────────────────────────
      // Er landet im Download-Ordner eines Menschen, zwischen hundert anderen
      // Dateien. „aufnahme.mp3" ist dort verloren; „mueller_2026-08-19.mp3"
      // findet man wieder.
      //
      // Umlaute und Leerzeichen werden ersetzt, nicht gelöscht: Aus „Müller
      // Schmidt" wird „mueller_schmidt" und nicht „mllerschmidt".
      const roh = String(c.kunde || "kunde").toLowerCase()
        .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
        .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "kunde";
      const tag = new Date(c.beginn ?? Date.now())
        .toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
      res.setHeader("Content-Disposition",
        `attachment; filename="${roh}_${tag}.mp3"`);
    }
    const { Readable } = await import("node:stream");
    const strom = Readable.fromWeb(r.body as any);
    // Stream-Fehler entstehen NACH dem try/catch (asynchron) — ohne diese
    // Handler wird jeder Netzabbruch des Hoerers zur unbehandelten Ausnahme.
    strom.on("error", (fehler) => {
      console.warn(`[TELEFON] Aufnahme-Stream ${id} abgebrochen:`, fehler instanceof Error ? fehler.message : fehler);
      if (!res.headersSent) res.status(502).end(); else res.end();
    });
    res.on("close", () => { strom.destroy(); });
    strom.pipe(res);
  } catch (err) {
    console.error("[TELEFON] aufnahme:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** POST /telefon/:id/nachbereiten — Transkript nachholen. */
router.post("/telefon/:id/nachbereiten", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const erg = await anrufNachbereiten(Number(req.params.id));
    res.json({ ok: erg.ok, grund: erg.grund ?? null });
  } catch (err) {
    console.error("[TELEFON] nachbereiten:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// DOKUMENTE
// ═══════════════════════════════════════════════════════════════════════════

/** GET /dokumente/:personId — der Stand. Für alle Rollen; Inhalte nicht. */
router.get("/dokumente/:personId", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }
    // 18.09.2026: Wer den Kunden betreut, darf seine Unterlagen öffnen (Team-Feedback, Priorität 1).
    const stand = await dokumentStand({ personId, rolle, zustaendig: true }, sqlPool);
    if (!stand) return res.json({ ok: true, stand: null });
    res.json({ ok: true, stand });
  } catch (err) {
    console.error("[DOK] stand:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** GET /admin/dokumente/:ref — Betreiberansicht mit Inhalten. */
router.get("/admin/dokumente/:ref", async (req: Request, res: Response) => {
  try {
    const stand = await dokumentStand({ ref: String(req.params.ref), rolle: "admin" }, sqlPool);
    res.json({ ok: true, stand });
  } catch (err) {
    console.error("[DOK] admin stand:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /admin/dokumente/:ref/:art/datei — der Inhalt.
 *
 * Hinter dem Admin-Code-Gate. Die Rollenprüfung steckt zusätzlich in
 * `dokumentInhalt` — eine Route, die man versehentlich woanders mountet,
 * gibt trotzdem nichts heraus.
 */
router.get("/admin/dokumente/:ref/:art/datei", async (req: Request, res: Response) => {
  try {
    const art = String(req.params.art);
    if (!istDokumentArt(art)) return res.status(400).json({ ok: false, error: "Unbekannte Dokumentart." });
    const erg = await dokumentInhalt(String(req.params.ref), art, "admin");
    if (!erg.ok) return res.status(erg.code).json({ ok: false, error: erg.grund });
    res.setHeader("Content-Type", erg.typ);
    res.setHeader("Content-Disposition", `inline; filename="${req.params.ref}-${art}"`);
    // Kein Zwischenspeicher: Ein Ausweis hat in keinem Proxy etwas verloren.
    res.setHeader("Cache-Control", "no-store, private");
    res.send(erg.daten);
  } catch (err) {
    console.error("[DOK] datei:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /agent/dokumente/:personId/:art/datei — für Team und Leitung.
 *
 * Antwortet ausdrücklich mit 403 und dem Wortlaut aus der
 * Verpflichtungserklärung. Bis heute stand diese Grenze NUR im Text der
 * Erklärung; jetzt steht sie im Code.
 */
router.get("/agent/dokumente/:personId/:art/datei", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const art = String(req.params.art);
    if (!istDokumentArt(art)) return res.status(400).json({ ok: false, error: "Unbekannte Dokumentart." });
    const rolle = await rolleVon(req.agent!.id);
    const personId = Number(req.params.personId);
    // ── WER DEN KUNDEN BETREUT, ÖFFNET SEINE UNTERLAGEN (18.09.2026) ──────
    // Team-Feedback, Priorität 1: „weder für den Kunden noch für den
    // zuständigen Mitarbeiter einsehbar". Bis heute öffnete nur die Leitung.
    // Jetzt: eigener Kunde (dieselbe Prüfung wie überall, darfAnKunde) oder
    // Leitung — und jeder Abruf steht mit Namen im Verlauf.
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }
    // Die Datei kann an jeder Bestellung der Person hängen, auch an einer
    // zusammengeführten — dokumentTraeger sucht personenweit.
    const [irgendeine] = (await sqlPool`
      SELECT ref FROM fiaon_applications
      WHERE person_id = ${personId} AND gdpr_deleted_at IS NULL
      ORDER BY (merged_into IS NULL) DESC, (payment_status = 'paid') DESC, created_at DESC LIMIT 1
    `) as any[];
    if (!irgendeine) return res.status(404).json({ ok: false, error: "Keine Bestellung gefunden." });
    const erg = await dokumentInhalt(String(irgendeine.ref), art, rolle, sqlPool, { zustaendig: true });
    if (!erg.ok) return res.status(erg.code).json({ ok: false, error: erg.grund });
    const label = DOKUMENTE.find((d) => d.art === art)?.label ?? art;
    await sqlPool`
      INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note, created_at)
      VALUES (${erg.ref}, ${personId}, ${req.agent!.id}, ${req.agent!.name}, 'system',
              ${`Dokument geöffnet: ${label} (von ${req.agent!.name}).`}, NOW())
    `.catch(() => {});
    res.setHeader("Content-Type", erg.typ);
    res.setHeader("Cache-Control", "no-store, private");
    res.send(erg.daten);
  } catch (err) {
    console.error("[DOK] agent datei:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /agent/dokumente/:personId/archiv/:id — eine frühere Fassung (18.09.2026).
 * Dieselbe Grenze wie die aktuelle Datei: eigener Kunde oder Leitung, jeder
 * Abruf mit Namen im Verlauf.
 */
router.get("/agent/dokumente/:personId/archiv/:id", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }
    const [d] = (await sqlPool`
      SELECT id, ref, substring(art from 9) AS art, mime, inhalt, hochgeladen_am FROM fiaon_dokumente
       WHERE id = ${Number(req.params.id)} AND person_id = ${personId} AND art LIKE 'frueher\\_%' AND geloescht_am IS NULL
         AND octet_length(inhalt) > 0
       LIMIT 1
    `) as any[];
    // Querprüfung 08.10.2026: Ist der Inhalt nach der Frist gelöscht, gibt es nichts mehr zu öffnen (keine leere Datei).
    if (!d) return res.status(404).json({ ok: false, error: "Diese Fassung gibt es nicht (mehr) — ihr Inhalt ist gelöscht." });
    const label = DOKUMENTE.find((x) => x.art === d.art)?.label ?? String(d.art);
    await sqlPool`
      INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note, created_at)
      VALUES (${d.ref}, ${personId}, ${req.agent!.id}, ${req.agent!.name}, 'system',
              ${`Frühere Fassung geöffnet: ${label} vom ${new Date(d.hochgeladen_am).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })} (von ${req.agent!.name}).`}, NOW())
    `.catch(() => {});
    res.setHeader("Content-Type", String(d.mime || "application/pdf"));
    res.setHeader("Cache-Control", "no-store, private");
    res.send(Buffer.from(d.inhalt));
  } catch (err) {
    console.error("[DOK] archiv:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// DIE AUSWERTUNG FÜR DEN BETREUER (10.09.2026, E-175)
//
// Justin: „Außerdem hat der Agent in der Ansicht bei Bonitätsauskunft einen
// gelben Warntext mit ‚Bonitätsauskunft (KI) erkannt - unvollständig - fehlt
// Stammdaten, Score' — das passt ja auch nicht, das muss ja passend sein."
//
// Der gelbe Text war das EINZIGE, was der Betreuer über eine 38-seitige
// Auskunft erfuhr — und er war falsch. Der Grund liegt eine Ebene tiefer
// (fiaon-dokument-pruefung.ts urteilt nicht mehr über Vollständigkeit), aber
// die eigentliche Lücke ist diese: Es gab die Auswertung, und niemand im
// Portal konnte sie sehen. Ab hier sieht der Betreuer dieselbe Ampel wie der
// Kunde — und hat die beiden Papiere in der Hand, wenn der Kunde anruft.
//
// Der Zugang ist derselbe wie überall: eigener Kunde oder Leitung.
// ═══════════════════════════════════════════════════════════════════════════
async function schufaZugang(req: AgentRequest, ref: string): Promise<boolean> {
  const [a] = (await sqlPool`
    SELECT person_id FROM fiaon_applications WHERE ref = ${ref} AND merged_into IS NULL LIMIT 1
  `.catch(() => [] as any[])) as any[];
  if (!a?.person_id) return false;
  const rolle = await rolleVon(req.agent!.id);
  return darfAnKunde(req.agent!.id, rolle, Number(a.person_id));
}

/** GET /agent/schufa/:ref — die Auswertung der Bonitätsauskunft. */
router.get("/agent/schufa/:ref", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const ref = String(req.params.ref);
    if (!(await schufaZugang(req, ref))) return res.status(403).json({ ok: false, error: "Dieser Kunde gehört nicht zu deiner Liste." });
    const { schufaAnalyseFuer } = await import("../lib/fiaon-schufa-analyse");
    res.json({ ok: true, analyse: await schufaAnalyseFuer(ref) });
  } catch (err) {
    console.error("[AGENT] schufa:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** POST /agent/schufa/:ref/analysieren — Auskunft (erneut) auswerten. */
router.post("/agent/schufa/:ref/analysieren", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const ref = String(req.params.ref);
    if (!(await schufaZugang(req, ref))) return res.status(403).json({ ok: false, error: "Dieser Kunde gehört nicht zu deiner Liste." });
    const { schufaAnalysieren } = await import("../lib/fiaon-schufa-analyse");
    const a = await schufaAnalysieren(ref, { erzwingen: true });
    if (!a) return res.status(404).json({ ok: false, error: "Zu dieser Bestellung liegt keine Bonitätsauskunft." });
    res.json({ ok: true, analyse: a });
  } catch (err) {
    console.error("[AGENT] schufa analysieren:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /agent/schufa/:ref/bericht.pdf und /loeschantrag.pdf — dieselben zwei
 * Papiere wie beim Kunden. Zwei getrennte Routen und kein Muster mit Klammern:
 * In Express 4 folgt auf einen Parameter mit „.pdf" eine Formatgruppe, und die
 * Route greift dann nicht mehr so, wie sie aussieht.
 */
async function schufaPapier(
  req: AgentRequest, res: Response, welches: "bericht" | "loeschantrag",
): Promise<void> {
  try {
    const ref = String(req.params.ref);
    if (!(await schufaZugang(req, ref))) { res.status(403).json({ ok: false, error: "Dieser Kunde gehört nicht zu deiner Liste." }); return; }
    const werk = await import("../lib/fiaon-bonitaet-schreiben");
    const erg = welches === "bericht" ? await werk.berichtAlsPdf(ref) : await werk.loeschantragAlsPdf(ref);
    if (!erg) {
      res.status(404).json({ ok: false, error: welches === "bericht"
        ? "Für diese Bestellung liegt keine fertige Auswertung vor."
        : "Kein Eintrag, zu dem sich ein Schreiben lohnt." });
      return;
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${erg.datei}"`);
    res.setHeader("Cache-Control", "no-store, private");
    res.send(erg.pdf);
  } catch (err) {
    console.error("[AGENT] schufa papier:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
}
router.get("/agent/schufa/:ref/bericht.pdf", requireAgent, (req: AgentRequest, res: Response) => void schufaPapier(req, res, "bericht"));
router.get("/agent/schufa/:ref/loeschantrag.pdf", requireAgent, (req: AgentRequest, res: Response) => void schufaPapier(req, res, "loeschantrag"));

// ═══════════════════════════════════════════════════════════════════════════
// DIE FINANZAUSWERTUNG FÜR DEN BETREUER (11.09.2026, E-178)
//
// Justin: „Wenn wir einen Kontoauszug haben, dann muss dieser millimetergenau
// analysiert werden … der Kunde braucht durch uns wirklich einen Nutzen."
// Der Betreuer sieht dieselben Zahlen wie der Kunde — Zeitraum, Einnahmen,
// Ausgaben, feste Zahlungen, Warnungen und die Cent-Prüfung — und kann die
// Auswertung neu anstoßen, wenn ein neuer Auszug hochgeladen wurde.
// Zugang wie bei der Bonität: eigener Kunde oder Leitung (schufaZugang).
// ═══════════════════════════════════════════════════════════════════════════
router.get("/agent/finanzen/:ref", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const ref = String(req.params.ref);
    if (!(await schufaZugang(req, ref))) return res.status(403).json({ ok: false, error: "Dieser Kunde gehört nicht zu deiner Liste." });
    const { analyseFuer } = await import("../lib/fiaon-kontoauszug-analyse");
    res.json({ ok: true, analyse: await analyseFuer(ref) });
  } catch (err) {
    console.error("[AGENT] finanzen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});
router.post("/agent/finanzen/:ref/analysieren", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const ref = String(req.params.ref);
    if (!(await schufaZugang(req, ref))) return res.status(403).json({ ok: false, error: "Dieser Kunde gehört nicht zu deiner Liste." });
    const { kontoauszugAnalysieren } = await import("../lib/fiaon-kontoauszug-analyse");
    const a = await kontoauszugAnalysieren(ref, { erzwingen: true });
    if (!a) return res.status(404).json({ ok: false, error: "Zu dieser Bestellung liegt kein Kontoauszug." });
    res.json({ ok: true, analyse: a });
  } catch (err) {
    console.error("[AGENT] finanzen analysieren:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /agent/dokumente/:personId/:art/loeschen — falsches Dokument entfernen.
 *
 * ── WARUM (P12, Team-Feedback 28.08.2026) ─────────────────────────────────
 * „Wenn ein Kunde ein falsches Dokument hochlädt, muss das alte gelöscht und
 * durch das richtige ersetzt werden können." Ersetzen ging schon immer (ein
 * neuer Upload überschreibt) — aber ein falsches Dokument, das NIEMAND
 * ersetzt, blieb für immer liegen und zählte als „vorhanden".
 *
 * Gelöscht wird an ALLEN Bestellungen der Person: Die Vollständigkeits-
 * Prüfungen sind person-weit — eine Restdatei an der Schwester-Bestellung
 * würde sonst weiter als „liegt vor" zählen. Grund ist Pflicht und steht im
 * Verlauf; darfAnKunde entscheidet, wer darf (Leitung: jeder Kunde).
 */
// ═══════════════════════════════════════════════════════════════════════════
// DER SPRACHVERMERK (02.09.2026)
//
// Daniel am 02.09.: „Was machen wir mit Kunden die kein Deutsch oder Englisch
// können — hat eine bulgarische Nummer, lebt aber wohl in Deutschland."
//
// Bis heute stand das nirgends. Der nächste Betreuer rief an, stieß auf
// dieselbe Sprachbarriere und legte wieder auf — die Erkenntnis war jedes Mal
// verloren. Jetzt setzt sie der Mensch, der sie gemacht hat, in einem Zug.
//
// AUSDRÜCKLICH VON HAND: Nachgemessen am 02.09. hätte die Staatsangehörigkeit
// zwei von drei belegten Fällen falsch eingeordnet — es waren österreichische
// Staatsbürger mit +43-Nummer. Wer welche Sprache spricht, weiß nur, wer mit
// ihm gesprochen hat. Deshalb wird hier nichts abgeleitet.
//
// Der Vermerk wirkt an drei Stellen: er steht in der Akte, bevor jemand
// wählt; er steht im Verlauf; und der Postmeister nimmt ihn als Rückfall,
// wenn die Sprache einer Mail unklar ist.
// ═══════════════════════════════════════════════════════════════════════════
router.get("/agent/person/:personId/sprache", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    if (!Number.isFinite(personId)) return res.status(400).json({ ok: false, error: "Person fehlt." });
    const [p] = (await sqlPool`
      SELECT p.sprache, p.sprache_notiz, p.sprache_gesetzt_am, a.first_name AS von
        FROM fiaon_persons p LEFT JOIN fiaon_agents a ON a.id = p.sprache_gesetzt_von
       WHERE p.id = ${personId} LIMIT 1
    `) as any[];
    res.json({
      ok: true,
      sprache: p?.sprache ?? null,
      notiz: p?.sprache_notiz ?? null,
      gesetztAm: p?.sprache_gesetzt_am ?? null,
      gesetztVon: p?.von ?? null,
    });
  } catch (err) {
    console.error("[FIAON-TELEFONIE] sprache lesen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/agent/person/:personId/sprache", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    if (!Number.isFinite(personId)) return res.status(400).json({ ok: false, error: "Person fehlt." });
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }

    const roh = String(req.body?.sprache ?? "").trim().toLowerCase().slice(0, 5);
    const notiz = String(req.body?.notiz ?? "").trim().slice(0, 400);
    // Leer heißt: Vermerk zurücknehmen. Sonst ein Zwei-Buchstaben-Code.
    const sprache = roh === "" ? null : (/^[a-z]{2}$/.test(roh) ? roh : null);
    if (roh !== "" && !sprache) {
      return res.status(400).json({ ok: false, error: "Bitte einen Sprachcode aus zwei Buchstaben (de, en, bg, tr …)." });
    }

    const [p] = (await sqlPool`
      UPDATE fiaon_persons
      SET sprache = ${sprache}, sprache_notiz = ${notiz || null},
          sprache_gesetzt_am = ${sprache || notiz ? new Date() : null},
          sprache_gesetzt_von = ${sprache || notiz ? req.agent!.id : null},
          updated_at = NOW()
      WHERE id = ${personId}
      RETURNING first_name, last_name
    `) as any[];
    if (!p) return res.status(404).json({ ok: false, error: "Person nicht gefunden." });

    const [a] = (await sqlPool`
      SELECT ref FROM fiaon_applications
      WHERE person_id = ${personId} AND merged_into IS NULL
      ORDER BY created_at DESC LIMIT 1
    `) as any[];
    if (a?.ref) {
      const text = sprache || notiz
        ? `Sprachvermerk gesetzt: ${sprache ? sprache.toUpperCase() : "ohne Code"}${notiz ? ` — ${notiz}` : ""}`
        : "Sprachvermerk entfernt.";
      await sqlPool`
        INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note, created_at)
        VALUES (${a.ref}, ${personId}, ${req.agent!.id}, ${req.agent!.name}, 'system', ${text}, NOW())
      `.catch(() => {});
    }

    res.json({
      ok: true,
      sprache,
      notiz: notiz || null,
      meldung: sprache || notiz
        ? "Vermerkt. Der Nächste sieht es, bevor er wählt."
        : "Vermerk entfernt.",
    });
  } catch (err) {
    console.error("[FIAON-TELEFONIE] sprache:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/agent/dokumente/:personId/:art/loeschen", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const art = String(req.params.art);
    if (!istDokumentArt(art)) return res.status(400).json({ ok: false, error: "Unbekannte Dokumentart." });
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }
    const grund = String(req.body?.grund || "").trim();
    if (grund.length < 5) return res.status(400).json({ ok: false, error: "Bitte kurz begründen — der Grund steht im Verlauf." });

    // E-IT-C (08.10.2026): Löschen ARCHIVIERT jetzt (unterlageSichern) und entfernt die Einzeldateien
    // mit Grund — vorher setzte es die Spalte an allen Bestellungen auf NULL, ohne Archiv (22-mal in
    // 60 Tagen), und der Verlauf scheiterte ohne ref still. Eine einzelne Datei entfernt die Akte unter
    // Dokumente → „Entfernen" (POST /agent/unterlagen/:personId/datei/:id/entfernen).
    const { kategorieLeeren } = await import("../lib/fiaon-unterlagen");
    // Querprüfung 08.10.2026: Grund-Art wie beim Entfernen — „falsche_person“/„nicht_benoetigt“ ohne Archivfassung, Inhalt sofort leer.
    const erg = await kategorieLeeren(personId, art, { art: "mitarbeiter", name: req.agent!.name, agentId: req.agent!.id }, grund, undefined, { grundArt: req.body?.grundArt ?? null });
    if (!erg.ok) return res.json({ ok: false, error: erg.satz });
    res.json({ ok: true, meldung: erg.satz });
  } catch (err) {
    console.error("[DOK] loeschen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /agent/dokumente/:personId/:art/hochladen — der Mitarbeiter lädt HOCH.
 *
 * ── WARUM (Justin, 24.08.2026) ────────────────────────────────────────────
 * „Wenn man die Akte geöffnet hat, unter ‚Dokumente‘ soll auch der Mitarbeiter
 * für den Kunden was hochladen können (PRAXIS: falls der Kunde es nicht
 * schafft…)."
 *
 * Der gemessene Alltag gibt ihm recht: Viele Kunden schicken den Ausweis als
 * Handyfoto per WhatsApp oder Mail an den Mitarbeiter, weil sie am Portal
 * scheitern. Bisher endete das dort — der Mitarbeiter konnte das Dokument
 * ansehen, aber nicht in die Akte legen. Der Kunde galt weiter als „Unterlagen
 * fehlen", obwohl sie längst da waren.
 *
 * ── DIE GRENZE BLEIBT ─────────────────────────────────────────────────────
 * HOCHLADEN darf jeder, der den Kunden betreut. ANSEHEN darf weiterhin nur die
 * Leitung (`darfInhalt`) — das steht so in der Verpflichtungserklärung, die
 * jeder unterschrieben hat, und ändert sich hier nicht. Der Mitarbeiter legt
 * das Dokument also ab, ohne es danach im Portal wieder öffnen zu können.
 * Das ist gewollt: Er hat es ohnehin schon auf dem Telefon.
 *
 * ── NACHVOLLZIEHBARKEIT ───────────────────────────────────────────────────
 * Jeder Upload durch einen Mitarbeiter schreibt eine Zeile in den Verlauf, mit
 * Name, Dokumentart und Dateigröße. Ein Ausweis, der ohne Zutun des Kunden in
 * der Akte auftaucht, muss erklärbar sein.
 */
router.post(
  "/agent/dokumente/:personId/:art/hochladen",
  requireAgent,
  (req: AgentRequest, res: Response, next) => {
    // Multer erst hier laden — die Route ist selten, der Speicher liegt im RAM.
    import("multer")
      .then(({ default: multer }) => {
        multer({
          storage: multer.memoryStorage(),
          // E-IT-C (08.10.2026): 50 MB je Datei wie überall (shared/fiaon-unterlagen.ts).
          limits: { fileSize: 50 * 1024 * 1024 },
        }).array("datei", 10)(req as any, res as any, (err: any) => {
          if (err) {
            const zuGross = err?.code === "LIMIT_FILE_SIZE";
            return res.status(400).json({
              ok: false,
              error: zuGross
                ? "Die Datei ist größer als 50 MB. Bitte kleiner speichern oder seitenweise hochladen."
                : "Die Datei konnte nicht gelesen werden.",
            });
          }
          next();
        });
      })
      .catch(() => res.status(500).json({ ok: false, error: "Upload nicht verfügbar." }));
  },
  async (req: AgentRequest, res: Response) => {
    try {
      const personId = Number(req.params.personId);
      const art = String(req.params.art);
      if (!istDokumentArt(art)) {
        return res.status(400).json({ ok: false, error: "Unbekannte Dokumentart." });
      }
      const rolle = await rolleVon(req.agent!.id);
      if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
        return res.status(403).json({ ok: false, error: "Dieser Kunde wird von jemand anderem betreut." });
      }

      const dateien = ((req as any).files ?? []) as { buffer: Buffer; mimetype: string; originalname: string }[];
      if (!dateien.length || !dateien[0]?.buffer?.length) {
        return res.status(400).json({ ok: false, error: "Es wurde keine Datei mitgeschickt." });
      }

      // ══════════════════════════════════════════════════════════════════════
      // E-IT-C (08.10.2026): DIESER WEG HEISST JETZT „ALLES ERSETZEN"
      //
      // Bis heute band diese Route die gewählten Dateien zu EINER PDF und
      // ersetzte die Spalte; ein einzelnes Foto lag roh als JPEG in der
      // _pdf-Spalte (7 Ausweise), ohne EXIF-Drehung und mit GPS. Jetzt geht jede
      // Datei durch dieselbe Logik wie im Kundenbereich (server/lib/fiaon-
      // unterlagen.ts): Die erste ersetzt alle bisherigen Dateien der Kategorie
      // (mit Grund, nichts geht verloren), die weiteren hängen sich an. Wer nur
      // HINZUFÜGEN will, nimmt in der Akte „Datei hinzufügen"
      // (POST /agent/unterlagen/:personId/:kategorie).
      // ══════════════════════════════════════════════════════════════════════
      // 25.08.2026: Ein Ausweis gehoert dem Menschen, nicht seiner Bestellung.
      // Fehlt die Akte, wird sie angelegt statt den Upload abzuweisen.
      // Siehe server/lib/fiaon-akte-anker.ts.
      const { traegerRef, unterlageHinzufuegen } = await import("../lib/fiaon-unterlagen");
      const anker = (await traegerRef(personId)) || (await sorgeFuerAkte(personId, req.agent!.id));
      if (!anker) return res.status(404).json({ ok: false, error: "Kunde nicht gefunden" });

      const grund = String(req.body?.grund || "").trim() || "neue Fassung vom Mitarbeiter hochgeladen";
      const wer = { art: "mitarbeiter" as const, name: req.agent!.name, agentId: req.agent!.id };
      const saetze: string[] = [];
      let angenommen = 0;
      for (let i = 0; i < dateien.length; i++) {
        const erg = await unterlageHinzufuegen({
          personId, kategorie: art, datei: { buffer: dateien[i].buffer, name: dateien[i].originalname || "Datei" }, wer,
          herkunft: "mitarbeiter", ersetzen: angenommen === 0 ? { grund } : null,
        });
        if (!erg.ok) { saetze.push(erg.satzOffice); continue; }
        angenommen++;
        saetze.push(erg.satzOffice);
      }
      if (!angenommen) return res.status(400).json({ ok: false, error: saetze[0] || "Die Datei konnte nicht angenommen werden." });

      // E-IT-F (08.10.2026): „Unterlage erhalten" meldet jetzt unterlageHinzufuegen selbst (server/lib/fiaon-unterlagen.ts) —
      // ein Ort für alle Wege (Akte, Kundenbereich, Antrag, Verwaltung, Link). Integration 08.10.2026.
      const stand = await dokumentStand({ personId, rolle, zustaendig: true }, sqlPool);
      const label = DOKUMENTE.find((d) => d.art === art)!.label;
      res.json({ ok: true, stand, meldung: `${label} liegt jetzt in der Akte (${angenommen} Datei${angenommen === 1 ? "" : "en"}). ${saetze.join(" ")}`.trim() });
    } catch (err) {
      console.error("[DOK] agent hochladen:", err);
      res.status(500).json({ ok: false, error: "Serverfehler" });
    }
  },
);

/**
 * Die Unterlagen, wie die Mail sie aufzählt — je Art ein Listenposten
 * (18.09.2026; seit 24.09.2026, E-240, Posten statt ganzer Sätze, damit
 * mehrere in EINE Mail passen). Gesiezt, ohne Frist, ohne Zusage.
 *
 * Die Auskunft steht hier nur als Rückfall: Den Posten liefert
 * auskunftMailTeil je Land („Ihre SCHUFA-Auskunft" / „Ihre KSV-Auskunft" /
 * „Ihre Bonitätsauskunft"). Bis heute stand hier für alle „SCHUFA-Datenkopie" —
 * am 24.09. auch für 111 Kunden in Österreich.
 */
const ANFORDERN_HINWEIS: Record<string, string> = {
  ausweis: "eine gut lesbare Kopie Ihres Ausweises (Vorder- und Rückseite)",
  kontoauszug: "Ihre Kontoauszüge der letzten drei Monate",
  schufa: "Ihre Bonitätsauskunft",
};

/**
 * Dieselbe Unterlage an dieselbe Person höchstens einmal in diesem Zeitraum
 * (24.09.2026, E-240). Am 24.09. gingen 961 Unterlagen-Mails an 361 Menschen,
 * 322 davon bekamen mehrere, einer sechs — je Klick eine Mail, derselbe Kunde
 * mehrfach. Das ist keine Warnung, sondern eine Wand: Eine dritte gleiche Bitte
 * am selben Tag bewegt niemanden, sie trainiert den Spamfilter.
 */
const ANFORDERN_SPERRE_STUNDEN = 72;

/** „A", „A und B", „A, B und C" — mit großem Anfang und Punkt. */
function unterlagenAufzaehlung(posten: string[]): string {
  const satz = posten.length <= 1 ? (posten[0] ?? "")
    : `${posten.slice(0, -1).join(", ")} und ${posten[posten.length - 1]}`;
  return satz ? `${satz.charAt(0).toUpperCase()}${satz.slice(1)}.` : "";
}

function berlinZeitpunkt(d: Date): string {
  const tag = d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" });
  const uhr = d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
  return `${tag}, ${uhr} Uhr`;
}

/**
 * Welche Unterlagen gingen dieser Person zuletzt per Unterlagen-Mail zu —
 * je Art der jüngste echte Versand im Sperrzeitraum.
 *
 * Neue Mails tragen `unterlagen_arten` in der Nutzlast. Die vom 24.09. tragen
 * nur den Hinweistext — daraus wird die Art gelesen, damit die Sperre die Flut
 * von heute schon mitzählt. Die Nutzlast liegt als jsonb-TEXT vor (die
 * bekannte Falle: ein JSON-String in jsonb) — deshalb wird sie hier in
 * JavaScript gelesen, nicht per ::jsonb in SQL, wo ein kaputter Eintrag die
 * ganze Abfrage risse.
 */
async function zuletztAngefordert(personId: number): Promise<Map<string, Date>> {
  const zeilen = (await sqlPool`
    SELECT created_at,
           CASE WHEN jsonb_typeof(payload) = 'string' THEN payload #>> '{}' ELSE payload::text END AS roh
      FROM fiaon_mail_log
     WHERE person_id = ${personId} AND event = 'documents_change_request'
       AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
       AND created_at > NOW() - make_interval(hours => ${ANFORDERN_SPERRE_STUNDEN})
     ORDER BY created_at DESC
  `) as any[];
  const je = new Map<string, Date>();
  for (const z of zeilen) {
    let p: any = null;
    try { p = JSON.parse(String(z.roh ?? "")); } catch { /* unlesbar — zählt nicht */ }
    const arten = typeof p?.unterlagen_arten === "string" && p.unterlagen_arten
      ? String(p.unterlagen_arten).split(",")
      : [
          ...(/ausweis/i.test(String(p?.hinweis ?? "")) ? ["ausweis"] : []),
          ...(/kontoausz/i.test(String(p?.hinweis ?? "")) ? ["kontoauszug"] : []),
          ...(/bonitätsauskunft|schufa|ksv|auskunft/i.test(String(p?.hinweis ?? "")) ? ["schufa"] : []),
        ];
    for (const a of arten) if (!je.has(a)) je.set(a, new Date(z.created_at));
  }
  return je;
}

/**
 * POST /dokumente/:personId/anfordern — über die Registry, mit Zustandsprüfung.
 *
 * Nimmt `arten: string[]` (mehrere Unterlagen in EINER Mail, „Alle fehlenden
 * anfordern") oder wie bisher `art`. Antwort wie mailSenden, dazu
 * `angefordert` und `ausgelassen` (je Art mit Grund).
 */
router.post("/dokumente/:personId/anfordern", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    }
    const roh: unknown[] = Array.isArray(req.body?.arten) ? req.body.arten : [req.body?.art];
    const gewuenscht = Array.from(new Set(roh.map((a) => String(a ?? "").trim()).filter(Boolean)));
    if (!gewuenscht.length || !gewuenscht.every((a) => istDokumentArt(a))) {
      return res.status(400).json({ ok: false, error: "Unbekannte Unterlage." });
    }
    // In der Reihenfolge der Kacheln: Ausweis, Kontoauszug, Auskunft.
    // (gewuenscht ist nach der every-Prüfung auf DokumentArt[] verengt — includes nimmt dann keinen string; tsc, Integration 25.09.2026)
    let arten: string[] = DOKUMENTE.map((d) => d.art as string).filter((a) => (gewuenscht as string[]).includes(a));
    const label = (a: string) => DOKUMENTE.find((d) => d.art === a)?.label ?? a;
    const ausgelassen: { art: string; grund: string }[] = [];
    const abgelehnt = (grund: string) =>
      res.json({ ok: false, status: "abgelehnt", grund, meldung: grund, angefordert: [], ausgelassen });

    // ── 1. DIE ZUSTANDSREGEL ZUERST (24.09.2026, E-240) ─────────────────────
    // mailSenden prüft sie ohnehin — aber erst, NACHDEM hier ein Kauflink für
    // die Auskunft gebaut wäre. Für einen Gekündigten entsteht keiner.
    const { versandErlaubt } = await import("../lib/fiaon-versand");
    const regel = await versandErlaubt(personId, "documents_change_request");
    if (!regel.erlaubt) return abgelehnt(regel.grund || "Nicht erlaubt.");

    // ── 2. DIESELBE UNTERLAGE HÖCHSTENS ALLE 72 STUNDEN ─────────────────────
    const zuletzt = await zuletztAngefordert(personId);
    arten = arten.filter((a) => {
      const am = zuletzt.get(a);
      if (!am) return true;
      ausgelassen.push({
        art: a,
        grund: `${label(a)}: schon am ${berlinZeitpunkt(am)} angefordert — wieder möglich ab ${berlinZeitpunkt(new Date(am.getTime() + ANFORDERN_SPERRE_STUNDEN * 3_600_000))}.`,
      });
      return false;
    });

    // ── 3. DIE AUSKUNFT: VERKAUFEN, ZAHLUNG ZEIGEN ODER GAR NICHT ANMAHNEN ──
    // Bezahlt, liegt vor oder Zahlung gemeldet: nicht anmahnen (am 24.09. ging
    // die Bitte an 27 Menschen, die sie schon bezahlt hatten). Offen: der Link
    // zur Zahlungsseite der offenen Bestellung. Sonst: das Angebot mit dem
    // Preis dieses Menschen — außer bei Werbesperre oder solange das Paket
    // nicht bezahlt ist (angebotLage in fiaon-auskunft-kauf.ts, wie im Bereich).
    const { auskunftMailTeil, OHNE_ANGEBOT_TEXT, WIDERSPRUCH_SATZ } = await import("./fiaon-auskunft-kauf");
    let teil: Exclude<import("./fiaon-auskunft-kauf").AuskunftMailTeil, { modus: "weglassen" }> | null = null;
    if (arten.includes("schufa")) {
      const t = await auskunftMailTeil(personId);
      if (t.modus === "weglassen") {
        ausgelassen.push({ art: "schufa", grund: `${label("schufa")}: ${t.grund}` });
        arten = arten.filter((a) => a !== "schufa");
      } else {
        teil = t;
      }
    }
    if (!arten.length) {
      return abgelehnt(`Nichts verschickt. ${ausgelassen.map((a) => a.grund).join(" ")}`);
    }

    // ── 4. EINE MAIL FÜR ALLE FEHLENDEN UNTERLAGEN ──────────────────────────
    const notiz = String(req.body?.notiz || "").trim();
    const posten = arten.map((a) => (a === "schufa" && teil ? teil.posten : ANFORDERN_HINWEIS[a]));
    // Angebot oder Zahlungslink: dann ist das der Hauptknopf (bei Werbesperre gibt es keinen).
    const hauptweg = teil?.knopf ?? null;
    // ── E-IT-D (08.10.2026, 4c): DER KNOPF FÜHRT AUF DEN UPLOAD-LINK OHNE ANMELDUNG ──
    // Vorher /login bzw. „Noch kein Passwort? Hier festlegen“ — wer kein Passwort hatte, kam
    // nicht an den Upload. Jetzt derselbe signierte Link wie aus der Mitarbeiter-Akte (14 Tage,
    // mehrfach nutzbar, nur die angeforderten Arten; server/lib/fiaon-unterlagen-link.ts).
    const { linkFuerAnfrage, vorgaengerWiderrufen } = await import("../lib/fiaon-unterlagen-link");
    const { uploadSatz } = await import("@shared/fiaon-unterlagen-anfrage");
    const upLink = await linkFuerAnfrage(personId, arten.filter((a) => a === "ausweis" || a === "kontoauszug" || a === "schufa") as ("ausweis" | "kontoauszug" | "schufa")[],
      { name: req.agent!.name, agentId: req.agent!.id }).catch((e) => { console.error("[DOK] Upload-Link:", String(e?.message || e).slice(0, 160)); return null; });
    const hochladen = upLink ? upLink.url : absoluteUrl("/login");
    const zusatz: Record<string, unknown> = {
      hinweis: notiz || unterlagenAufzaehlung(posten),
      // Wahlweiser Absatz: leer = er entfällt (Mail-Motor).
      angebot_text: hauptweg ? (teil?.satz ?? "") : "",
      // Mit Angebot: Kaufen bzw. Bezahlen ist der Hauptweg, Hochladen die Wahl
      // daneben. Ohne: Hochladen ist der Hauptweg, daneben das eigene Passwort.
      knopf_text: hauptweg ? hauptweg.text : arten.length > 1 ? "Unterlagen hochladen" : "Jetzt hochladen",
      knopf_url: hauptweg ? hauptweg.url : hochladen,
      knopf2_text: hauptweg
        ? (arten.length > 1 ? "Unterlagen hochladen" : "Ich habe schon eine — hochladen")
        : upLink ? "" : "Noch kein Passwort? Hier festlegen",
      knopf2_url: hauptweg ? hochladen : upLink ? "" : absoluteUrl("/passwort-vergessen"),
      upload_satz: upLink
        ? uploadSatz(upLink.link.gueltigBis, hauptweg ? (arten.length > 1 ? "Unterlagen hochladen" : "Ich habe schon eine — hochladen") : null)
        : "Unterlagen, die Sie schon haben oder selbst anfordern, laden Sie einfach in Ihrem Bereich hoch — als PDF, gut lesbar, alle vier Ecken im Bild.",
      // Gegenlesen 24.09.2026: Nur MIT Kaufangebot ist die Mail (auch) Werbung —
      // dann gehört der Widerspruchs-Hinweis hinein (§ 7 Abs. 3 Nr. 4 UWG). Leer = entfällt.
      widerspruch_text: teil?.modus === "angebot" ? WIDERSPRUCH_SATZ : "",
      // Für die 72-Stunden-Sperre und die Auswertung (Mail-Protokoll).
      unterlagen_arten: arten.join(","),
      auskunft_modus: teil?.modus ?? "",
      auskunft_betrag: teil?.betragText ?? "",
    };
    // ── EIN EREIGNIS, MIT DEM SATZ, DEN DIE VORLAGE DRUCKT (18.09.2026) ──────
    // VORHER: bei „schufa" das Ereignis schufa_requested („Wir holen jetzt Ihre
    //   Bonitätsauskunft ein — Sie müssen nichts tun") — das Gegenteil einer
    //   Bitte um ein Dokument. Sonst documents_change_request, aber mit dem
    //   Feld `grund`, während die Vorlage `hinweis` druckt, und ohne login_url:
    //   „ist uns etwas aufgefallen: [leer]" und ein Knopf ohne Ziel. Und weil
    //   das Ereignis nur für die Verwaltung freigegeben war, lehnte mailSenden
    //   jeden Klick des Teams ab.
    // NACHHER: immer documents_change_request, mit einem Hinweis je Unterlage
    //   (oder der Notiz des Mitarbeiters). Seit 24.09.2026 (E-240) bringt
    //   dieser Auslöser auch Knopftexte und -ziele mit (siehe oben).
    const { mailSenden } = await import("../lib/fiaon-mail-senden");
    const erg = await mailSenden({
      event: "documents_change_request", personId, zusatz,
      akteur: { name: req.agent!.name, agentId: req.agent!.id, rolle: rolle as any },
    });
    // E-IT-D (4c): dasselbe Protokoll wie die Anforderung aus der Mitarbeiter-Akte — die Drossel zählt beide Knöpfe.
    if (erg.ok && upLink) {
      // Erst nach der Zustellung gelten ältere Links nicht mehr (scheitert die Mail, bleibt der alte gültig).
      await vorgaengerWiderrufen(personId, upLink.link.id)
        .catch((e) => console.error("[DOK] Upload-Link Vorgänger:", String(e?.message || e).slice(0, 160)));
      const { empfaengerFuer } = await import("../lib/fiaon-massgebliche-bestellung");
      const adresse = (await empfaengerFuer(personId).catch(() => ({ adresse: null }))).adresse;
      await sqlPool`
        INSERT INTO fiaon_unterlagen_anfragen (person_id, link_id, arten, quelle, mail_status, whatsapp_status, adresse, von, von_id)
        VALUES (${personId}, ${upLink.link.id}, ${arten}, 'betreiber', 'gesendet', 'aus', ${adresse}, ${req.agent!.name}, ${req.agent!.id})`
        .catch((e) => console.error("[DOK] Anfrage-Protokoll:", String(e?.message || e).slice(0, 160)));
    }
    const nachsatz = [
      erg.ok && teil?.modus === "angebot" ? `Mit Angebot: Auskunft für ${teil.betragText}.` : "",
      erg.ok && teil?.modus === "zahlen" ? `Mit Link zur Zahlung der offenen Auskunft (${teil.betragText}).` : "",
      erg.ok && teil?.modus === "upload" && teil.ohneAngebot
        // Integration 25.09.2026: bei der gemeinsamen Bremse mit Weg und Zeitpunkt des letzten Angebots.
        ? `${OHNE_ANGEBOT_TEXT[teil.ohneAngebot]}${teil.zuletzt ? ` Zuletzt ${teil.zuletzt}.` : ""}` : "",
      ausgelassen.length ? `Nicht angefordert: ${ausgelassen.map((a) => a.grund).join(" ")}` : "",
    ].filter(Boolean).join(" ");
    // E-IT-F (08.10.2026): Die angeforderte Unterlage erledigt den Auftrag „Unterlage anfordern" dieses Menschen.
    if (erg.ok) {
      const { ereignisMelden } = await import("../lib/fiaon-auftraege");
      await ereignisMelden({ ereignis: "unterlage_angefordert", personId, akteur: { id: req.agent!.id, name: req.agent!.name }, detail: arten.map(label).join(", ") });
    }
    res.json({
      ...erg,
      meldung: nachsatz ? `${erg.meldung} ${nachsatz}` : erg.meldung,
      angefordert: erg.ok ? arten : [],
      ausgelassen,
    });
  } catch (err) {
    console.error("[DOK] anfordern:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GESPRÄCHSBLATT
// ═══════════════════════════════════════════════════════════════════════════

router.get("/gespraechsblatt/:personId", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const personId = Number(req.params.personId);
    const rolle = await rolleVon(req.agent!.id);
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) {
      return res.status(403).json({
        ok: false,
        error: "Dieser Kunde wird von jemand anderem betreut — ein Gesprächsblatt gibt es nur zu eigenen Kunden.",
      });
    }
    const blatt = await gespraechsblatt(personId);
    if (!blatt) return res.status(404).json({ ok: false, error: "Person nicht gefunden." });
    await sqlPool`
      INSERT INTO fiaon_gespraechsblatt_log (person_id, agent_id, akteur, aus_cache)
      VALUES (${personId}, ${req.agent!.id}, ${req.agent!.name}, ${blatt.ausCache})
    `.catch(() => {});
    res.json({ ok: true, blatt });
  } catch (err) {
    console.error("[BLATT]", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /admin/telefon/diagnose — die Kette Schritt für Schritt.
 *
 * Nur für den Vorgesetzten: Die Antwort nennt Kontonamen und Nummern.
 */
router.get("/admin/telefon/diagnose", async (_req: Request, res: Response) => {
  try {
    const { telefonDiagnose } = await import("../lib/fiaon-telefon-diagnose");
    res.json({ ok: true, ...(await telefonDiagnose()) });
  } catch (err) {
    console.error("[TELEFON] diagnose:", err);
    res.status(500).json({
      ok: false,
      error: `Die Diagnose selbst ist gescheitert: ${err instanceof Error ? err.message : String(err)}`,
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// TELEFON-RICHTLINIE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Der Satz, den das Team am Gesprächsbeginn vorliest.
 *
 * Änderbar in den Einstellungen — aber nie leer: Fällt der Eintrag weg, gilt
 * die Vorgabe. Ein leerer Pflichtsatz wäre schlimmer als ein unpassender.
 */
async function hinweisSatz(): Promise<string> {
  const { HINWEIS_VORGABE } = await import("../lib/fiaon-telefon-zusage");
  const [r] = (await sqlPool`
    SELECT value FROM fiaon_settings WHERE key = 'telefon_hinweis_satz'
  `.catch(() => [] as any[])) as any[];
  const v = String(r?.value ?? "").trim();
  return v.length > 10 ? v : HINWEIS_VORGABE;
}

/**
 * GET /telefon/suche — Kunden für die Wählanzeige.
 *
 * NUR im Sichtfeld der Rolle: Wer nur eigene Kunden betreut, findet auch nur
 * eigene. Eine Telefonsuche über den ganzen Bestand wäre selbst schon ein
 * Leck — man bekäme Namen und Rufnummern von Menschen, mit denen man nichts
 * zu tun hat.
 */
/**
 * POST /telefon/:id/zuordnen { personId } — ein Gespräch nachträglich einem Kunden zuordnen (E-595, 18.12.2026).
 * Justin: „Die Nummer gehört zu keinem Kunden — obwohl es Karsten Wisian war … das ganze Gespräch soll in die Akte.“
 * Nur der eigene Anruf (oder Leitung/Admin). Setzt Person + Akte (Global-Mandat zuerst), merkt die Nummer und schreibt
 * die fertige Zusammenfassung sofort in die Akte; ist sie noch nicht fertig, tut es die Nachbereitung.
 */
router.post("/telefon/:id/zuordnen", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const personId = Number(req.body?.personId) || 0;
    const firmaId = Number(req.body?.firmaId) || 0;
    if (!id || (!personId && !firmaId)) return res.status(400).json({ ok: false, error: "Anruf und Kunde fehlen." });
    const rolle = await rolleVon(req.agent!.id);
    const [c] = (await sqlPool`SELECT id, agent_id, nummer, person_id FROM fiaon_calls WHERE id = ${id}`) as any[];
    if (!c) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    const leitung = ["vertriebsleiter", "admin"].includes(rolle);
    if (Number(c.agent_id) !== req.agent!.id && !leitung) return res.status(403).json({ ok: false, error: "Das ist nicht dein Anruf." });
    // E-595: Firmen-Lead (FIAON Global, ohne Person): Anruf an die Firma, Nummer beim Lead, Protokoll in den Firmenverlauf.
    if (!personId && firmaId) {
      const [f] = (await sqlPool`SELECT id, firma, telefon FROM fiaon_firmen_leads WHERE id = ${firmaId}`) as any[];
      if (!f) return res.status(404).json({ ok: false, error: "Firma nicht gefunden." });
      await sqlPool`UPDATE fiaon_calls SET firma_id = ${firmaId}, zuordnung_herkunft = 'nachgetragen', updated_at = NOW() WHERE id = ${id}`;
      if (!String(f.telefon ?? "").trim()) await sqlPool`UPDATE fiaon_firmen_leads SET telefon = ${String(c.nummer || "")}, updated_at = NOW() WHERE id = ${firmaId} AND COALESCE(telefon, '') = ''`.catch(() => {});
      const { anrufInDieAkte } = await import("../lib/fiaon-transkript");
      const akte = await anrufInDieAkte(id).catch(() => false);
      return res.json({ ok: true, name: String(f.firma ?? "Firma"), ref: null, inAkte: akte,
        meldung: akte ? "Zugeordnet — das Gespräch steht jetzt im Firmenverlauf." : "Zugeordnet — das Protokoll kommt in den Firmenverlauf, sobald es fertig ist." });
    }
    if (!(await darfAnKunde(req.agent!.id, rolle, personId))) return res.status(403).json({ ok: false, error: "Nicht dein Kunde." });
    const { nummerMerken, akteRefFuerPerson } = await import("../lib/fiaon-anruf-zuordnung");
    const ref = await akteRefFuerPerson(personId);
    await sqlPool`
      UPDATE fiaon_calls SET person_id = ${personId}, ref = ${ref}, zuordnung_herkunft = 'nachgetragen', updated_at = NOW()
       WHERE id = ${id}`;
    await nummerMerken(personId, String(c.nummer || ""), `anruf:zuordnen:${req.agent!.id}`);
    const { anrufInDieAkte } = await import("../lib/fiaon-transkript");
    const akte = await anrufInDieAkte(id).catch(() => false);
    const [p] = (await sqlPool`
      SELECT COALESCE(NULLIF(TRIM(CONCAT_WS(' ', first_name, last_name)), ''), company_name, contact_name, 'Kunde') AS name
        FROM fiaon_persons WHERE id = ${personId}`.catch(() => [])) as any[];
    res.json({ ok: true, name: p?.name ?? "Kunde", ref, inAkte: akte,
      meldung: akte ? "Zugeordnet — das Gespräch steht jetzt in der Akte." : "Zugeordnet — die Zusammenfassung kommt in die Akte, sobald sie fertig ist." });
  } catch (err) {
    console.error("[TELEFON] zuordnen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /telefon/absender?nummer=… — E-585 Nachtrag 9: Von welcher Nummer rufe ich an, und was kostet die Minute?
// Antwort: alle eigenen Absender mit Live-Preis (Twilio) und die Empfehlung (Länder-Absender, außer er ist deutlich
// teurer als die günstigste Nummer). Ohne wählbare Nummer: die Liste ohne Preise.
// ═══════════════════════════════════════════════════════════════════════════
router.get("/telefon/absender", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const roh = String(req.query.nummer || "").trim();
    const pruefung = roh.replace(/\D/g, "").length >= 6 ? await wahlPruefen(roh).catch(() => null) : null;
    if (!pruefung?.erlaubt || !pruefung.nummer) {
      const { absenderListe } = await import("../lib/fiaon-softphone");
      return res.json({ ok: true, nummer: null, empfohlen: null, liste: absenderListe().map((o) => ({ ...o, preis: null })) });
    }
    const angebot = await absenderAngebot(pruefung.nummer);
    res.json({ ok: true, nummer: pruefung.nummer, ...angebot });
  } catch (err) {
    console.error("[TELEFON] absender:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.get("/telefon/suche", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const q = String(req.query.q || "").trim();
    if (q.length < 2) return res.json({ ok: true, treffer: [] });
    const rolle = await rolleVon(req.agent!.id);
    const nurEigene = rolle === "agent" ? req.agent!.id : null;
    // Rufnummern mit und ohne Leerzeichen finden — der eine tippt 0176…,
    // der andere +49 176 …, und beide meinen denselben Menschen.
    const roh = q.replace(/[^0-9+]/g, "");
    const treffer = (await sqlPool`
      SELECT p.id AS person_id,
             TRIM(COALESCE(p.first_name, '') || ' ' || COALESCE(p.last_name, '')) AS name,
             -- E-585 Nachtrag 9: Global-Klienten ohne Hauptnummer — die Nummer aus dem Mandat (Ansprechpartner).
             COALESCE(NULLIF(p.primary_phone, ''),
                      (SELECT g.ansprechpartner->>'telefon' FROM fiaon_global_auftraege g
                        WHERE g.person_id = p.id AND g.status <> 'storniert'
                          AND COALESCE(g.ansprechpartner->>'telefon', '') <> ''
                        ORDER BY g.id DESC LIMIT 1), '') AS nummer,
             EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE g.person_id = p.id AND g.status <> 'storniert') AS global
      FROM fiaon_persons p
      WHERE p.merged_into_person_id IS NULL AND NOT p.is_blocked
        -- E-595: Global-Klienten haben oft keine Hauptnummer — für die Namenssuche (Anruf zuordnen) trotzdem finden.
        AND (COALESCE(p.primary_phone, '') <> '' OR ${req.query.alle === "1"}
             OR EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE g.person_id = p.id AND g.status <> 'storniert'))
        AND (${nurEigene}::int IS NULL OR p.assigned_agent_id = ${nurEigene}::int
             OR EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE g.person_id = p.id AND g.zustaendig_agent_id = ${nurEigene}::int))
        AND (
          (COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,'')) ILIKE ${`%${q}%`}
          OR (${roh.length >= 4} AND regexp_replace(COALESCE(p.primary_phone,''), '[^0-9+]', '', 'g') LIKE ${`%${roh}%`})
        )
      ORDER BY p.priority_tier NULLS LAST, p.last_name
      LIMIT 8
    `) as any[];
    // E-595: Beim Zuordnen (alle=1) auch Firmen-Leads ohne Person — FIAON Global telefoniert vor allem mit ihnen.
    // E-585 Nachtrag 9: auch im Wählfeld (waehlen=1) — dort nur Firmen mit Telefonnummer.
    const zumWaehlen = req.query.waehlen === "1";
    const firmen = (req.query.alle === "1" || zumWaehlen) && roh.length < 4 ? (await sqlPool`
      SELECT f.id, f.firma, COALESCE(f.ansprechpartner, '') AS ap, COALESCE(f.telefon, '') AS telefon
        FROM fiaon_firmen_leads f
       WHERE f.person_id IS NULL
         AND (${nurEigene}::int IS NULL OR f.zustaendig_agent_id = ${nurEigene}::int)
         AND (f.firma ILIKE ${`%${q}%`} OR COALESCE(f.ansprechpartner, '') ILIKE ${`%${q}%`})
         AND (${!zumWaehlen} OR COALESCE(f.telefon, '') <> '')
       ORDER BY f.updated_at DESC NULLS LAST LIMIT 6
    `.catch(() => [])) as any[] : [];
    res.json({
      ok: true,
      treffer: [
        ...treffer.map((t) => ({
          personId: Number(t.person_id), name: String(t.name).trim() || "Ohne Namen",
          nummer: String(t.nummer ?? ""), art: t.global ? "Global-Klient" : "Kunde",
        })),
        ...firmen.map((f) => ({ personId: null, firmaId: Number(f.id), name: `${String(f.firma)}${f.ap ? ` · ${String(f.ap)}` : ""}`, nummer: String(f.telefon), art: "Firma" })),
      ],
    });
  } catch (err) {
    console.error("[TELEFON] suche:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /telefon/browser-fehler — was im Browser geworfen wurde.
 *
 * ── WARUM DAS DIE LETZTE LÜCKE SCHLIESST ───────────────────────────────────
 * Die Diagnose prüft neun Stellen — alle auf dem Server. Der zehnte Ort ist
 * der Browser des Nutzers, und dort konnte ich nie hineinsehen. Im Panel
 * stand „der Fehler nennt keinen Grund", und aus der Ferne war nicht zu
 * klären, WAS geworfen wurde: ein Mikrofon-Nein, ein Modulfehler, ein
 * Twilio-Code oder ein leeres Objekt.
 *
 * Jetzt schickt der Browser es her. Die Diagnose zeigt es als Schritt 10.
 */
router.post("/telefon/browser-fehler", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const b = req.body ?? {};
    const eintrag = {
      am: new Date().toISOString(),
      agent: req.agent!.name,
      wo: String(b.wo ?? "unbekannt").slice(0, 40),
      name: b.name ? String(b.name).slice(0, 60) : null,
      code: b.code ?? null,
      message: b.message ? String(b.message).slice(0, 300) : null,
      description: b.description ? String(b.description).slice(0, 300) : null,
      explanation: b.explanation ? String(b.explanation).slice(0, 300) : null,
      causes: Array.isArray(b.causes) ? b.causes.slice(0, 4) : null,
      browser: String(b.browser ?? "").slice(0, 200),
      roh: String(b.roh ?? "").slice(0, 600),
    };
    await sqlPool`
      INSERT INTO fiaon_settings (key, value)
      VALUES ('telefon_letzter_browserfehler', ${JSON.stringify(eintrag)})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
    `;
    // Auch in die Serverkonsole: Beim nächsten Bericht steht es dort, ohne
    // dass jemand eine Diagnose öffnen muss.
    console.error(`[TELEFON] Browser-Fehler bei „${eintrag.wo}" (${eintrag.agent}): `
      + `${eintrag.name ?? "ohne Name"} ${eintrag.code ?? ""} ${eintrag.message ?? ""} `
      + `| ${eintrag.roh}`);
    res.json({ ok: true });
  } catch (err) {
    console.error("[TELEFON] browser-fehler:", err);
    res.status(500).json({ ok: false });
  }
});

/**
 * GET /telefon/naechster — wer ist als Nächstes dran?
 *
 * ── DER ANLASS ─────────────────────────────────────────────────────────────
 * Ein Agent, sinngemäß: „Wenn ich ‚Nicht erreicht' klicke, lande ich wieder
 * auf der Wähltastatur — mit der Nummer DESSELBEN Kunden. Um zum nächsten zu
 * kommen, muss ich auf ‚Anderen Kunden wählen', und dort steht ein leeres
 * Suchfeld. Ich muss die Nummer von Hand eintippen."
 *
 * Zwei Klicks und eine Sucheingabe zwischen zwei Anrufen. Bei sechzig
 * Gesprächen am Tag sind das zwei Minuten reines Klicken — und, schlimmer, ein
 * Bruch im Rhythmus. Wer abarbeitet, will nicht suchen.
 *
 * ── DIESELBE REIHENFOLGE WIE DIE KUNDENLISTE ──────────────────────────────
 * Bewusst nicht „irgendein offener Fall": Der Agent hat seine Liste vor Augen
 * und erwartet, dass das Telefon ihr folgt. Zwei Reihenfolgen für dieselbe
 * Arbeit wären schlimmer als gar keine Hilfe.
 */
router.get("/telefon/naechster", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    // Wen wir gerade erledigt haben, überspringen wir — sonst schlägt das
    // Telefon denselben Menschen vor, den man eben dokumentiert hat.
    const ausser = String(req.query.ausser || "")
      .split(",").map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0);

    const [k] = (await sqlPool`
      SELECT p.id AS person_id,
             COALESCE(NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
                      p.company_name, p.contact_name, 'Ohne Namen') AS name,
             p.primary_phone, p.priority_tier, p.tier_reason,
             p.promised_payment_date, p.follow_up_date,
             (SELECT a.ref FROM fiaon_applications a
               WHERE a.person_id = p.id AND a.merged_into IS NULL AND a.archived_at IS NULL
               ORDER BY a.created_at DESC LIMIT 1) AS ref,
             (SELECT COALESCE(NULLIF(a.phone, ''), NULLIF(a.contact_phone, ''))
                FROM fiaon_applications a
               WHERE a.person_id = p.id AND a.merged_into IS NULL
               ORDER BY a.created_at DESC LIMIT 1) AS app_phone
      FROM fiaon_persons p
      WHERE p.assigned_agent_id = ${req.agent!.id}
        AND p.merged_into_person_id IS NULL
        AND NOT p.is_blocked
        AND p.priority_tier BETWEEN 1 AND 3
        AND p.ruhe_seit IS NULL
        -- Wer eine Verabredung in der Zukunft hat, ist heute fertig. Dieselbe
        -- Regel wie in der Kundenliste — eine Definition, ein Ort.
        AND (p.follow_up_date IS NULL OR p.follow_up_date <= CURRENT_DATE)
        AND NOT (p.id = ANY(${ausser}::int[]))
        AND COALESCE(NULLIF(p.primary_phone, ''), (
              SELECT NULLIF(COALESCE(a.phone, a.contact_phone), '')
              FROM fiaon_applications a WHERE a.person_id = p.id AND a.merged_into IS NULL
              ORDER BY a.created_at DESC LIMIT 1
            )) IS NOT NULL
      ORDER BY
        p.priority_tier ASC,
        p.promised_payment_date ASC NULLS LAST,
        p.follow_up_date ASC NULLS LAST,
        p.id ASC
      LIMIT 1
    `) as any[];

    if (!k) {
      return res.json({
        ok: true, kunde: null,
        hinweis: "Keiner mehr offen. Entweder ist die Liste leer, oder alle haben eine "
          + "Verabredung in der Zukunft — beides heißt: für heute fertig.",
      });
    }

    // Dieselbe Aufbereitung wie in der Kundenliste — eine Definition, ein Ort.
    const { waehlbareNummer } = await import("../lib/fiaon-telefon");
    const tel = waehlbareNummer([
      { nummer: k.primary_phone },
      { nummer: k.app_phone },
    ], null);
    if (!tel.waehlbar) {
      // Eine unbrauchbare Nummer ist kein „kein Kunde": Der Agent soll sehen,
      // dass hier etwas zu tun ist — nur nicht am Telefon.
      return res.json({
        ok: true, kunde: null,
        hinweis: `Der nächste wäre ${k.name}, aber seine Nummer ist nicht wählbar. `
          + "Öffne ihn in der Kundenliste und lass sie korrigieren.",
      });
    }

    res.json({
      ok: true,
      kunde: {
        personId: Number(k.person_id),
        name: String(k.name),
        nummer: tel.waehlbar,
        ref: k.ref ?? null,
        stufe: Number(k.priority_tier),
        grund: k.tier_reason ?? null,
      },
    });
  } catch (err) {
    console.error("[TELEFON] naechster:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** GET /telefon/richtlinie — Text und eigener Stand. */
router.get("/telefon/richtlinie", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const { zusageStand, zusageHash } = await import("../lib/fiaon-vertrieb-zusage");
    const { TELEFON_ZUSAGE_TEXT, TELEFON_ZUSAGE_VERSION, HINWEIS_VORGABE } =
      await import("../lib/fiaon-telefon-zusage");
    const stand = await zusageStand(req.agent!.id, "telefon", TELEFON_ZUSAGE_VERSION);
    res.json({
      ok: true, ...stand,
      text: TELEFON_ZUSAGE_TEXT,
      // Der Prüfwert belegt, dass der angezeigte Text derselbe ist, der
      // gespeichert wurde. Ohne ihn könnte man den Wortlaut später ändern
      // und behaupten, es sei immer so gewesen.
      pruefwert: zusageHash(TELEFON_ZUSAGE_TEXT).slice(0, 16),
      hinweisSatz: await hinweisSatz(),
      hinweisVorgabe: HINWEIS_VORGABE,
    });
  } catch (err) {
    console.error("[TELEFON] richtlinie:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** POST /telefon/richtlinie — annehmen. */
router.post("/telefon/richtlinie", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const { zusageSpeichern, istRoboterUnterschrift, zusageHash } =
      await import("../lib/fiaon-vertrieb-zusage");
    const { TELEFON_ZUSAGE_TEXT, TELEFON_ZUSAGE_VERSION } =
      await import("../lib/fiaon-telefon-zusage");

    const ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
    const ua = String(req.headers["user-agent"] || "");
    // Dieselbe Wand wie bei der Verpflichtungserklärung: Ein Rechtsnachweis,
    // den ein Skript erzeugen kann, ist keiner. Am 08.08.2026 hat ein
    // Browser-Test eine Erklärung echt angenommen.
    const roboter = istRoboterUnterschrift(ip || null, ua || null);
    if (roboter.roboter) {
      return res.status(403).json({ ok: false, error: `Annahme abgelehnt: ${roboter.grund}` });
    }
    if (String(req.body?.pruefwert || "") !== zusageHash(TELEFON_ZUSAGE_TEXT).slice(0, 16)) {
      return res.status(400).json({
        ok: false,
        error: "Der angezeigte Text passt nicht zur gespeicherten Fassung. Bitte die Seite neu laden.",
      });
    }
    // Der getippte Name ist Teil des Nachweises — wie bei der
    // Verpflichtungserklärung. Wer seinen Namen schreibt, hat gelesen.
    const getippt = String(req.body?.name || "").trim();
    if (getippt.length < 3) {
      return res.status(400).json({
        ok: false,
        error: "Bitte schreib deinen Namen in das Feld. Das ist die Unterschrift.",
      });
    }
    // ── VORHER→NACHHER (24.08.2026, Befund Justin) ────────────────────────
    // Vorher wurde das Ergebnis von zusageSpeichern IGNORIERT und immer
    // { ok: true } geantwortet. Lehnte die Speicherung ab (falscher Name,
    // Roboter-Wand …), schloss der Client die Tafel trotzdem – und das
    // nächste Wählen öffnete sie wieder: eine Endlosschleife ohne Erklärung.
    const ergebnis = await zusageSpeichern({
      agentId: req.agent!.id, agentName: req.agent!.name, bereich: "telefon",
      version: TELEFON_ZUSAGE_VERSION, sollVersion: TELEFON_ZUSAGE_VERSION,
      text: TELEFON_ZUSAGE_TEXT, nameGetippt: getippt,
      gelesen: req.body?.gelesen === true,
      ip: ip || null, userAgent: ua || null,
    });
    if (!ergebnis.ok) {
      return res.status(400).json({ ok: false, error: ergebnis.grund || "Annahme fehlgeschlagen." });
    }
    console.log(`[TELEFON] Richtlinie angenommen: ${req.agent!.name} (${TELEFON_ZUSAGE_VERSION})`);
    res.json({ ok: true });
  } catch (err) {
    console.error("[TELEFON] richtlinie annehmen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /telefon/:id/ohne-aufzeichnung — der Kunde hat widersprochen.
 *
 * Stoppt die laufende Twilio-Aufnahme SOFORT und vermerkt es am Anruf. Das
 * Gespräch läuft weiter — man legt nicht auf, weil jemand nicht aufgezeichnet
 * werden will.
 */
router.post("/telefon/:id/ohne-aufzeichnung", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const [c] = (await sqlPool`
      SELECT id, twilio_sid, agent_id FROM fiaon_calls WHERE id = ${id}
    `) as any[];
    if (!c) return res.status(404).json({ ok: false, error: "Anruf nicht gefunden." });
    if (Number(c.agent_id) !== req.agent!.id) {
      return res.status(403).json({ ok: false, error: "Das ist nicht dein Anruf." });
    }

    // Nachbesserung 27.09. (E-246): Der Vermerk steht ZUERST — bevor Twilio
    // gestoppt wird. Twilio schickt den Aufnahme-Rückruf, sobald die Aufnahme
    // stoppt; stand der Vermerk erst danach, lief die Nachbereitung schon los
    // (Produktion: 42 Anrufe mit Widerspruch auf 'fertig', median 51 s nach
    // dem Widerspruch). Ein schon geschriebenes Transkript oder eine
    // Zusammenfassung dieses Anrufs wird geleert.
    await sqlPool`
      UPDATE fiaon_calls
      SET ohne_aufzeichnung_am = COALESCE(ohne_aufzeichnung_am, NOW()),
          transkript_status = 'entfaellt',
          transkript_grund = 'Der Kunde hat der Aufzeichnung widersprochen.',
          transkript = NULL,
          zusammenfassung = NULL,
          updated_at = NOW()
      WHERE id = ${id}
    `;

    // Twilio anweisen, die Aufnahme zu beenden. Schlägt das fehl, bleibt der
    // Vermerk TROTZDEM gesetzt: Der Wille des Kunden ist festgehalten, auch
    // wenn die Technik gerade klemmt — und der Vermerk ist der Nachweis.
    let gestoppt = false;
    if (c.twilio_sid && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      const kopf = "Basic " + Buffer.from(
        `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
      ).toString("base64");
      const r = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}`
        + `/Calls/${c.twilio_sid}/Recordings.json`,
        { headers: { Authorization: kopf }, signal: AbortSignal.timeout(8000) },
      ).catch(() => null);
      const j = await r?.json().catch(() => null) as any;
      // 21.12.2026: Gestoppt wird unter /Calls/<Anruf>/Recordings/<Aufnahme>. Vorher ging der Aufruf an /Recordings/<Aufnahme> —
      // dort kann Twilio nur lesen und löschen; die Antwort wurde nicht geprüft, und es hieß trotzdem „beendet“.
      // `gestoppt` heißt jetzt: Es gab eine Aufnahme, und keine davon läuft noch (von Twilio bestätigt).
      const aufnahmen = (j?.recordings ?? []) as any[];
      let laeuftNoch = 0;
      for (const rec of aufnahmen) {
        if (["completed", "stopped", "absent", "failed"].includes(String(rec.status))) continue;
        const s = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}`
          + `/Calls/${c.twilio_sid}/Recordings/${rec.sid}.json`,
          {
            method: "POST", headers: { Authorization: kopf, "Content-Type": "application/x-www-form-urlencoded" },
            body: "Status=stopped", signal: AbortSignal.timeout(8000),
          },
        ).catch(() => null);
        if (!s?.ok) {
          laeuftNoch++;
          console.error(`[TELEFON] Aufnahme-Stopp nicht bestätigt (Anruf ${id}, HTTP ${s?.status ?? "keine Antwort"})`);
        }
      }
      gestoppt = !!r?.ok && aufnahmen.length > 0 && laeuftNoch === 0;
    }

    console.log(`[TELEFON] Aufnahme auf Kundenwunsch beendet (Anruf ${id}, Twilio ${gestoppt ? "gestoppt" : "nicht erreicht"})`);
    res.json({
      ok: true, gestoppt,
      meldung: gestoppt
        ? "Die Aufnahme ist beendet. Am Anruf steht, dass der Kunde widersprochen hat."
        : "Am Anruf steht, dass der Kunde widersprochen hat. Die Aufnahme läuft aber vielleicht noch — "
          + "tipp nochmal. Klappt es wieder nicht: auflegen, vom Handy zurückrufen und der Leitung Bescheid geben.",
    });
  } catch (err) {
    console.error("[TELEFON] ohne-aufzeichnung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * POST /admin/telefon/aufnahmen-aufraeumen — der Löschlauf von Hand.
 *
 * Ohne `--schreiben` gibt es nur die Vorschau. Ein Lauf, der beim ersten
 * Klick löscht, ist bei unumkehrbaren Vorgängen die falsche Voreinstellung.
 */
router.post("/admin/telefon/aufnahmen-aufraeumen", async (req: Request, res: Response) => {
  try {
    const erg = await aufnahmenAufraeumen(req.body?.schreiben !== true);
    res.json({ ok: true, ...erg });
  } catch (err) {
    console.error("[TELEFON] aufraeumen:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/** GET /admin/telefon/frist — die Frist lesen. POST — setzen. */
router.get("/admin/telefon/frist", async (_req: Request, res: Response) => {
  const { aufnahmenAufraeumen: lauf } = await import("../lib/fiaon-softphone");
  const vorschau = await lauf(true).catch(() => null);
  res.json({ ok: true, tage: await aufnahmeFrist(), faellig: vorschau?.faellig ?? 0 });
});

router.post("/admin/telefon/frist", async (req: Request, res: Response) => {
  const n = Number(req.body?.tage);
  if (!Number.isFinite(n) || n < 7 || n > 365) {
    return res.status(400).json({
      ok: false,
      error: "Die Frist muss zwischen 7 und 365 Tagen liegen. Unter 7 Tagen kann man keine "
        + "Beschwerde mehr prüfen; über 365 wäre es kein Ablauf, sondern ein Archiv.",
    });
  }
  await sqlPool`
    INSERT INTO fiaon_settings (key, value) VALUES ('aufnahme_frist_tage', ${String(Math.round(n))})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;
  res.json({ ok: true, tage: Math.round(n) });
});

// ═══════════════════════════════════════════════════════════════════════════
// DER TAGESLAUF
//
// Einmal am Tag löschen, was älter als die Frist ist. Über `tageslauf()`
// registriert — die eine Tür, die im Nicht-Produktionsbetrieb zu bleibt.
// Ein Löschlauf, der auf einem Entwicklungsrechner gegen die Produktion
// läuft, wäre unumkehrbarer Schaden.
// ═══════════════════════════════════════════════════════════════════════════
// 02.09.2026: Beim Umbau der Läufe übersehen. Ausgerechnet hier wiegt das
// schwer — es ist die DSGVO-Löschung. Scheitert sie, bleiben Aufnahmen über
// ihre Frist hinaus liegen, und die Historie meldete bisher trotzdem Erfolg.
tageslauf("aufnahmen-aufraeumen", async () => {
  const e = await aufnahmenAufraeumen(false);
  if (e.geloescht > 0 || e.fehler > 0) {
    console.log(`[TELEFON] Tageslauf: ${e.geloescht} Aufnahmen gelöscht (Frist ${e.frist} Tage), ${e.fehler} Fehler.`);
  }
  return e;
}, 24 * 60 * 60 * 1000);

// ═══════════════════════════════════════════════════════════════════════════
// TÄGLICH: GEHÖRT DER NAME ZUM GESPRÄCH?
//
// ── WARUM DAS EIN TAGESLAUF IST UND KEIN SKRIPT ZUM ERINNERN ──────────────
// Der Fehler „Anruf hängt an der falschen Person" war am 17.08.2026 behoben und
// am 19.08. wieder gemeldet — weil der Bestand nicht mitgeräumt war und niemand
// ihn messen konnte. AGENTS.md: „Wiederkehrende Bestandskorrekturen gehören in
// den Tageslauf, nicht als Skript zum Erinnern."
//
// Der Lauf KORRIGIERT nichts von selbst. Er ZÄHLT und meldet, wenn eine Zeile
// einen fremden Namen trägt, ohne die Marke „Zuordnung unklar" zu haben. Ein
// automatisches Umhängen wäre Raten — und ein geratener Anruf im Profil eines
// Menschen wird als Leistungsnachweis gelesen.
//
// Nur bei einem Fund gibt es eine Zeile im Log. Ein täglicher Lauf, der „0 in
// Ordnung" schreibt, erzeugt Rauschen, in dem echte Meldungen untergehen.
// ═══════════════════════════════════════════════════════════════════════════
// 02.09.2026: beim Umbau der Läufe übersehen — Fehler blieben unsichtbar.
tageslauf("anruf-zuordnung-pruefen", async () => {
  return await (async () => {
    const { NUMMER_PASST_SQL } = await import("../lib/fiaon-anruf-pruefung");
    const [r] = (await sqlPool.unsafe(`
      SELECT COUNT(*)::int AS offen,
             MIN(k.id) AS erster,
             MAX(k.beginn) AS juengster
        FROM fiaon_calls k
        LEFT JOIN fiaon_persons p ON p.id = k.person_id
       WHERE k.person_id IS NOT NULL
         AND (${NUMMER_PASST_SQL("k", "p")}) IS FALSE
         AND k.zuordnung_unklar_am IS NULL
    `)) as any[];
    const n = Number(r?.offen ?? 0);
    if (n === 0) return;
    console.warn(`[TELEFON] ${n} Anruf(e) tragen einen Namen, dessen Nummer nicht `
      + `die gewählte ist (ältester #${r.erster}, jüngster ${r.juengster}). `
      + "Beheben: npx tsx scripts/anruf-zuordnung-bereinigen.ts --schreiben");
  })();
}, 24 * 60 * 60 * 1000, { beimStartNach: 90_000 });

// ═══════════════════════════════════════════════════════════════════════════
// TÄGLICH: STIMMT UNSERE ZUORDNUNG MIT TWILIOS EIGENER AUFZEICHNUNG ÜBEREIN?
//
// Der Bestandslauf oben prüft nur in sich (Name ↔ Nummer in unserer Zeile).
// Der Kern von E-012 war aber eine VERTAUSCHTE SID: Unsere Zeile war in sich
// stimmig — nur gehörte die Aufnahme zu einem anderen Gespräch. Das sieht man
// ausschließlich bei Twilio: Der Kind-Leg des Anrufs (ParentCallSid) trägt die
// wirklich gewählte Nummer. Dieser Lauf holt sie für die Anrufe der letzten
// 48 Stunden und vergleicht die letzten 9 Ziffern mit unserer Zeile.
// Bei Abweichung: Marke „Zuordnung unklar" + Aufgabe in Justins Liste.
// KEINE automatische Korrektur — ein geratener Anruf in einer Kundenakte ist
// schlimmer als eine offene Frage.
// ═══════════════════════════════════════════════════════════════════════════
// 02.09.2026: beim Umbau der Läufe übersehen — Fehler blieben unsichtbar.
tageslauf("anruf-twilio-abgleich", async () => {
  return await (async () => {
    const acc = process.env.TWILIO_ACCOUNT_SID || "", tok = process.env.TWILIO_AUTH_TOKEN || "";
    if (!acc || !tok) return;
    const auth = "Basic " + Buffer.from(`${acc}:${tok}`).toString("base64");
    // Merkzettel statt neuer Spalte: bis zu welcher Anruf-Kennung wurde schon
    // abgeglichen? (Eine ALTER-TABLE-Spalte wäre schöner, aber der Lauf soll
    // auch ohne Schema-Änderung sicher sein.)
    const { getSettings, setSetting } = await import("./fiaon-agent");
    const abId = Number((await getSettings()).telefon_abgleich_bis_id) || 0;
    const rows = (await sqlPool`
      SELECT id, twilio_sid, nummer FROM fiaon_calls
      WHERE twilio_sid IS NOT NULL AND nummer IS NOT NULL
        AND beginn > NOW() - INTERVAL '48 hours'
        AND id > ${abId}
        AND zuordnung_unklar_am IS NULL
      ORDER BY id ASC LIMIT 400
    `) as any[];
    let falsch = 0, geprueft = 0;
    for (const r of rows) {
      try {
        const kinder = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${acc}/Calls.json?ParentCallSid=${encodeURIComponent(r.twilio_sid)}&PageSize=5`,
          { headers: { Authorization: auth } },
        ).then((x) => (x.ok ? x.json() : null)).catch(() => null);
        const gewaehlt: string[] = ((kinder as any)?.calls ?? []).map((c: any) => String(c.to || "").replace(/\D/g, "").slice(-9)).filter(Boolean);
        geprueft++;
        const unsere = String(r.nummer).replace(/\D/g, "").slice(-9);
        if (gewaehlt.length && unsere && !gewaehlt.includes(unsere)) {
          falsch++;
          await sqlPool`
            UPDATE fiaon_calls SET zuordnung_unklar_am = NOW(),
              zuordnung_unklar_grund = ${`twilio-abgleich: Twilio wählte ${gewaehlt.join("/")}, Zeile trägt …${unsere}`},
              updated_at = NOW() WHERE id = ${r.id}
          `;
        }
        await setSetting("telefon_abgleich_bis_id", String(r.id));
        await new Promise((x) => setTimeout(x, 150)); // Twilio-Ratenlimit schonen
      } catch { /* nächster */ }
    }
    // E-397 (19.10.2026): EINE Zeile in der Alarm-Tafel (vorher ein Auftrag je Lauf ohne Schlüssel, 35 gleiche offen
    // am 19.10.). Findet ein Lauf keine neue Abweichung, ist der Alarm vorbei — die alten Aufträge schließen mit.
    const { alarmMelden, alarmVorbei } = await import("../lib/fiaon-system-alarme");
    if (falsch > 0) {
      console.warn(`[TELEFON] Twilio-Abgleich: ${falsch} von ${geprueft} Anrufen passen NICHT zu Twilios Aufzeichnung — als „Zuordnung unklar" markiert.`);
      await alarmMelden("telefon:abgleich", {
        quelle: "telefon-abgleich", stufe: "gelb", titel: "Telefon: Zuordnungs-Abgleich meldet Abweichungen", link: "/chef/s/team",
        text: `${falsch} Anruf(e) der letzten 48 Stunden tragen eine andere Nummer als Twilios eigene Aufzeichnung. In der Team-Zentrale unter „Zuordnung prüfen" ansehen.`,
      });
    } else if (geprueft > 0) {
      await alarmVorbei("telefon:abgleich", `Abgleich ohne neue Abweichung (${geprueft} Anrufe geprüft)`, sqlPool,
        { auftraege: { quelle: "telefon-abgleich", schluesselWie: null } });
    }
  })();
}, 24 * 60 * 60 * 1000, { beimStartNach: 10 * 60_000 });

// ═══════════════════════════════════════════════════════════════════════════
// E-585: DER GUTHABEN-WÄCHTER
// Am 17.12.2026 lagen 14 $ auf dem Twilio-Konto — im vollen Betrieb nach zwei,
// drei Tagen leer, und dann stehen Hotline und Telefon still. Jede Stunde wird
// das Guthaben gelesen (nur GET); unter der Schwelle steht eine rote Zeile in
// der Alarm-Tafel (Chefbüro), solange es niedrig bleibt.
// ═══════════════════════════════════════════════════════════════════════════
export const GUTHABEN_SCHWELLE_USD = 30;
tageslauf("telefon-guthaben", async () => {
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !tok) return false;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Balance.json`, {
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64") },
  });
  if (!r.ok) throw new Error(`Twilio-Guthaben nicht lesbar (HTTP ${r.status})`);
  const j = (await r.json()) as any;
  const betrag = Number(j?.balance);
  if (!Number.isFinite(betrag) || betrag >= GUTHABEN_SCHWELLE_USD) return false;
  const { alarmMelden } = await import("../lib/fiaon-system-alarme");
  await alarmMelden("telefon:guthaben", {
    quelle: "telefon", stufe: "rot", titel: "Telefon: Twilio-Guthaben niedrig", link: "/chef",
    text: `Auf dem Twilio-Konto liegen nur noch ${betrag.toFixed(2)} ${String(j?.currency || "USD")}. `
      + "Bei 0 stehen Hotline und Telefon still. Bitte bei Twilio aufladen oder Auto-Aufladen einschalten (Twilio Console › Billing).",
    endetNachStunden: 3,
  });
  return true;
}, 60 * 60_000, { beimStartNach: 3 * 60_000 });

// ═══════════════════════════════════════════════════════════════════════════
// E-585: DER HOTLINE-WÄCHTER — jede Stunde, ohne Kosten, ohne Anruf
// Prüft, was die Hotline braucht, bevor ein Kunde es merkt:
//   1. das Twilio-Konto ist aktiv,
//   2. die Hotline-Nummer gehört uns, zeigt auf /telefon/eingehend und hat den
//      Notfall-Weg (voice_fallback_url) und die Status-Rückmeldung,
//   3. unsere eigene Adresse /telefon/eingehend antwortet mit der Ansage
//      (Prüfanrufer HOTLINE_PRUEFANRUFER — kein Protokoll, kein Klingeln),
//   4. die Ansage-Dateien kommen als Ton (nicht als Webseite).
// Fehlt etwas: rote Zeile in der Alarm-Tafel mit den Gründen.
// ═══════════════════════════════════════════════════════════════════════════
tageslauf("hotline-waechter", async () => {
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  const hotline = String(process.env.TWILIO_CALLER_ID || "").trim();
  if (!sid || !tok || !/^\+[1-9]\d{6,15}$/.test(hotline)) return false;
  const auth = { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64") };
  const gruende: string[] = [];
  const konto = (await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}.json`, { headers: auth }).then((r) => r.json()).catch(() => null)) as any;
  if (konto?.status !== "active") gruende.push(`Twilio-Konto nicht aktiv (${konto?.status ?? "nicht lesbar"})`);
  // E-585 Nachtrag 5: JEDE Hotline aus FIAON_HOTLINES (DE, USA, …) — nicht nur die Absendernummer.
  const { FIAON_HOTLINES } = await import("@shared/fiaon-firma");
  const nummern = Array.from(new Set([hotline, ...FIAON_HOTLINES.map((h) => h.tel)]));
  for (const nummer of nummern) {
    const nr = (await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(nummer)}`, { headers: auth })
      .then((r) => r.json()).catch(() => null)) as any;
    const n = nr?.incoming_phone_numbers?.[0];
    if (!n) { gruende.push(`Hotline-Nummer ${nummer} nicht im Twilio-Konto`); continue; }
    if (n.trunk_sid) gruende.push(`${nummer}: hängt an einem SIP-Trunk (eingehend besetzt)`);
    if (!/\/api\/fiaon\/telefon\/eingehend$/.test(String(n.voice_url || ""))) gruende.push(`${nummer} zeigt nicht auf /telefon/eingehend`);
    if (!n.voice_fallback_url || /fiaon\.com/.test(String(n.voice_fallback_url))) gruende.push(`${nummer}: kein Notfall-Weg bei Twilio (voice_fallback_url fehlt oder zeigt auf unseren eigenen Server)`);
    if (!n.status_callback) gruende.push(`${nummer}: keine Status-Rückmeldung (verpasste Anrufe ohne Aufgabe)`);
  }
  const { HOTLINE_PRUEFANRUFER } = await import("../lib/fiaon-hotline");
  const antwort = await fetch(absoluteUrl("/api/fiaon/telefon/eingehend"), {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ From: HOTLINE_PRUEFANRUFER, To: hotline, CallSid: "" }).toString(),
  }).then((r) => r.text()).catch(() => "");
  if (!/\/ton\/begruessung_de\.wav/.test(antwort)) gruende.push("/telefon/eingehend antwortet ohne Ansage");
  for (const datei of ["begruessung_de", "begruessung_en", "mailbox_de", "sprachwahl", "hinweis_de", "warten_de_1", "warten_de_3", "warten_en_1"]) {
    const r = await fetch(absoluteUrl(`/ton/${datei}.wav`), { method: "HEAD" }).catch(() => null);
    if (!r?.ok || !/audio/.test(String(r.headers.get("content-type") || ""))) gruende.push(`Ansage ${datei}.wav nicht als Ton erreichbar (${r?.status ?? "keine Antwort"})`);
  }
  if (!gruende.length) return false;
  const { alarmMelden } = await import("../lib/fiaon-system-alarme");
  await alarmMelden("telefon:hotline", {
    quelle: "telefon", stufe: "rot", titel: "Hotline: etwas fehlt", link: "/chef",
    text: gruende.join(" · "), endetNachStunden: 3,
  });
  return true;
}, 60 * 60_000, { beimStartNach: 5 * 60_000 });

// ═══════════════════════════════════════════════════════════════════════════
// E-585 NACHTRAG 5 (18.12.2026): EINMAL-HINWEIS IM PORTAL ALLER KLIENTEN
// Justin: „eine Mail an alle Klienten, dass sie uns unter der Nummer nun erreichen.“ Hausregel (immer synchron):
// erst Portal, dann Mail. Der Lauf schreibt EINMAL je laufendem Mandat einen sichtbaren Satz in den Verlauf — das
// Fenster „Neu für Sie“ zeigt ihn; die Mara-Mails liegen als Entwürfe (Justin sendet). Sperre in fiaon_settings:
// erst setzen, dann schreiben — nie doppelt, auch nicht nach einem Neustart.
// Wer: Mandate „gestartet“, dazu „offen“ ab November (ältere „offen“ sind liegengebliebene Anfragen), keine Tests.
// ═══════════════════════════════════════════════════════════════════════════
tageslauf("hotline-klienten-info", async () => {
  const KEY = "hotline_klienten_info_e585";
  const [schon] = (await sqlPool`SELECT 1 FROM fiaon_settings WHERE key = ${KEY}`) as any[];
  if (schon) return false;
  // Erst schreiben, wenn JEDE genannte Nummer bei Twilio wirklich auf die Hotline zeigt — sonst nächste Stunde wieder.
  const { FIAON_HOTLINES: alle } = await import("@shared/fiaon-firma");
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !tok) return false;
  const auth = { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64") };
  for (const h of alle) {
    const j = (await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(h.tel)}`, { headers: auth })
      .then((r) => r.json()).catch(() => null)) as any;
    const n = j?.incoming_phone_numbers?.[0];
    if (!n || n.trunk_sid || !/\/api\/fiaon\/telefon\/eingehend$/.test(String(n.voice_url || ""))) {
      console.warn(`[HOTLINE] Klienten-Hinweis wartet: ${h.anzeige} ist noch keine fertige Hotline.`);
      return false;
    }
  }
  const [frei] = (await sqlPool`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${KEY}, ${new Date().toISOString()}, NOW())
    ON CONFLICT (key) DO NOTHING RETURNING key
  `) as any[];
  if (!frei) return false;
  const { FIAON_HOTLINES } = await import("@shared/fiaon-firma");
  const liste = FIAON_HOTLINES.map((h) => `${h.landDe} ${h.anzeige}`).join(" · ");
  const satz = `Sie erreichen uns jetzt auch telefonisch: ${liste}. Ihr Berater nimmt sich gern Zeit für Sie — außerhalb unserer Zeiten nimmt unsere Mailbox Ihre Nachricht entgegen, und wir rufen Sie zurück.`;
  const refs = (await sqlPool`
    SELECT g.ref FROM fiaon_global_auftraege g
      LEFT JOIN fiaon_applications a ON a.ref = g.ref
     WHERE g.ist_test_am IS NULL AND a.archived_at IS NULL
       AND (g.status = 'gestartet' OR (g.status = 'offen' AND g.created_at >= '2026-11-01'))
  `) as any[];
  const { verlaufSchreiben } = await import("../lib/fiaon-global-bereich");
  let n = 0;
  for (const r of refs) if (await verlaufSchreiben(String(r.ref), { art: "notiz", text: satz, sichtbar: true, von: "fiaon" })) n++;
  await sqlPool`UPDATE fiaon_settings SET value = ${`${new Date().toISOString()} · ${n} Mandate`}, updated_at = NOW() WHERE key = ${KEY}`;
  console.log(`[HOTLINE] Klienten-Hinweis im Portal: ${n} Mandate`);
  return n > 0;
}, 60 * 60_000, { beimStartNach: 4 * 60_000 });

// ═══════════════════════════════════════════════════════════════════════════
// E-585 NACHTRAG 7 (18.12.2026): LONDON-HOTLINE FERTIG MACHEN, SOBALD TWILIO FREIGIBT
// Justin: „Reich das für London ein und schau, dass London fertig wird — als LTD eine der wichtigsten Sachen.“
// Twilio verlangt für UK-Ortsnummern einen geprüften Firmennachweis (Regulatory Bundle, eingereicht 18.12.).
// Dieser Lauf schaut stündlich nach: freigegeben → die Wunschnummer (sonst die erste freie Londoner Nummer)
// kaufen und wie die 089 einstellen (Hotline, Notfall-Weg, Status) → gelbe Zeile in der Alarm-Tafel, damit die
// Nummer in FIAON_HOTLINES (Website, Portal, Mails) eingetragen wird. Abgelehnt → rote Zeile mit Grund.
// ENV: TWILIO_LONDON_BUNDLE, TWILIO_LONDON_ADRESSE, TWILIO_LONDON_WUNSCH (optional). Hat das Konto schon eine
// +44-Nummer, tut der Lauf nichts mehr.
// ═══════════════════════════════════════════════════════════════════════════
tageslauf("london-hotline", async () => {
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  const bundle = String(process.env.TWILIO_LONDON_BUNDLE || "").trim();
  const adresse = String(process.env.TWILIO_LONDON_ADRESSE || "").trim();
  const hotline = String(process.env.TWILIO_CALLER_ID || "").trim();
  if (!sid || !tok || !/^BU[0-9a-f]{32}$/.test(bundle) || !/^AD[0-9a-f]{32}$/.test(adresse) || !hotline) return false;
  const auth = "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64");
  const api = async (url: string, body?: Record<string, string>) => {
    const r = await fetch(url, { method: body ? "POST" : "GET", headers: { Authorization: auth, ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) }, body: body ? new URLSearchParams(body).toString() : undefined });
    return { status: r.status, j: (await r.json().catch(() => ({}))) as any };
  };
  const basis = `https://api.twilio.com/2010-04-01/Accounts/${sid}`;
  const eigene = await api(`${basis}/IncomingPhoneNumbers.json?PageSize=50`);
  if ((eigene.j.incoming_phone_numbers ?? []).some((n: any) => String(n.phone_number).startsWith("+44"))) return false;
  const { alarmMelden } = await import("../lib/fiaon-system-alarme");
  const b = await api(`https://numbers.twilio.com/v2/RegulatoryCompliance/Bundles/${bundle}`);
  const stand = String(b.j.status || "");
  if (stand === "twilio-rejected") {
    await alarmMelden("telefon:london", { quelle: "telefon", stufe: "rot", titel: "London-Hotline: Twilio hat den Firmennachweis abgelehnt", link: "/chef",
      text: `Bundle ${bundle} abgelehnt${b.j.failure_reason ? `: ${b.j.failure_reason}` : ""}. Angaben prüfen und neu einreichen (E-585).`, endetNachStunden: 48 });
    return true;
  }
  if (stand !== "twilio-approved") return false;
  // Freigegeben: Nummer kaufen — Wunschnummer, sonst die erste freie Londoner Ortsnummer.
  const wunsch = String(process.env.TWILIO_LONDON_WUNSCH || "+442045382727").trim();
  const frei = await api(`${basis}/AvailablePhoneNumbers/GB/Local.json?Contains=${encodeURIComponent(wunsch)}&VoiceEnabled=true`);
  let nummer = String(frei.j.available_phone_numbers?.[0]?.phone_number || "");
  if (!nummer) {
    const andere = await api(`${basis}/AvailablePhoneNumbers/GB/Local.json?Contains=${encodeURIComponent("+4420")}&VoiceEnabled=true&PageSize=5`);
    nummer = String(andere.j.available_phone_numbers?.[0]?.phone_number || "");
  }
  if (!nummer) {
    await alarmMelden("telefon:london", { quelle: "telefon", stufe: "gelb", titel: "London-Hotline: Nachweis freigegeben, aber keine Londoner Nummer frei", link: "/chef", text: "Später erneut — der Lauf versucht es stündlich.", endetNachStunden: 6 });
    return false;
  }
  const de = (await api(`${basis}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(hotline)}`)).j.incoming_phone_numbers?.[0];
  if (!de?.voice_url) return false;
  const kauf = await api(`${basis}/IncomingPhoneNumbers.json`, {
    PhoneNumber: nummer, BundleSid: bundle, AddressSid: adresse, FriendlyName: "FIAON Hotline London (E-585)",
    VoiceUrl: de.voice_url, VoiceMethod: "POST", VoiceFallbackUrl: de.voice_fallback_url || "", VoiceFallbackMethod: "POST",
    StatusCallback: de.status_callback || "", StatusCallbackMethod: "POST",
  });
  if (kauf.status >= 300) {
    await alarmMelden("telefon:london", { quelle: "telefon", stufe: "rot", titel: "London-Hotline: Kauf gescheitert", link: "/chef",
      text: `Twilio ${kauf.status}: ${String(kauf.j.message || "").slice(0, 300)} (Nummer ${nummer}, E-585).`, endetNachStunden: 24 });
    return true;
  }
  console.log(`[HOTLINE] London-Hotline gekauft: ${nummer}`);
  await alarmMelden("telefon:london", { quelle: "telefon", stufe: "gelb", titel: `London-Hotline ist da: ${nummer}`, link: "/chef",
    text: `Twilio hat den Firmennachweis freigegeben; ${nummer} ist gekauft und klingelt wie die 089 (englische Ansage, Sprachwahl, Warteschleife). Jetzt in FIAON_HOTLINES (shared/fiaon-firma.ts) eintragen und \`npx tsx scripts/seo-fragen-erzeugen.ts\` — dann steht sie überall (E-585).`, endetNachStunden: 168 });
  return true;
}, 60 * 60_000, { beimStartNach: 6 * 60_000 });

export default router;
