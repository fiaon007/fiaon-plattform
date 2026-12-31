// ═══════════════════════════════════════════════════════════════════════════
// FIRMENANGEBOT (E-301): KEINE AUTOMATISCHE MAIL AN DIE KUNDIN (Justin, 07.10.2026)
//
// „Link nur an Justin, KEINE automatische Mail an die Kundin.“ Vertrag, Rechnungen, Termine und Fristen schickt
// bzw. nennt der Ansprechpartner von Hand — er bekommt dafür je Vorgang eine Aufgabe.
//
// ── WO ES GILT ────────────────────────────────────────────────────────────
// An den Quellen ist die Automatik abgeschaltet (Zahlungstakt: nur die Aufgabe am zehnten Tag; Bestätigung des
// Individualangebots: nie für Firmen; Terminerinnerung des Startgesprächs: ab der Buchung erledigt). Dazu zwei
// Wände an den Türen, durch die jede Kundenmail geht — für alles, was künftig dazukommt oder übersehen wurde:
//   · server/make-webhook.ts sendMakeWebhookMitGrund (Make/Brevo-Ereignisse: Termine, Zahlungspost, Vorlagen)
//   · server/lib/fiaon-global-auftrag.ts globalMailSenden (Global-Mails direkt über den Motor: Start, Etappe,
//     Fristen des Pflichtenkalenders, Zahlungserinnerung, Startgespräch …)
// Frei bleibt, was ein MENSCH auslöst (Handversand, Knopf mit Namen), und was die Kundin selbst anfordert
// (global_zugang: „Link zu Mein Auftrag schicken“, gedrosselt).
//
// Erkannt wird die Kundin an der ADRESSE (Firmenangebot offen, abgelaufen oder angenommen; Firmenakte mit
// angebot_id eines Firmenangebots) und an der AKTE (bestaetigungen.firmenangebot = true). Bei einer Störung der
// Abfrage lassen die Wände durch wie die übrigen Wände an diesen Türen — und schreiben es ins Log.
// ═══════════════════════════════════════════════════════════════════════════
import { KONTO_MAILS } from "@shared/fiaon-global-konto";
import { KUNDENDATEN_AN_MITARBEITER } from "./fiaon-gesperrt-mail";
// Die Datenbank wird erst in der Abfrage geladen — istFirmenAkte und globalAutomatik bleiben rein (Prüfstände ohne DB,
// der Zahlungstakt importiert diese Datei).

export const FIRMA_KEINE_AUTOMATIK = "Firmenangebot (E-301): keine automatische Mail an die Kundin — Vertrag, Rechnungen, Termine und Fristen schickt der Ansprechpartner von Hand.";
/**
 * Mails, die die Kundin selbst anfordert — sie bleiben frei.
 *
 * E-423 (22.10.2026, persönlicher Zugang): AUSDRÜCKLICH AUSGENOMMEN sind auch die drei Mails des Zugangs
 * (KONTO_MAILS in shared/fiaon-global-konto.ts): der Anmeldecode und der Link „Passwort vergessen“ (beide fordert sie
 * selbst an, ohne sie kommt sie nicht in ihren Bereich) und die Einladung „Zugang einrichten“ nach IHRER Annahme
 * (Justin: „Sobald ein Kunde einen Vertrag angenommen hat, soll er sein Passwort erstellen“). Transaktional, keine
 * Werbung, keine Erinnerung — sie müssen IMMER ankommen. scripts/pruef-global-login.ts hält diese Ausnahme fest.
 */
export const FIRMA_ANGEFORDERT: ReadonlySet<string> = new Set(["global_zugang", ...KONTO_MAILS]);

/** Löst eine Automatik die Global-Mail aus? Leer, „System …“ und „Tageslauf …“ = Automatik; ein Name = ein Mensch. */
export function globalAutomatik(ausgeloestVon: string | null | undefined): boolean {
  const v = String(ausgeloestVon ?? "").trim();
  return !v || /^(System|Tageslauf)\b/i.test(v);
}

