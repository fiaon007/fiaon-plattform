// ═══════════════════════════════════════════════════════════════════════════
// VERSANDPROTOKOLL — was rausging, was nicht, und warum nicht
//
// DAS PROBLEM, DAS DAS LÖST
// Der Make-Webhook ist ein `fetch` mit `.catch(() => {})`. Das ist richtig so:
// Eine Mail, die nicht rausgeht, darf keinen Antrag und kein Kontakt-Ergebnis
// scheitern lassen. Aber bisher war die Folge, dass ein nicht gesendeter
// Terminlink NIRGENDS auftauchte — nicht in der Akte, nicht in einer Liste.
// Der Agent sieht „Terminlink versandt" auf der Karte und ruft nicht mehr an,
// während der Kunde nie etwas bekommen hat.
//
// Deshalb wird jeder automatische Versand hier protokolliert, bevor und
// nachdem er versucht wurde. Drei Ausgänge, alle sichtbar:
//   versandt        Make hat angenommen.
//   fehlgeschlagen  Make war nicht erreichbar oder hat abgelehnt (mit Grund).
//   uebersprungen   Es gab nichts zu senden (keine E-Mail hinterlegt).
//
// Die Tabelle ist bewusst schmal (siehe Migration 041). Erweiterbar heißt:
// neue Spalten neben `payload`, keine zweite Tabelle.
// ═══════════════════════════════════════════════════════════════════════════

import { sqlPool } from "./db-pool";
import { sendMakeWebhookMitGrund, type MakeEventType, type MakeWebhookPayload } from "../make-webhook";

type Lauf = typeof sqlPool;

export type VersandStatus = "versandt" | "fehlgeschlagen" | "ausstehend" | "uebersprungen";

export interface VersandErgebnis {
  status: VersandStatus;
  grund: string | null;
  /** 18.09.2026: Hinweis an den Mitarbeiter auch bei Erfolg (z. B. Adresse zuletzt gesperrt). */
  hinweis?: string | null;
}

/**
 * Schreibt eine Zeile ins Versandprotokoll. Wirft NIE — ein Protokoll, das den
 * protokollierten Vorgang zum Scheitern bringt, ist schlimmer als keines.
 */
/**
 * Geheimnisse gehören nicht ins Protokoll (06.09.2026): Der Anmelde-Link trägt ein
 * einmaliges Token — im Klartext in fiaon_mail_log wäre die Hash-Speicherung in
 * fiaon_login_links wertlos. Schlüssel mit Token-Charakter werden vor dem Schreiben verborgen.
 */
export function payloadSchwaerzen(p: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(p)) {
    const v = p[k];
    const geheimerSchluessel = /(^login_link_url$)|(_token$)|(^token$)|(unterschrift_url)|(^passwort_link$)/i.test(k);
    // 06.09.2026: Der Setz-Link aus „Zugang retten“ reist als login_url mit Signatur — ebenfalls ein Einmal-Schlüssel.
    // E-IT-D (08.10.2026, 4c): der Upload-Link ohne Anmeldung (/unterlagen/<id>.<ablauf>.<signatur>) — wer ihn hat, kann hochladen.
    // E-487 (09.11.2026): der persönliche Vorsorge-Link (/vorsorge/… und seit E-617 /gespraech/<id>.<ablauf>.<signatur>) — wer ihn hat, bucht im Namen des Kunden.
    const geheimerWert = typeof v === "string" && (/[?&]sig=/.test(v) || /\/unterlagen\/\d+\.\d+\.[A-Za-z0-9_-]{16,}/.test(v)
      || /\/(?:vorsorge|gespraech)\/\d+\.\d+\.[0-9a-f]{16,}/.test(v));
    out[k] = geheimerSchluessel || geheimerWert ? "[verborgen]" : v;
  }
  return out;
}

export async function mailProtokoll(
  eintrag: {
    event: string;
    personId?: number | null;
    empfaenger?: string | null;
    status: VersandStatus;
    grund?: string | null;
    payload?: Record<string, unknown> | null;
    ausgeloestVon?: string | null;
    ausgeloestAgentId?: number | null;
    /** Beim Direktversand: die Annahme-Kennung von Brevo. */
    brevoMessageId?: string | null;
  },
  lauf: Lauf = sqlPool,
): Promise<void> {
  try {
    await lauf`
      INSERT INTO fiaon_mail_log (event, person_id, empfaenger, status, grund, payload,
                                  ausgeloest_von, ausgeloest_agent_id, brevo_message_id)
      VALUES (${eintrag.event}, ${eintrag.personId ?? null}, ${eintrag.empfaenger ?? null},
              ${eintrag.status}, ${eintrag.grund ?? null},
              ${eintrag.payload ? JSON.stringify(payloadSchwaerzen(eintrag.payload)) : null}::jsonb,
              ${eintrag.ausgeloestVon ?? null}, ${eintrag.ausgeloestAgentId ?? null},
              ${eintrag.brevoMessageId ?? null})
    `;
  } catch (err) {
    console.error("[MAIL-LOG] konnte nicht protokollieren:", err instanceof Error ? err.message : err);
  }
}

/**
 * Versendet ein Make-Event UND protokolliert es. Der eine Weg, den jede
 * Automatik dieses Pakets nimmt.
 *
 * Wirft nie. Fehlt die Make-Route noch (das ist beim Einführen neuer Events
 * der Normalfall), steht danach „fehlgeschlagen" mit Grund im Protokoll und
 * im Kundenverlauf — der Vorgang selbst läuft weiter.
 */
export async function versendenUndProtokollieren(
  event: MakeEventType,
  payload: MakeWebhookPayload,
  opts: {
    personId?: number | null; verlaufRef?: string | null; verlaufText?: string | null;
    /**
     * Läuft der Aufruf in einer Transaktion, MUSS sie hier durchgereicht
     * werden. Sonst schreibt das Protokoll am Vorgang vorbei — im Prüfstand
     * überlebten dadurch fünf Zeilen den Rollback, und in einer echten
     * Transaktion, die scheitert, stünde „versandt" für etwas, das nie
     * stattgefunden hat.
     */
    lauf?: Lauf;
    /** Wer den Versand von Hand ausgelöst hat. Leer heißt: eine Automatik. */
    ausgeloestVon?: string | null;
    ausgeloestAgentId?: number | null;
  } = {},
): Promise<VersandErgebnis> {
  const lauf = opts.lauf ?? sqlPool;
  if (!payload.email) {
    await mailProtokoll({
      event, personId: opts.personId, empfaenger: null,
      status: "uebersprungen", grund: "Keine E-Mail-Adresse hinterlegt",
      payload: payload as Record<string, unknown>,
      ausgeloestVon: opts.ausgeloestVon, ausgeloestAgentId: opts.ausgeloestAgentId,
    }, lauf);
    return { status: "uebersprungen", grund: "Keine E-Mail-Adresse hinterlegt" };
  }

  let status: VersandStatus = "fehlgeschlagen";
  let grund: string | null = null;
  let brevoMessageId: string | null = null;
  let hinweis: string | null = null;
  // 18.09.2026: Der Hinweis des Motors bei ERFOLG („Platzhalter ohne Wert: …",
  // „ohne Knopf …"). Er kam als `versand.grund` zurück und wurde hier mit
  // `grund = null` weggeworfen — die Protokollzeile des Handversands sagte nie,
  // dass etwas fehlte, während derselbe Hinweis bei der Automatik (Protokoll
  // in make-webhook.ts) dastand. Jetzt steht er im Protokoll UND geht als
  // `hinweis` an den Mitarbeiter; `grund` im Ergebnis bleibt der Fehlergrund.
  let motorHinweis: string | null = null;
  try {
    // Marke setzen: Der Webhook protokolliert seit dem 09.08.2026 selbst
    // (make-webhook.ts). Hier schreiben wir aber gleich einen vollständigeren
    // Eintrag — mit Person, Auslöser und Verlaufsbezug. Ohne die Marke stünde
    // jede Mail aus dem Versandzentrum zweimal im Protokoll.
    const { protokolliertSelbst } = await import("../make-webhook");
    protokolliertSelbst.add(event);
    try {
      // E-168: Von Hand ausgelöst (ausgeloestVon) heißt manuell — der Mensch steht über der Automatik.
      const versand = await sendMakeWebhookMitGrund(event, payload, { manuell: !!opts.ausgeloestVon });
      status = versand.ok ? "versandt" : "fehlgeschlagen";
      grund = versand.ok ? null : (versand.grund ?? "unbekannt");
      motorHinweis = versand.ok ? (versand.grund ?? null) : null;
      hinweis = [motorHinweis, versand.hinweis].filter(Boolean).join(" · ") || null;
      brevoMessageId = versand.brevoMessageId ?? null;
    } finally {
      protokolliertSelbst.delete(event);
    }
  } catch (err) {
    // sendMakeWebhookMitGrund fängt eigentlich alles selbst ab. Dieser Block
    // ist die Zusicherung, dass ein neuer Fehlerweg dort hier nicht durchschlägt.
    grund = err instanceof Error ? err.message : String(err);
  }

  // E-168: Die Ruhe der Frequenzbremse ist kein neuer Vorgang — der erste Versuch steht
  // schon im Protokoll. Kein zweiter Eintrag, kein zweites „FEHLGESCHLAGEN" im Verlauf.
  if (grund && grund.startsWith("Frequenzbremse-Ruhe")) return { status, grund, hinweis };
  await mailProtokoll({
    event, personId: opts.personId, empfaenger: String(payload.email),
    status, grund: status === "versandt" ? motorHinweis : grund, payload: payload as Record<string, unknown>,
    ausgeloestVon: opts.ausgeloestVon, ausgeloestAgentId: opts.ausgeloestAgentId,
    brevoMessageId,
  }, lauf);

  // In den Kundenverlauf, damit der Agent es dort sieht, wo er ohnehin liest.
  if (opts.verlaufRef && opts.verlaufText) {
    const text = status === "versandt"
      ? opts.verlaufText
      : `${opts.verlaufText} — VERSAND FEHLGESCHLAGEN (${grund ?? "unbekannt"}). Der Kunde hat nichts erhalten.`;
    await lauf`
      INSERT INTO fiaon_contact_log (ref, agent_id, agent_name, type, note, created_at)
      VALUES (${opts.verlaufRef}, NULL, 'System', 'system', ${text}, NOW())
    `.catch((e) => console.error(
      // Ein verschluckter Fehler hier heißt: Die Mail ging raus (oder eben nicht),
      // und im Verlauf steht davon nichts. Genau das erlebt ein Agent als
      // „ich habe gedrückt und sehe keine Spur". (Der Kommentar stand bis 23.08.2026
      // IM SQL-Text und erzeugte „syntax error at or near //" — kein Verlaufseintrag.)
      `[MAIL-LOG] Verlaufseintrag ${opts.verlaufRef} nicht geschrieben:`, e));
  }

  return { status, grund, hinweis };
}