/** Trägt die Akte das Merkmal des Firmenangebots (bestaetigungen.firmenangebot = true)? Rein. */
export function istFirmenAkte(akte: { bestaetigungen?: unknown } | null | undefined): boolean {
  let b: unknown = akte?.bestaetigungen;
  for (let i = 0; i < 2 && typeof b === "string"; i++) { try { b = JSON.parse(b); } catch { return false; } }
  return !!b && typeof b === "object" && (b as Record<string, unknown>).firmenangebot === true;
}

/** Gehört die Adresse der Kundin eines Firmenangebots (offen, abgelaufen, angenommen) oder einer Firmenakte? */
// E-540: auch ein eingereichter Kapital-Auftrag (Prüfvorbehalt) und einer, der danach abgelehnt wurde oder verfallen ist
// (zurueckgezogen mit Prüfvermerk) — während und nach der Prüfung schweigen Mara und die Automatik. „strpos“ ohne Anführungszeichen
// trifft auch schalter als JSON-Text (E-238). Die Pflichtmails der Prüfung gehen über freitextSenden an der Wand vorbei.
// E-550 (07.12.2026): ebenso nach einer Anfrage (Prüfung vor dem Auftrag), deren Angebot geschlossen ist (zurueckgezogen mit pruefAnfrage).
// E-695 (31.12.2026): `ohne` nimmt genau diese Seiten aus. Nur der Lead-Weg nutzt es, für die eigene, noch offene Prüfungsseite eines Leads
// (eigeneOffeneSeiten). Alles andere zur selben Adresse hält die Wand weiter an.
export async function firmaKundinAdresse(email: string, ohne: readonly number[] = []): Promise<boolean> {
  const a = String(email || "").trim().toLowerCase();
  if (!a || !process.env.DATABASE_URL) return false;
  const { sqlPool } = await import("./db-pool");
  const [t] = (await sqlPool`SELECT to_regclass('public.fiaon_global_angebote') AS angebote, to_regclass('public.fiaon_global_auftraege') AS akten`) as any[];
  if (!t?.angebote) return false;
  const [x] = (await sqlPool`
    SELECT 1 AS treffer FROM fiaon_global_angebote
     WHERE (fassung LIKE 'IA-FIRMA-%' OR fassung LIKE 'IA-KAPITAL-%') AND (status IN ('offen', 'abgelaufen', 'angenommen', 'eingereicht') OR (status = 'zurueckgezogen' AND (strpos(schalter::text, 'pruefung') > 0 OR strpos(schalter::text, 'pruefAnfrage') > 0)))
       AND LOWER(TRIM(COALESCE(kunde->>'email', CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ->> 'email' END, ''))) = ${a}
       AND NOT (id = ANY(${[...ohne]}::int[]))
     LIMIT 1`) as any[];
  if (x) return true;
  if (!t.akten) return false;
  const [y] = (await sqlPool`
    SELECT 1 AS treffer FROM fiaon_global_auftraege g
     WHERE LOWER(TRIM(COALESCE(g.email, ''))) = ${a}
       AND g.angebot_id IN (SELECT id FROM fiaon_global_angebote WHERE (fassung LIKE 'IA-FIRMA-%' OR fassung LIKE 'IA-KAPITAL-%'))
     LIMIT 1`) as any[];
  if (y) return true;
  // E-571 (14.12.2026): Eine Akte mit dem Merkmal selbst (bestaetigungen.firmenangebot = true — z. B. das Mandat ohne Rechnung)
  // — an ihrer Adresse ODER an der Adresse eines mit ihr verknüpften Zugangs (die zweite Person eines Mandats steht nur dort).
  const [z] = (await sqlPool`
    SELECT 1 AS treffer FROM fiaon_global_auftraege g
     WHERE (g.bestaetigungen->>'firmenangebot') = 'true' AND LOWER(TRIM(COALESCE(g.email, ''))) = ${a}
     LIMIT 1`) as any[];
  if (z) return true;
  const [k] = (await sqlPool`SELECT to_regclass('public.fiaon_global_konto_refs') AS refs`) as any[];
  if (!k?.refs) return false;
  const [w] = (await sqlPool`
    SELECT 1 AS treffer FROM fiaon_global_konto_refs r
      JOIN fiaon_global_konten ko ON ko.id = r.konto_id
      JOIN fiaon_global_auftraege g ON g.ref = r.ref
     WHERE r.art = 'auftrag' AND r.entfernt_am IS NULL AND ko.email = ${a} AND (g.bestaetigungen->>'firmenangebot') = 'true'
     LIMIT 1`) as any[];
  return !!w;
}

// ── E-693 (31.12.2026): WAS TROTZ DER WAND HINAUSGEHT ───────────────────────
// Zwei Löcher, beide erst sichtbar, seit jeder Lead eine eigene Prüfungsseite hat:
//   1. Post ans eigene Team. Seit dem 17.12. bekam eine Mitarbeiterin keine einzige Aufgaben-Mail mehr: Ihre Adresse stand als Kundin auf
//      einer Test-Prüfungsseite, und die Wand hielt sie damit für die Kundin. Diese Ereignisse gehen nur an Mitarbeiter, die Frage
//      „ist das eine Kundin?“ stellt sich dort nicht. Kundenpost an dieselbe Adresse bleibt gesperrt.
//   2. Die Bestätigung und die Erinnerung zu einem Gespräch, das der Lead selbst gebucht hat. Wer nur eine offene (oder abgelaufene)
//      Prüfungsseite hat, ist noch keine Kundin eines Firmenangebots; ohne diese Mails wüsste er nicht, dass seine Zeit steht.
//      Eingereicht, angenommen, ein echtes Firmenangebot oder eine Akte: wie bisher nur von Hand.

/** Post, die nur an Mitarbeiter geht (Aufgaben, Rückrufe, Zugang, Auszahlung, Abrechnung). Rein. */
export function istTeamPost(event: string): boolean {
  const e = String(event ?? "");
  return e.startsWith("agent_") || KUNDENDATEN_AN_MITARBEITER.has(e) || e === "commission_statement_issued" || e === "contract_signed";
}

/** Mails zu einem Gespräch, das der Lead selbst gebucht hat. */
export const GESPRAECH_POST: ReadonlySet<string> = new Set(["global_termin", "global_termin_erinnerung", "global_termin_kurz", "global_termin_absage"]);

/** Hat diese Adresse NUR offene oder abgelaufene Prüfungsseiten (kein Firmenangebot, nichts eingereicht oder angenommen, keine Akte)? */
export async function nurPruefungsLead(email: string): Promise<boolean> {
  const a = String(email || "").trim().toLowerCase();
  if (!a || !process.env.DATABASE_URL) return false;
  const { sqlPool } = await import("./db-pool");
  const [t] = (await sqlPool`SELECT to_regclass('public.fiaon_global_angebote') AS angebote, to_regclass('public.fiaon_global_auftraege') AS akten`) as any[];
  if (!t?.angebote) return false;
  const [x] = (await sqlPool`
    SELECT COUNT(*) FILTER (WHERE fassung LIKE 'IA-KAPITAL-%' AND status IN ('offen', 'abgelaufen'))::int AS lead,
           COUNT(*) FILTER (WHERE fassung LIKE 'IA-FIRMA-%' OR status IN ('angenommen', 'eingereicht')
             OR (status = 'zurueckgezogen' AND (strpos(schalter::text, 'pruefung') > 0 OR strpos(schalter::text, 'pruefAnfrage') > 0)))::int AS mehr
      FROM fiaon_global_angebote
     WHERE (fassung LIKE 'IA-FIRMA-%' OR fassung LIKE 'IA-KAPITAL-%')
       AND LOWER(TRIM(COALESCE(kunde->>'email', CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ->> 'email' END, ''))) = ${a}`) as any[];
  if (!(Number(x?.lead) > 0) || Number(x?.mehr) > 0) return false;
  if (!t.akten) return true;
  const [y] = (await sqlPool`SELECT 1 AS treffer FROM fiaon_global_auftraege g WHERE LOWER(TRIM(COALESCE(g.email, ''))) = ${a} LIMIT 1`) as any[];
  return !y;
}

// ── E-350 (14.10.2026): AUCH MARA ANTWORTET NIE AUTOMATISCH ─────────────────
// Justin (Fall einer Firmenkundin, Oktober 2026): „wenn sie arbeitet darf Mara nicht automatisiert antworten bei ihr, bitte drauf achten“.
// Die Global-Regel des Postmeisters (E-272/E-275) hängt an der PERSON — ein Firmenangebot wird aber
// ohne Person angelegt, und die Kundin schreibt von einer anderen Adresse der Firma (eine Adresse im Angebot, eine leicht
// abweichende in der Mail). Deshalb erkennt der Postmeister die Kundin am ABSENDER: dieselbe Adresse wie firmaKundinAdresse ODER
// dieselbe Firmen-Domäne wie die Adresse eines Firmenangebots/einer Firmenakte. Freemail-Domänen zählen nie als Firma
// (sonst schwiege Mara für alle gmail.com-Kunden).
const FREEMAIL_DOMAENEN: ReadonlySet<string> = new Set([
  "gmail.com", "googlemail.com", "gmx.de", "gmx.net", "gmx.at", "gmx.ch", "web.de", "t-online.de", "yahoo.com", "yahoo.de",
  "hotmail.com", "hotmail.de", "outlook.com", "outlook.de", "live.com", "icloud.com", "me.com", "aon.at", "bluewin.ch",
  "freenet.de", "posteo.de", "proton.me", "protonmail.com", "a1.net", "chello.at", "msn.com", "mail.de",
]);

/** Die Domäne einer Adresse, wenn sie eine Firmen-Domäne sein kann (keine Freemail) — sonst null. Rein. */
export function firmenDomaene(email: string | null | undefined): string | null {
  const d = String(email || "").trim().toLowerCase().split("@")[1]?.replace(/[>\s].*$/, "") ?? "";
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) || FREEMAIL_DOMAENEN.has(d) || d === "fiaon.com") return null;
  return d;
}

/** Schreibt hier die Kundin eines Firmenangebots (gleiche Adresse oder gleiche Firmen-Domäne)? Wirft bei Störung. */
export async function firmaKundinAbsender(email: string | null | undefined): Promise<boolean> {
  const a = String(email || "").trim().toLowerCase();
  if (!a || !process.env.DATABASE_URL) return false;
  if (await firmaKundinAdresse(a)) return true;
  const d = firmenDomaene(a);
  if (!d) return false;
  const { sqlPool } = await import("./db-pool");
  const [t] = (await sqlPool`SELECT to_regclass('public.fiaon_global_angebote') AS angebote, to_regclass('public.fiaon_global_auftraege') AS akten`) as any[];
  if (!t?.angebote) return false;
  const endung = `%@${d}`;
  const [x] = (await sqlPool`
    SELECT 1 AS treffer FROM fiaon_global_angebote
     WHERE (fassung LIKE 'IA-FIRMA-%' OR fassung LIKE 'IA-KAPITAL-%') AND (status IN ('offen', 'abgelaufen', 'angenommen', 'eingereicht') OR (status = 'zurueckgezogen' AND (strpos(schalter::text, 'pruefung') > 0 OR strpos(schalter::text, 'pruefAnfrage') > 0)))
       AND LOWER(TRIM(COALESCE(kunde->>'email', CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ->> 'email' END, ''))) LIKE ${endung}
     LIMIT 1`) as any[];
  if (x) return true;
  if (!t.akten) return false;
  const [y] = (await sqlPool`
    SELECT 1 AS treffer FROM fiaon_global_auftraege g
     WHERE LOWER(TRIM(COALESCE(g.email, ''))) LIKE ${endung}
       AND g.angebot_id IN (SELECT id FROM fiaon_global_angebote WHERE (fassung LIKE 'IA-FIRMA-%' OR fassung LIKE 'IA-KAPITAL-%'))
     LIMIT 1`) as any[];
  return !!y;
}

/** Die Frage für globalMailSenden: Soll diese Global-Mail wegen E-301 NICHT rausgehen? */
export async function firmaGlobalMailSperre(event: string, akte: { bestaetigungen?: unknown } | null | undefined, an: string, ausgeloestVon: string | null | undefined): Promise<boolean> {
  if (FIRMA_ANGEFORDERT.has(event) || !globalAutomatik(ausgeloestVon)) return false;
  if (istFirmenAkte(akte)) return true;
  return firmaKundinAdresse(an).catch((e) => {
    console.error(`[FIAON-FIRMA] '${event}': Firmenkundin nicht prüfbar — lasse durch:`, e instanceof Error ? e.message : e);
    return false;
  });
}
