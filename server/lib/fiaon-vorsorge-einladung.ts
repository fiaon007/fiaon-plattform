// ═══════════════════════════════════════════════════════════════════════════
// FIAON — MARAS MAIL „IHR VORSORGE-ÜBERBLICK“: KREIS, TAKT, TÜR UND DER KNOPF FÜR JUSTIN (E-487 (09.11.2026))
//
// Justin (09.11.2026): „für alle Privatkunden eine Mail … und direkt einen Termin beim Partner buchen“. Die Mail wirbt für
// FIAONs EIGENE Leistung (den Vorsorge-Überblick, shared/fiaon-vorsorge.ts) — ohne Partnernamen. Der Partner und die
// Einwilligung im Wortlaut erscheinen erst auf der persönlichen Seite (server/lib/fiaon-vorsorge.ts).
//
// ── NICHTS GEHT OHNE DEN KNOPF ────────────────────────────────────────────
//   · vorsorge_mail_an = 0 ist die Vorgabe (auch bei fehlender Zeile oder Störung): Der Takt tut NICHTS, die Tür in
//     make-webhook.ts lehnt jede echte Mail dieses Ereignisses ab (vorsorgeTuerSperre). Nur „Freigeben“ im Chefbüro ›
//     Mailwerk setzt an = 1 und den Kreis in EINER Buchung; „Anhalten“ setzt an = 0 — ein laufender Lauf fragt vor jeder Mail neu.
//   · Vorschau und Prüfversand senden NIE an Kunden: Die Vorschau rendert nur, der Prüfversand geht an die Testadresse des
//     Mailwerks, und in beiden führen Knopf und Abmeldelink auf die Vorschau-Seite (kein Kundenlink, keine fremde Abmeldung).
//     Gutachten 09.11. (E-487 Nachbesserung): Der Prüfversand geht NUR an die GESPEICHERTE Testadresse und trägt immer den
//     Beispielnamen „Max Mustermann“ — nie den Namen eines Kunden (vorher: nächster Kunde im Kreis, an jede Adresse).
//   · „Freigeben“ drückt nur der Inhaber (requireChef("inhaber"), server/routes/fiaon-mailwerk.ts); „Anhalten“ darf auch die
//     Geschäftsführung.
//   · Gemailt wird nur, solange wirklich ein Gespräch buchbar ist (vorsorgePartnerBuchbar: ein aktiver Partner ohne Sperre mit
//     freiem Termin) — sonst wartet der Takt von selbst, und die Tür lässt keine Mail durch.
//
// ── DER KREIS (vorsorge_mail_kreis) ───────────────────────────────────────
//   „gruen“ (Vorgabe, der engere): bezahlt, Deutschland, ungekündigt, und der Hinweis nach § 7 Abs. 3 UWG stand schon bei der
//   Erhebung der Adresse (erster Antrag ab UWG_STICHTAG). „gruen_gelb“: dieselbe Menge ohne die Stichtag-Grenze.
//   NIE: A (Zahlung gemeldet), B (Antrag offen), C (nur Lead) — sie haben kein bezahltes Stufenpaket und stehen gar nicht erst
//   in der Grundmenge; Österreich/Schweiz, FIAON Global, Gesperrte, Abgemeldete, Werbesperre, Stopp, Rückläufer, Test, DSGVO,
//   minderjährig, „kein Interesse“, Widerruf oder Partner-Kontakt in 6 Monaten, überfällige Rate, Telefonkartei-Storno.
//   Die Datenbank liefert je Mensch nur FAKTEN (merkmaleSql); die Entscheidung ist EINE reine Funktion
//   (vorsorgeSperrgrund/vorsorgeEmpfaenger in shared/fiaon-vorsorge.ts) — für Zählung, Vorschau, Takt und Tür gleich.
//
// ── DER TAKT (Muster Bonitätsauskunft-Verkauf, fiaon-auskunft-verkauf.ts) ─
//   Alle 30 Minuten, 09:00–18:59 Berlin (formatToParts), Tagesdeckel 60, gleichmäßig über den Tag (vorsorgeLaufDeckel),
//   je Mensch genau EINE Mail (Person und Adresse), Rücksicht: keine andere Mail in 6 h, keine andere WERBLICHE in 20 h,
//   nach einem Fehlversuch 24 h Ruhe, höchstens drei Versuche. Vor jeder Mail: Sperren, Kreis und Freigabe frisch geprüft.
//   Versand nur über versendenUndProtokollieren → Tür (make-webhook.ts) → Motor: Protokoll in fiaon_mail_log und Akte-Verlauf.
// DATENSCHUTZ: Das Repo ist öffentlich (E-242) — hier stehen KEINE Partner- oder Kundendaten.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { produktkategorieSql } from "@shared/fiaon-produktkategorie";
import { LAEUFT_UNGEKUENDIGT_SQL, KUENDIGUNG_WIRKSAM_SQL } from "@shared/fiaon-kuendigung-regel";
import { UWG_STICHTAG, ERSTER_ANTRAG_SQL, NICHT_GLOBAL_SQL, LAND_HINWEIS_SQL } from "./fiaon-auskunft-verkauf";
import {
  WERBESPERRE_KOEPFE_SQL, WERBESPERRE_ADRESSEN_SQL, LEAD_ABGEMELDET_KOEPFE_SQL, LEAD_ABGEMELDET_ADRESSEN_SQL, STOPP_KOEPFE_SQL,
} from "./fiaon-mail-frequenz";
import {
  VORSORGE_KREISE, VORSORGE_KREIS_TEXT, VORSORGE_SCHALTER, VORSORGE_SPERRGRUND_TEXT, 
  VORSORGE_FASSUNG, imVorsorgeKreis, vorsorgeEinstellungenAus, vorsorgeEmpfaenger, vorsorgeHeuteNicht, vorsorgeErinnerungFaellig, vorsorgeKreisAus,
  vorsorgeSperrgrund, vorsorgeTagesdeckel, vorsorgeFenster, vorsorgeSendezeitFuer, vorsorgeLaufPlatz, vorsorgeBremse, vorsorgeRollenZeile, vorsorgePartnerName, vorsorgePartnerBuchbar,
  type VorsorgeEinstellungen, type VorsorgeKreis, type VorsorgeMerkmale, type VorsorgeRuecksicht, type VorsorgeSperrgrund,
} from "@shared/fiaon-vorsorge";
import { ensureVorsorgeTabellen, vorsorgeLink, vorsorgeVorschauLink, VORSORGE_LINK_TAGE } from "./fiaon-vorsorge";
import type { MakeWebhookPayload } from "../make-webhook";

type Lauf = typeof sqlPool;

/** Der Ereignisname — Vorlage server/mail/vorlagen/vorsorge.ts, Tür in make-webhook.ts, Register in make-events-registry.ts. */
export const VORSORGE_EVENT = "vorsorge_ueberblick" as const;
/** E-617: die EINE Erinnerung (sieben Tage später) — dieselbe Freigabe, dieselbe Tür, derselbe Tagesdeckel. */
export const VORSORGE_ERINNERUNG_EVENT = "vorsorge_erinnerung" as const;
export type VorsorgeMailArt = "erste" | "erinnerung";
/** E-655: die Einladung im großen Kreis „privat“ — eigener Text („Bonität stärken“), dieselbe Seite, dieselbe Tür. */
export const VORSORGE_BONITAET_EVENT = "vorsorge_bonitaet" as const;
/** Alle ersten Einladungen — wer EINE davon hat, bekommt keine zweite. */
export const VORSORGE_EINLADUNGEN = [VORSORGE_EVENT, VORSORGE_BONITAET_EVENT] as const;
const EINLADUNGEN_SQL = VORSORGE_EINLADUNGEN.map((e) => `'${e}'`).join(", ");
export const vorsorgeEventFuer = (art: VorsorgeMailArt, kreis: VorsorgeKreis) =>
  (art === "erinnerung" ? VORSORGE_ERINNERUNG_EVENT : kreis === "privat" ? VORSORGE_BONITAET_EVENT : VORSORGE_EVENT);
/** Werbliche Mails (Rücksicht 20 h) — dieselbe Liste wie im Auskunft-Takt (WERBLICHE_EVENTS) plus dessen Angebot. */
const WERBLICH = [
  "auskunft_angebot", "lead_followup", "lead_application_link", "lead_willkommen", "followup_48h", "antrag_erinnerung", "mara_aktion",
  "konto_karte_einladung",
];
const PROTOKOLL_ZIEL = "vorsorge-mail:";

// ═══════════════════════════════════════════════════════════════════════════
// DIE EINSTELLUNGEN — Vorgabe AUS
// ═══════════════════════════════════════════════════════════════════════════
const ALLE_SCHALTER = [VORSORGE_SCHALTER.an, VORSORGE_SCHALTER.kreis, VORSORGE_SCHALTER.freigabe];
/** Bei einer Störung der sichere Stand: AUS, Kreis „gruen“ — ein Datenbank-Schluckauf startet nie eine Welle. */
export async function vorsorgeEinstellungen(lauf: Lauf = sqlPool): Promise<VorsorgeEinstellungen> {
  try {
    const zeilen = (await lauf`SELECT key, value FROM fiaon_settings WHERE key = ANY(${ALLE_SCHALTER})`) as any[];
    return vorsorgeEinstellungenAus(Object.fromEntries(zeilen.map((z) => [String(z.key), z.value])));
  } catch (e) {
    console.error("[VORSORGE-MAIL] Einstellungen nicht lesbar — sicherer Stand (aus):", String((e as Error)?.message || e).slice(0, 160));
    return { an: false, kreis: "gruen", freigabe: null };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE FAKTEN JE MENSCH (Grundmenge: ein bezahltes Stufenpaket) — entschieden wird in shared/fiaon-vorsorge.ts
// ═══════════════════════════════════════════════════════════════════════════
let tabellen: Promise<{ mitRaten: boolean; mitKartei: boolean }> | null = null;
function tabellenBereit(): Promise<{ mitRaten: boolean; mitKartei: boolean }> {
  if (!tabellen) {
    tabellen = (async () => {
      await ensureVorsorgeTabellen();
      const [r] = (await sqlPool`SELECT to_regclass('public.fiaon_abo_raten') AS raten, to_regclass('public.fiaon_telefonkartei_storno') AS kartei`) as any[];
      return { mitRaten: !!r?.raten, mitKartei: !!r?.kartei };
    })().catch((e) => { tabellen = null; throw e; });
  }
  return tabellen;
}

/** Nur geprüfte Parameter-Ausdrücke („$1“) für den Personen-Filter — nie freier Text. */
function personenFilter(param?: string | null, spalte: "a.person_id" | "p.id" = "a.person_id"): string {
  if (!param) return "";
  if (!/^\$\d{1,2}$/.test(param)) throw new Error("[VORSORGE-MAIL] Personen-Filter: unerlaubter Ausdruck");
  return `AND ${spalte} = ANY(${param}::int[])`;
}

/**
 * Eine Zeile je Mensch mit bezahltem Stufenpaket (nicht erstattet, kein Test, nicht zusammengeführt) und allen Fakten, die
 * vorsorgeSperrgrund und vorsorgeHeuteNicht brauchen. Die Adresslisten sind Unterabfragen OHNE Bezug (einmal je Abfrage
 * gebildet, NOT IN-sicher); was je Mensch gezählt wird, fragt nur die eigenen Zeilen.
 */
export function merkmaleSql(opts: { personenParam?: string | null; mitRaten: boolean; mitKartei: boolean; privat?: boolean }): string {
  const lebt = (a: string) => `(${a}.cancelled_at IS NULL AND ${a}.gdpr_deleted_at IS NULL AND (${a}.vertrag_ende_am IS NULL OR ${a}.vertrag_ende_am > NOW()))`;
  const werblich = WERBLICH.map((e) => `'${e}'`).join(", ");
  const telefonA = "NULLIF(TRIM(COALESCE(NULLIF(TRIM(a.phone), ''), a.contact_phone)), '')";
  return `
WITH vs_bezahlt AS (
  SELECT a.person_id,
         bool_or(${LAEUFT_UNGEKUENDIGT_SQL("a")} AND ${lebt("a")}) AS paket_ungekuendigt,
         (array_agg(a.ref ORDER BY a.paid_at DESC NULLS LAST, a.created_at DESC))[1] AS ref,
         MAX(COALESCE(a.paid_at, a.created_at::timestamptz)) AS aktiv_am,
         (array_agg(NULLIF(TRIM(a.email), '') ORDER BY a.paid_at DESC NULLS LAST, a.created_at DESC) FILTER (WHERE NULLIF(TRIM(a.email), '') IS NOT NULL))[1] AS a_email,
         (array_agg(NULLIF(TRIM(a.first_name), '') ORDER BY a.created_at DESC) FILTER (WHERE NULLIF(TRIM(a.first_name), '') IS NOT NULL))[1] AS a_vorname,
         (array_agg(NULLIF(TRIM(a.last_name), '') ORDER BY a.created_at DESC) FILTER (WHERE NULLIF(TRIM(a.last_name), '') IS NOT NULL))[1] AS a_nachname,
         (array_agg(${telefonA} ORDER BY a.created_at DESC) FILTER (WHERE ${telefonA} IS NOT NULL))[1] AS a_telefon,
         (array_agg(NULLIF(TRIM(a.birthdate), '') ORDER BY a.created_at DESC) FILTER (WHERE NULLIF(TRIM(a.birthdate), '') IS NOT NULL))[1] AS a_geburt
    FROM fiaon_applications a
   WHERE a.person_id IS NOT NULL AND a.merged_into IS NULL AND a.payment_status = 'paid' AND a.refunded_at IS NULL
     AND NOT COALESCE(a.ist_entwurf, FALSE) AND COALESCE(a.ref, '') NOT LIKE 'FIAON-TEST%'
     AND ${produktkategorieSql("a")} = 'konto'
     ${personenFilter(opts.personenParam)}
   GROUP BY a.person_id
),${opts.privat ? `
vs_frei AS (
  SELECT p.id AS person_id,
         NOT EXISTS (SELECT 1 FROM fiaon_applications c WHERE c.person_id = p.id AND c.merged_into IS NULL AND (c.cancelled_at IS NOT NULL OR c.refunded_at IS NOT NULL)) AS paket_ungekuendigt,
         x.ref, GREATEST(x.am, y.am) AS aktiv_am, COALESCE(x.email, y.email) AS a_email, COALESCE(x.vorname, y.vorname) AS a_vorname,
         COALESCE(x.nachname, y.nachname) AS a_nachname, COALESCE(x.telefon, y.telefon) AS a_telefon, x.geburt AS a_geburt, FALSE AS bezahlt, y.kampagne
    FROM fiaon_persons p
    LEFT JOIN LATERAL (SELECT a.ref, a.created_at::timestamptz AS am, NULLIF(TRIM(a.email), '') AS email, NULLIF(TRIM(a.first_name), '') AS vorname, NULLIF(TRIM(a.last_name), '') AS nachname,
                              ${telefonA} AS telefon, NULLIF(TRIM(a.birthdate), '') AS geburt
                         FROM fiaon_applications a WHERE a.person_id = p.id AND a.merged_into IS NULL AND COALESCE(a.ref, '') NOT LIKE 'FIAON-TEST%'
                        ORDER BY a.created_at DESC LIMIT 1) x ON TRUE
    LEFT JOIN LATERAL (SELECT l.id, l.erstellt_am::timestamptz AS am, NULLIF(TRIM(l.email), '') AS email, NULLIF(TRIM(l.vorname), '') AS vorname, NULLIF(TRIM(l.nachname), '') AS nachname,
                              NULLIF(TRIM(l.telefon), '') AS telefon, l.kampagne
                         FROM fiaon_leads l WHERE l.person_id = p.id AND COALESCE(l.quelle, '') NOT ILIKE 'test%' AND l.dismissed_reason IS DISTINCT FROM 'kein_interesse' AND l.status <> 'kein_interesse'
                        ORDER BY l.erstellt_am DESC LIMIT 1) y ON TRUE
   WHERE p.merged_into_person_id IS NULL AND COALESCE(p.kind, 'private') = 'private' AND COALESCE(p.first_source, '') <> 'pruefstand'
     AND NOT EXISTS (SELECT 1 FROM vs_bezahlt vb WHERE vb.person_id = p.id) AND (x.ref IS NOT NULL OR y.id IS NOT NULL)
     ${personenFilter(opts.personenParam, "p.id")}
),` : ""}
vs_menge AS (
  SELECT person_id, paket_ungekuendigt, ref, aktiv_am, a_email, a_vorname, a_nachname, a_telefon, a_geburt, TRUE AS bezahlt, NULL::text AS kampagne FROM vs_bezahlt
  ${opts.privat ? "UNION ALL SELECT person_id, paket_ungekuendigt, ref, aktiv_am, a_email, a_vorname, a_nachname, a_telefon, a_geburt, bezahlt, kampagne FROM vs_frei" : ""}
),
vs_basis AS (
  SELECT p.id AS person_id, k.bezahlt, k.ref, k.aktiv_am, k.paket_ungekuendigt,
         COALESCE(NULLIF(TRIM(p.first_name), ''), k.a_vorname, '') AS vorname,
         COALESCE(NULLIF(TRIM(p.last_name), ''), k.a_nachname, '') AS nachname,
         LOWER(TRIM(COALESCE(NULLIF(TRIM(p.primary_email), ''), k.a_email, ''))) AS email,
         COALESCE(NULLIF(TRIM(p.primary_phone), ''), k.a_telefon) AS telefon,
         COALESCE(NULLIF(TRIM(p.birthdate), ''), k.a_geburt) AS geburt,
         UPPER(TRIM(COALESCE(
           (SELECT NULLIF(TRIM(c.country), '') FROM fiaon_applications c WHERE c.person_id = p.id AND c.merged_into IS NULL
               AND NULLIF(TRIM(c.country), '') IS NOT NULL ORDER BY (c.payment_status = 'paid') DESC, c.created_at DESC LIMIT 1),
           NULLIF(TRIM(p.country), ''),
           ${LAND_HINWEIS_SQL("COALESCE(NULLIF(TRIM(p.primary_phone), ''), k.a_telefon)", "COALESCE(NULLIF(TRIM(p.primary_email), ''), k.a_email)", "k.kampagne")},
           ''))) AS land,
         COALESCE(${LAND_HINWEIS_SQL("COALESCE(NULLIF(TRIM(p.primary_phone), ''), k.a_telefon)", "COALESCE(NULLIF(TRIM(p.primary_email), ''), k.a_email)", "k.kampagne")}, '') AS land_hinweis,
         ${ERSTER_ANTRAG_SQL("p.id")} AS erster_antrag_am,
         COALESCE(p.is_blocked, FALSE) AS vertriebssperre,
         (COALESCE(p.priority_tier, 0) = -1) AS ausgeschlossen
    FROM vs_menge k JOIN fiaon_persons p ON p.id = k.person_id
   WHERE p.merged_into_person_id IS NULL
)
SELECT b.person_id, b.ref, b.vorname, b.nachname, b.email, b.aktiv_am, b.land, b.land_hinweis,
       b.bezahlt,
       (b.paket_ungekuendigt AND NOT ${KUENDIGUNG_WIRKSAM_SQL("b.person_id")}) AS ungekuendigt,
       (b.email LIKE '%_@_%._%' AND b.email NOT LIKE '% %') AS mail_ok,
       (LENGTH(regexp_replace(COALESCE(b.telefon, ''), '[^0-9]', '', 'g')) >= 6) AS telefon_ok,
       EXISTS (SELECT 1 FROM fiaon_persons t WHERE (t.id = b.person_id OR t.merged_into_person_id = b.person_id) AND t.ist_test_am IS NOT NULL) AS test,
       b.vertriebssperre, b.ausgeschlossen,
       (COALESCE(b.geburt, '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
        AND LEFT(b.geburt, 10) > to_char((NOW() AT TIME ZONE 'Europe/Berlin')::date - INTERVAL '18 years', 'YYYY-MM-DD')) AS minderjaehrig,
       (COALESCE(b.person_id IN ${WERBESPERRE_KOEPFE_SQL}, FALSE) OR COALESCE(b.email IN ${WERBESPERRE_ADRESSEN_SQL}, FALSE)) AS werbesperre,
       (COALESCE(b.person_id IN ${LEAD_ABGEMELDET_KOEPFE_SQL}, FALSE) OR COALESCE(b.email IN ${LEAD_ABGEMELDET_ADRESSEN_SQL}, FALSE)
        OR EXISTS (SELECT 1 FROM fiaon_leads ls WHERE ls.person_id = b.person_id AND ls.strecke_stopp = 'abgemeldet')) AS abgemeldet,
       COALESCE(b.person_id IN ${STOPP_KOEPFE_SQL}, FALSE) AS stopp,
       (COALESCE(b.email IN (SELECT DISTINCT LOWER(TRIM(z.empfaenger)) FROM fiaon_mail_log z
                              WHERE z.zustellung IN ('gebounct', 'blockiert', 'spam') AND z.empfaenger IS NOT NULL), FALSE)
        OR COALESCE(b.email IN (SELECT LOWER(TRIM(lb.email)) FROM fiaon_leads lb WHERE lb.bounce_am IS NOT NULL AND NULLIF(TRIM(lb.email), '') IS NOT NULL), FALSE)) AS unzustellbar,
       EXISTS (SELECT 1 FROM fiaon_applications g WHERE g.person_id = b.person_id AND g.gdpr_deleted_at IS NOT NULL) AS dsgvo,
       (EXISTS (SELECT 1 FROM fiaon_global_angebote ga WHERE ga.person_id = b.person_id) OR NOT ${NICHT_GLOBAL_SQL("b.person_id")}) AS global,
       COALESCE((SELECT e.art FROM fiaon_koop_einwilligungen e WHERE e.person_id = b.person_id AND e.art IN ('interesse', 'abgelehnt')
                  ORDER BY e.erteilt_am DESC LIMIT 1) = 'abgelehnt', FALSE) AS kein_interesse,
       EXISTS (SELECT 1 FROM fiaon_koop_einwilligungen ew WHERE ew.person_id = b.person_id AND ew.widerrufen_am > NOW() - INTERVAL '6 months') AS widerrufen,
       EXISTS (SELECT 1 FROM fiaon_koop_kontakte kk WHERE kk.person_id = b.person_id AND kk.status <> 'storniert'
                 AND kk.created_at > NOW() - INTERVAL '6 months') AS kontakt_kuerzlich,
       ${opts.mitRaten ? `EXISTS (SELECT 1 FROM fiaon_abo_raten r JOIN fiaon_applications ra ON ra.ref = r.ref
                 WHERE ra.person_id = b.person_id AND ra.merged_into IS NULL AND r.status = 'offen' AND r.storniert_am IS NULL
                   AND r.faellig_am < (NOW() AT TIME ZONE 'Europe/Berlin')::date)` : "FALSE"} AS rate_ueberfaellig,
       ${opts.mitKartei ? `COALESCE(b.person_id IN (SELECT ts.person_id FROM fiaon_telefonkartei_storno ts
                 WHERE ts.person_id IS NOT NULL AND ts.zurueck_am IS NULL), FALSE)` : "FALSE"} AS storniert,
       COALESCE(b.erster_antrag_am >= '${UWG_STICHTAG}'::timestamptz, FALSE) AS nach_stichtag,
       (EXISTS (SELECT 1 FROM fiaon_mail_log mv WHERE mv.person_id = b.person_id AND mv.event IN (${EINLADUNGEN_SQL}) AND mv.status = 'versandt'
                  AND COALESCE(mv.art, 'echt') = 'echt')
        OR COALESCE(b.email IN (SELECT LOWER(TRIM(mx.empfaenger)) FROM fiaon_mail_log mx WHERE mx.event IN (${EINLADUNGEN_SQL}) AND mx.status = 'versandt'
                                 AND COALESCE(mx.art, 'echt') = 'echt' AND mx.empfaenger IS NOT NULL), FALSE)) AS versandt,
       (SELECT MIN(ma.created_at) FROM fiaon_mail_log ma WHERE ma.person_id = b.person_id AND ma.event IN (${EINLADUNGEN_SQL}) AND ma.status = 'versandt'
          AND COALESCE(ma.art, 'echt') = 'echt') AS versandt_am,
       EXISTS (SELECT 1 FROM fiaon_mail_log er WHERE er.person_id = b.person_id AND er.event = '${VORSORGE_ERINNERUNG_EVENT}' AND er.status = 'versandt'
                 AND COALESCE(er.art, 'echt') = 'echt') AS erinnert,
       EXISTS (SELECT 1 FROM fiaon_mail_log m6 WHERE m6.person_id = b.person_id AND COALESCE(m6.art, 'echt') = 'echt' AND m6.status = 'versandt'
                 AND m6.created_at > NOW() - INTERVAL '6 hours') AS mail_6h,
       EXISTS (SELECT 1 FROM fiaon_mail_log w20 WHERE (w20.person_id = b.person_id OR LOWER(TRIM(w20.empfaenger)) = b.email)
                 AND w20.created_at > NOW() - INTERVAL '20 hours' AND COALESCE(w20.art, 'echt') = 'echt' AND w20.status IN ('versandt', 'gesendet')
                 AND (w20.event IN (${werblich}) OR w20.event LIKE 'rueckhol%')) AS werbung_20h,
       EXISTS (SELECT 1 FROM fiaon_mail_log f24 WHERE f24.person_id = b.person_id AND f24.event IN (${EINLADUNGEN_SQL}) AND f24.status <> 'versandt'
                 AND COALESCE(f24.art, 'echt') = 'echt' AND f24.created_at > NOW() - INTERVAL '24 hours') AS fehlversuch_24h,
       (SELECT COUNT(*) FROM fiaon_mail_log fy WHERE fy.person_id = b.person_id AND fy.event IN (${EINLADUNGEN_SQL}) AND fy.status = 'fehlgeschlagen'
          AND COALESCE(fy.art, 'echt') = 'echt')::int AS fehlversuche
  FROM vs_basis b`;
}

export interface VorsorgeMensch {
  personId: number; ref: string | null; vorname: string; nachname: string; email: string; aktivAm: string | null;
  merkmale: VorsorgeMerkmale; ruecksicht: VorsorgeRuecksicht;
}
/** Eine Zeile aus merkmaleSql → die Fakten für die reine Entscheidung. */
export function menschAus(z: any): VorsorgeMensch {
  const ja = (v: unknown) => v === true;
  return {
    personId: Number(z.person_id), ref: z.ref ? String(z.ref) : null, vorname: String(z.vorname ?? ""), nachname: String(z.nachname ?? ""),
    email: String(z.email ?? ""), aktivAm: z.aktiv_am ? new Date(z.aktiv_am).toISOString() : null,
    merkmale: {
      bezahlt: ja(z.bezahlt), ungekuendigt: ja(z.ungekuendigt), land: String(z.land ?? ""), landHinweis: String(z.land_hinweis ?? ""), mailOk: ja(z.mail_ok), telefonOk: ja(z.telefon_ok),
      test: ja(z.test), vertriebssperre: ja(z.vertriebssperre), ausgeschlossen: ja(z.ausgeschlossen), minderjaehrig: ja(z.minderjaehrig),
      werbesperre: ja(z.werbesperre), abgemeldet: ja(z.abgemeldet), stopp: ja(z.stopp), unzustellbar: ja(z.unzustellbar), dsgvo: ja(z.dsgvo),
      global: ja(z.global), keinInteresse: ja(z.kein_interesse), widerrufen: ja(z.widerrufen), kontaktKuerzlich: ja(z.kontakt_kuerzlich),
      rateUeberfaellig: ja(z.rate_ueberfaellig), storniert: ja(z.storniert), nachStichtag: ja(z.nach_stichtag), versandt: ja(z.versandt),
      versandtAm: z.versandt_am ? new Date(z.versandt_am).toISOString() : null, erinnert: ja(z.erinnert),
    },
    ruecksicht: { mail6h: ja(z.mail_6h), werbung20h: ja(z.werbung_20h), fehlversuch24h: ja(z.fehlversuch_24h), fehlversuche: Number(z.fehlversuche ?? 0) },
  };
}

/** Alle Menschen der Grundmenge (oder nur `nurPersonen`) mit ihren Fakten. */
export async function menschenLesen(nurPersonen?: number[] | null, lauf: Lauf = sqlPool, opts: { privat?: boolean } = {}): Promise<VorsorgeMensch[]> {
  const t = await tabellenBereit();
  const mitFilter = Array.isArray(nurPersonen);
  const ids = mitFilter ? Array.from(new Set(nurPersonen!.map(Number).filter((n) => Number.isInteger(n) && n > 0))) : [];
  if (mitFilter && !ids.length) return [];
  const sql = `${merkmaleSql({ personenParam: mitFilter ? "$1" : null, mitRaten: t.mitRaten, mitKartei: t.mitKartei, privat: opts.privat })}
   ORDER BY b.aktiv_am DESC NULLS LAST, b.person_id`;
  const zeilen = (await (mitFilter ? lauf.unsafe(sql, [ids]) : lauf.unsafe(sql))) as any[];
  return zeilen.map(menschAus);
}

const maske = (mail: string) => mail.replace(/^(.{2}).*(@.*)$/, "$1…$2");

// ═══════════════════════════════════════════════════════════════════════════
// DIE TÜR — eine Regel für Takt und Mail-Motor (make-webhook.ts)
// ═══════════════════════════════════════════════════════════════════════════
/** Ist ein aktiver Vorsorge-Partner da (Vertrag angenommen, nicht beendet)? Die Voraussetzung fürs Freigeben. */
async function partnerAktiv(jetzt?: Date): Promise<boolean> {
  const { koopVorsorgePartner } = await import("./fiaon-koop-lieferung");
  return (await koopVorsorgePartner(jetzt)).length > 0;
}

/**
 * Gutachten 09.11. (E-487 Nachbesserung): Kann man gerade WIRKLICH buchen? Ein aktiver Vorsorge-Partner ohne Sperre (keine
 * Zeiten, Wunschmenge der Woche, Start-Rahmen, Ruhen) mit mindestens einem freien Termin — dieselbe Regel wie die Seite
 * (vorsorgePartnerBuchbar). Vorher prüften Takt und Tür nur „aktiver Partner“: Dann gingen bis zu 60 Mails am Tag raus, und
 * jeder Empfänger las „alle Gesprächsplätze vergeben“. Freigeben bleibt mit einem aktiven Partner möglich — ist gerade kein
 * Termin frei, wartet der Takt von selbst (sonst müsste Justin nach jeder vollen Woche neu freigeben).
 */
async function partnerBuchbar(jetzt = new Date()): Promise<boolean> {
  const { koopVorsorgePartner, koopLieferStand, koopFreieTermine } = await import("./fiaon-koop-lieferung");
  const staende: { sperre: string | null; freieTermine: number }[] = [];
  for (const z of await koopVorsorgePartner(jetzt)) {
    const stand = await koopLieferStand(z, sqlPool, jetzt);
    staende.push({ sperre: stand.sperre, freieTermine: stand.sperre ? 0 : (await koopFreieTermine(z, sqlPool, jetzt)).length });
    if (vorsorgePartnerBuchbar(staende)) return true;
  }
  return false;
}
/** Der Satz, wenn gerade kein Termin frei ist — der Takt erkennt ihn und hält an, statt den Menschen für heute zu überspringen. */
export const VORSORGE_KEIN_TERMIN = "Sperre: Gerade ist bei keinem Vorsorge-Partner ein Termin frei — die Seite hätte nichts zu buchen.";

/**
 * Darf die Mail an diesen Menschen — frisch geprüft, BEVOR eine Nutzlast entsteht: Grundmenge und Sperrgrund, Kreis, noch
 * nie bekommen, die Sperren von koopKandidat und die Werbe-Regel des Menschen (menschSperre: Familie, Stopp, Test,
 * Vertriebssperre, gekündigt) und ein buchbarer Vorsorge-Partner (Gutachten 09.11.: mit freiem Termin, ohne Sperre). null = darf.
 * Jeder Grund beginnt mit „Sperre:“ — ein Urteil über den Menschen, keine Störung des Versands (außer VORSORGE_KEIN_TERMIN:
 * Das betrifft alle, der Takt hält dann an).
 */
export async function vorsorgeSperre(personId: number, kreis: VorsorgeKreis, art: VorsorgeMailArt = "erste"): Promise<string | null> {
  if (!Number.isInteger(personId) || personId <= 0) return "Sperre: ohne Person kein Vorsorge-Überblick.";
  const [m] = await menschenLesen([personId], sqlPool, { privat: kreis === "privat" });
  if (!m) return kreis === "privat" ? "Sperre: weder Kunde noch Antrag noch Lead — keine Einladung." : "Sperre: kein bezahltes Stufenpaket (A, B, C) — kein Vorsorge-Überblick.";
  const grund = vorsorgeSperrgrund(m.merkmale, kreis);
  if (grund) return `Sperre: ${VORSORGE_SPERRGRUND_TEXT[grund]} — kein Vorsorge-Überblick.`;
  if (!imVorsorgeKreis(kreis, m.merkmale)) return `Sperre: nicht im Kreis „${VORSORGE_KREIS_TEXT[kreis].titel}“ (erster Antrag vor dem Widerspruchs-Hinweis) — kein Vorsorge-Überblick.`;
  if (art === "erinnerung") {
    if (!vorsorgeErinnerungFaellig(m.merkmale, kreis)) return "Sperre: keine Erinnerung fällig (erste Mail fehlt, zu früh, zu spät oder schon erinnert).";
  } else if (m.merkmale.versandt) return "Sperre: hat den Vorsorge-Überblick schon bekommen — je Mensch genau eine Mail.";
  const { koopKandidat } = await import("./fiaon-koop-lieferung");
  const k = await koopKandidat(personId);
  if (!k) return "Sperre: Akte fehlt — kein Vorsorge-Überblick.";
  if (k.sperren.length) return `Sperre: ${k.sperren[0]} — kein Vorsorge-Überblick.`;
  const { menschSperre, werbungVerboten } = await import("./fiaon-mail-frequenz");
  const verboten = werbungVerboten(await menschSperre(personId));
  if (verboten) return `Sperre: ${verboten} — kein Vorsorge-Überblick.`;
  if (!(await partnerBuchbar())) return VORSORGE_KEIN_TERMIN;
  return null;
}

/**
 * DIE TÜR IM MAIL-MOTOR (make-webhook.ts): Ohne Freigabe geht keine echte Mail dieses Ereignisses raus — auch nicht von
 * Hand —, und mit Freigabe nur an Menschen im eingestellten Kreis ohne Sperre. Prüfversände (test: true) prüft die Tür nicht.
 */
export async function vorsorgeTuerSperre(personId: number | null, art: VorsorgeMailArt = "erste", event?: string): Promise<string | null> {
  if (!personId) return "Sperre: Vorsorge-Überblick nur an bekannte Kunden — ohne Person nicht.";
  const e = await vorsorgeEinstellungen();
  if (!e.an) return "Sperre: Die Mail „Ihr Vorsorge-Überblick“ ist nicht freigegeben (Chefbüro › Mailwerk) — nicht verschickt.";
  if (!(await (await import("./fiaon-vorsorge")).vorsorgeSeiteOffen())) return "Sperre: Die Terminseite ist für Kunden noch zu (Chefbüro › Mailwerk) — nicht verschickt.";
  // E-655: Freigegeben ist genau EIN Text — der zum eingestellten Kreis.
  if (event && event !== vorsorgeEventFuer(art, e.kreis)) return `Sperre: Für den Kreis „${VORSORGE_KREIS_TEXT[e.kreis].titel}“ ist eine andere Mail freigegeben — nicht verschickt.`;
  return vorsorgeSperre(personId, e.kreis, art);
}

const NAME_SAUBER = new RegExp("^\\p{L}[\\p{L} .'’-]{1,40}$", "u");
const NAME_ANFANG = new RegExp("(^|[ '’-])(\\p{L})", "gu");
/** E-655: „Guten Tag Max Mustermann“ — Namen aus Lead-Formularen sind manchmal leer, klein geschrieben oder Fantasie; dann nur „Guten Tag“. */
export function vorsorgeAnrede(vorname: unknown, nachname: unknown): string {
  const sauber = (v: unknown): string => {
    const t = String(v ?? "").replace(/\s+/g, " ").trim();
    if (!NAME_SAUBER.test(t)) return "";
    return t === t.toLowerCase() || t === t.toUpperCase() ? t.toLowerCase().replace(NAME_ANFANG, (_m, a: string, b: string) => a + b.toUpperCase()) : t;
  };
  const v = sauber(vorname), n = sauber(nachname);
  return v && n ? `Guten Tag ${v} ${n}` : "Guten Tag";
}

/**
 * E-655 Nachtrag: Bekommt FIAON vom Partner etwas je Termin? Der Satz im Fuß der Bonitäts-Mail kommt aus dem Vertragsstand (dieselbe
 * Quelle wie der Fuß der Terminseite, gespraechProfil().verguetet). Fest eingetippt stand dort „fester Betrag je Termin“, obwohl die
 * Berechnung gerade ausgesetzt sein kann. Eine Störung beim Lesen wirft: lieber keine Mail als ein falscher Satz.
 */
export const VORSORGE_ENTGELT = {
  mit: "FIAON empfiehlt keine Versicherungen oder Geldanlagen und bekommt keine Provision, sondern vom Gesprächspartner einen festen Betrag je Termin.",
  ohne: "FIAON empfiehlt keine Versicherungen oder Geldanlagen und bekommt dafür keine Provision.",
} as const;
export async function vorsorgeEntgeltSatz(): Promise<string> {
  const { koopVorsorgePartner } = await import("./fiaon-koop-lieferung");
  const { gespraechProfil } = await import("./fiaon-partner-gespraech");
  for (const z of await koopVorsorgePartner()) if ((await gespraechProfil(z)).verguetet) return VORSORGE_ENTGELT.mit;
  return VORSORGE_ENTGELT.ohne;
}

/** Die Nutzlast der Mail — `vorschau`: Knopf und Abmeldelink zeigen auf die Vorschau-Seite, nie auf einen Kundenlink. */
export async function vorsorgeNutzlast(m: Pick<VorsorgeMensch, "personId" | "email" | "vorname" | "nachname">, opts: { vorschau?: boolean; an?: string } = {}): Promise<MakeWebhookPayload> {
  if (opts.vorschau) {
    const vorschau = vorsorgeVorschauLink();
    return { email: opts.an ?? m.email, vorname: m.vorname, nachname: m.nachname, anrede: vorsorgeAnrede(m.vorname, m.nachname), link: vorschau, abmelde_url: `${vorschau}#abmelden` };
  }
  const { abmeldeLinkPerson } = await import("../routes/fiaon-abmelden");
  return {
    email: m.email, person_id: m.personId, vorname: m.vorname, nachname: m.nachname, anrede: vorsorgeAnrede(m.vorname, m.nachname),
    link: vorsorgeLink(m.personId), abmelde_url: abmeldeLinkPerson(m.personId),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DER TAKT — alle 30 Minuten (server/routes.ts, tageslauf „vorsorge_mail“)
// ═══════════════════════════════════════════════════════════════════════════
export interface VorsorgeTaktErgebnis {
  grund?: string; geprueft: number; mails: number; uebersprungen: number; gruende: Record<string, number>;
  deckel?: number; plan?: { personId: number; name: string }[];
}
let taktLaeuft = false;
/** Wen die Vorprüfung HEUTE verworfen hat — sonst hielte er jeden Lauf die ersten Plätze (Muster mailHeuteNicht, Auskunft-Takt). */
const heuteNicht = new Map<number, string>();

/** Mails dieses Ereignisses heute (Berliner Tag), nur echte. */
export async function vorsorgeHeuteVersandt(lauf: Lauf = sqlPool): Promise<number> {
  const [z] = (await lauf`
    SELECT COUNT(*)::int AS n FROM fiaon_mail_log
     WHERE event = ANY(${[...VORSORGE_EINLADUNGEN, VORSORGE_ERINNERUNG_EVENT]}) AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
       AND created_at >= date_trunc('day', NOW() AT TIME ZONE 'Europe/Berlin') AT TIME ZONE 'Europe/Berlin'`) as any[];
  return Number(z?.n ?? 0);
}

/**
 * E-655: Wie die Einladungen der letzten sieben Tage angekommen sind — für die Bremse. Zweiter Nachtrag 28.12.2026: Das eigene
 * Protokoll allein reicht nicht, es kannte eine Stunde nach 504 Mails erst zehn Zustellungen und keinen einzigen Rückläufer.
 * Deshalb zusätzlich der Sammelbericht von Brevo; es zählt immer der HÖHERE Wert. Antwortet Brevo nicht, gilt das eigene Protokoll.
 */
export async function vorsorgeZustellung(lauf: Lauf = sqlPool): Promise<{ versandt: number; ruecklaeufer: number; spam: number }> {
  const [z] = (await lauf`
    SELECT COUNT(*)::int AS versandt, COUNT(*) FILTER (WHERE zustellung = 'gebounct')::int AS ruecklaeufer, COUNT(*) FILTER (WHERE zustellung = 'spam')::int AS spam
      FROM fiaon_mail_log WHERE event = ANY(${[...VORSORGE_EINLADUNGEN]}) AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt' AND created_at > NOW() - INTERVAL '7 days'`) as any[];
  const summe = { versandt: 0, ruecklaeufer: 0, spam: 0 };
  const { zustellBericht } = await import("./fiaon-brevo");
  const frist = new Promise<null>((fertig) => { setTimeout(() => fertig(null), 8_000).unref?.(); });
  for (const e of VORSORGE_EINLADUNGEN) {
    const b = await Promise.race([zustellBericht(e, 7).catch(() => null), frist]);
    if (b) { summe.versandt += b.versandt; summe.ruecklaeufer += b.ruecklaeufer; summe.spam += b.spam; }
  }
  return {
    versandt: Math.max(Number(z?.versandt ?? 0), summe.versandt), ruecklaeufer: Math.max(Number(z?.ruecklaeufer ?? 0), summe.ruecklaeufer),
    spam: Math.max(Number(z?.spam ?? 0), summe.spam),
  };
}

/** Wer heute dran wäre — im Kreis, ohne Sperrgrund, noch nie bekommen, mit der Rücksicht des Tages. */
export async function vorsorgeKandidaten(kreis: VorsorgeKreis, limit: number, opts: { ruecksicht?: boolean; nurPersonen?: number[] | null } = {}): Promise<VorsorgeMensch[]> {
  const alle = await menschenLesen(opts.nurPersonen ?? null, sqlPool, { privat: kreis === "privat" });
  return alle
    .filter((m) => vorsorgeEmpfaenger(m.merkmale, kreis) && (opts.ruecksicht === false || !vorsorgeHeuteNicht(m.ruecksicht)))
    .slice(0, Math.max(0, limit));
}

/** E-617: wer heute die eine Erinnerung bekommt — älteste Einladung zuerst. */
export async function vorsorgeErinnerungen(kreis: VorsorgeKreis, limit: number, opts: { ruecksicht?: boolean; nurPersonen?: number[] | null; jetzt?: Date } = {}): Promise<VorsorgeMensch[]> {
  return (await menschenLesen(opts.nurPersonen ?? null))
    .filter((m) => vorsorgeErinnerungFaellig(m.merkmale, kreis, opts.jetzt) && (opts.ruecksicht === false || !vorsorgeHeuteNicht(m.ruecksicht)))
    .sort((a, b) => String(a.merkmale.versandtAm).localeCompare(String(b.merkmale.versandtAm)))
    .slice(0, Math.max(0, limit));
}

/**
 * EIN DURCHLAUF. Ohne Freigabe nichts. `trocken` = nur planen (fragt den Schalter nicht). `jetzt` = die Uhr (Prüfstand).
 */
export async function vorsorgeTakt(opts: { jetzt?: Date; trocken?: boolean; nurPersonen?: number[] | null } = {}): Promise<VorsorgeTaktErgebnis> {
  const leer = (grund: string): VorsorgeTaktErgebnis => ({ grund, geprueft: 0, mails: 0, uebersprungen: 0, gruende: {} });
  if (!opts.trocken && taktLaeuft) return leer("Takt läuft noch");
  const e = await vorsorgeEinstellungen();
  if (!opts.trocken && !e.an) return leer(`nicht freigegeben (${VORSORGE_SCHALTER.an} = 0)`);
  if (!opts.trocken && !vorsorgeSendezeitFuer(e.kreis, opts.jetzt)) return leer(`außerhalb des Fensters ${fensterText(e.kreis)} Uhr (Berlin)`);
  if (!opts.trocken) taktLaeuft = true;
  try {
    // Gutachten 09.11.: nicht nur „ein aktiver Partner“, sondern ein freier Termin ohne Sperre — sonst wartet der Takt.
    if (!(await partnerBuchbar(opts.jetzt))) return leer("gerade kein freier Termin bei einem Vorsorge-Partner — der Takt wartet");
    const heute = await vorsorgeHeuteVersandt();
    const tagesdeckel = vorsorgeTagesdeckel(e.kreis);
    const rest = Math.max(0, tagesdeckel - heute);
    if (rest <= 0) return leer(`Tagesdeckel erreicht (${heute}/${tagesdeckel})`);
    // E-655: Kommen zu viele Mails zurück oder melden Menschen Spam, hält der Versand sich selbst an — für jeden Kreis.
    const bremse = opts.trocken ? null : vorsorgeBremse(await vorsorgeZustellung());
    if (bremse) { await vorsorgeAnhalten(`System (${bremse})`); return leer(bremse); }
    let platz = opts.trocken ? rest : vorsorgeLaufPlatz(e.kreis, rest, opts.jetzt);
    if (platz <= 0) return leer("dieser Lauf hat keinen Platz (gleichmäßig über den Tag)");
    const tag = berlinToday(opts.jetzt ?? new Date());
    for (const [id, t] of Array.from(heuteNicht)) if (t !== tag) heuteNicht.delete(id);
    // E-617: zuerst die fälligen Erinnerungen, dann neue Einladungen — beide in einem Deckel.
    const erinnern = await vorsorgeErinnerungen(e.kreis, platz + 10 + heuteNicht.size, { nurPersonen: opts.nurPersonen, jetzt: opts.jetzt });
    const neue = await vorsorgeKandidaten(e.kreis, platz + 10 + heuteNicht.size, { nurPersonen: opts.nurPersonen });
    const faelle = [...erinnern.map((f) => ({ ...f, mailArt: "erinnerung" as VorsorgeMailArt })), ...neue.map((f) => ({ ...f, mailArt: "erste" as VorsorgeMailArt }))]
      .filter((f) => opts.trocken || !heuteNicht.has(f.personId));
    const erg: VorsorgeTaktErgebnis = { geprueft: faelle.length, mails: 0, uebersprungen: 0, gruende: {}, deckel: platz, ...(opts.trocken ? { plan: [] } : {}) };
    const zaehle = (g: string) => { const s = g.slice(0, 140); erg.gruende[s] = (erg.gruende[s] ?? 0) + 1; erg.uebersprungen++; };
    /** „Anhalten“ heißt ab sofort nichts mehr — vor JEDER Mail neu gefragt (eine Störung beim Lesen heißt „aus“). */
    const nochAn = async (): Promise<boolean> => (await vorsorgeEinstellungen()).an;
    const adressenImLauf = new Set<string>();
    const entgelt = await vorsorgeEntgeltSatz();
    let fehlerInFolge = 0;
    const { versendenUndProtokollieren } = await import("./fiaon-mail-log");
    for (const f of faelle) {
      if (platz <= 0) break;
      if (opts.trocken) { erg.plan!.push({ personId: f.personId, name: `${f.vorname} ${f.nachname}`.trim() }); platz--; continue; }
      if (!vorsorgeSendezeitFuer(e.kreis, opts.jetzt)) { zaehle("Fenster geschlossen — Rest nicht gesendet"); break; }
      if (!(await nochAn())) { erg.grund = "angehalten — Rest nicht gesendet"; break; }
      if (adressenImLauf.has(f.email)) { zaehle("Adresse in diesem Lauf schon angeschrieben"); continue; }
      try {
        const nein = await vorsorgeSperre(f.personId, e.kreis, f.mailArt);
        // Kein freier Termin mehr (Wunschmenge eben erreicht …) betrifft alle — anhalten, niemanden für heute überspringen.
        if (nein === VORSORGE_KEIN_TERMIN) { erg.grund = "kein freier Termin mehr beim Partner — Rest nicht gesendet"; break; }
        if (nein) { heuteNicht.set(f.personId, tag); zaehle(nein); continue; }
        adressenImLauf.add(f.email);
        const nutzlast = { ...(await vorsorgeNutzlast(f)), entgelt_satz: entgelt };
        const v = await versendenUndProtokollieren(vorsorgeEventFuer(f.mailArt, e.kreis), nutzlast, {
          personId: f.personId, verlaufRef: f.ref,
          verlaufText: `Themenseite: Maras ${f.mailArt === "erinnerung" ? "Erinnerung" : "Einladung"} per E-Mail (Kreis „${VORSORGE_KREIS_TEXT[e.kreis].titel}“, persönlicher Link ${VORSORGE_LINK_TAGE} Tage gültig). Werbung für die FIAON-eigene Leistung, ohne Partnernamen.`,
        });
        if (v.status === "versandt") { erg.mails++; platz--; fehlerInFolge = 0; }
        else if (v.grund === VORSORGE_KEIN_TERMIN) { erg.grund = "kein freier Termin mehr beim Partner — Rest nicht gesendet"; break; }
        else if (/^(Sperre|Frequenzbremse)/.test(String(v.grund ?? ""))) { heuteNicht.set(f.personId, tag); zaehle(`Tür: ${v.grund}`); }
        else {
          zaehle(`Mail: ${v.grund ?? v.status}`);
          // Drei Fehlschläge hintereinander heißen: Es klemmt am Versand, nicht am Menschen.
          if (++fehlerInFolge >= 3) { erg.grund = `Versand klemmt (${v.grund ?? v.status}) — Lauf beendet`; break; }
        }
      } catch (err) {
        heuteNicht.set(f.personId, tag);
        zaehle(String((err as Error)?.message || err));
        console.error(`[VORSORGE-MAIL] Person ${f.personId}:`, err);
        if (++fehlerInFolge >= 3) { erg.grund = "Drei Fehler hintereinander — Lauf beendet"; break; }
      }
    }
    if (!opts.trocken && erg.mails) console.log(`[VORSORGE-MAIL] Kreis ${e.kreis}: ${erg.mails} Mails (heute ${heute + erg.mails}/${tagesdeckel})`);
    return erg;
  } finally {
    if (!opts.trocken) taktLaeuft = false;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS CHEFBÜRO › MAILWERK — Zahlen, Vorschau, Prüfversand, Freigeben, Anhalten
// ═══════════════════════════════════════════════════════════════════════════
export interface VorsorgeChefStand {
  einstellungen: VorsorgeEinstellungen;
  kreise: Record<VorsorgeKreis, { gesamt: number; offen: number; versandt: number }>;
  gesperrt: { grund: VorsorgeSperrgrund; text: string; anzahl: number }[];
  bezahlt: number;
  heute: { versandt: number; deckel: number };
  fenster: string;
  /** E-655: Deckel und Sendezeit je Kreis — für die Frage vor „Freigeben“. */
  takt: Record<VorsorgeKreis, { deckel: number; fenster: string }>;
  zustellung: { versandt: number; ruecklaeufer: number; spam: number };
  partner: { name: string; rolle: string; freieTermine: number; sperre: string | null }[];
  naechste: Record<VorsorgeKreis, { name: string; mail: string }[]>;
  trichter: { versandt: number; geoeffnet: number; ueberblick: number; gebucht: number };
  /** E-617: die Terminseite für Kunden offen? */
  seiteOffen: boolean;
  protokoll: { zeit: string; text: string; wer: string }[];
  testAdresse: string;
}

const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
function fensterText(kreis: VorsorgeKreis): string { const f = vorsorgeFenster(kreis); return `${hhmm(f.abMin)}–${hhmm(f.bisMin)}`; }

async function protokollLesen(anzahl = 8): Promise<VorsorgeChefStand["protokoll"]> {
  try {
    const zeilen = (await sqlPool`
      SELECT l.zeit, l.notiz, l.stufe, l.agent_id,
             COALESCE(NULLIF(ag.name, ''), NULLIF(TRIM(CONCAT_WS(' ', ag.first_name, ag.last_name)), '')) AS name
        FROM fiaon_admin_log l LEFT JOIN fiaon_agents ag ON ag.id = l.agent_id
       WHERE l.ziel LIKE ${PROTOKOLL_ZIEL + "%"}
       ORDER BY l.zeit DESC, l.id DESC LIMIT ${anzahl}`) as any[];
    return zeilen.map((z) => ({
      zeit: new Date(z.zeit).toISOString(), text: String(z.notiz ?? ""),
      wer: z.name ? String(z.name) : z.agent_id ? `Mitarbeiter #${z.agent_id}` : z.stufe === "inhaber" ? "Inhaber" : "Chefbüro",
    }));
  } catch { return []; }
}

export async function vorsorgeChefStand(): Promise<VorsorgeChefStand> {
  await tabellenBereit();
  const { koopVorsorgePartner, koopLieferStand, koopFreieTermine, koopSchalterAus } = await import("./fiaon-koop-lieferung");
  const { koopDatenAus } = await import("./fiaon-global-angebot-koop");
  const [einstellungen, menschen, heute, zeilen, protokoll, test] = await Promise.all([
    vorsorgeEinstellungen(), menschenLesen(null, sqlPool, { privat: true }), vorsorgeHeuteVersandt(), koopVorsorgePartner(), protokollLesen(),
    sqlPool`SELECT value FROM fiaon_settings WHERE key = 'mail_test_adresse'` as Promise<any[]>,
  ]);
  const kreise: VorsorgeChefStand["kreise"] = { gruen: { gesamt: 0, offen: 0, versandt: 0 }, gruen_gelb: { gesamt: 0, offen: 0, versandt: 0 }, alle: { gesamt: 0, offen: 0, versandt: 0 }, privat: { gesamt: 0, offen: 0, versandt: 0 } };
  const gesperrt = new Map<VorsorgeSperrgrund, number>();
  const naechste: VorsorgeChefStand["naechste"] = { gruen: [], gruen_gelb: [], alle: [], privat: [] };
  for (const m of menschen) {
    const g = vorsorgeSperrgrund(m.merkmale);
    if (g && m.merkmale.bezahlt) gesperrt.set(g, (gesperrt.get(g) ?? 0) + 1);
    for (const k of VORSORGE_KREISE) {
      if (vorsorgeSperrgrund(m.merkmale, k) !== null || !imVorsorgeKreis(k, m.merkmale)) continue;
      kreise[k].gesamt++;
      if (m.merkmale.versandt) kreise[k].versandt++;
      else {
        kreise[k].offen++;
        if (naechste[k].length < 8) naechste[k].push({ name: `${m.vorname} ${m.nachname}`.trim() || "Ohne Namen", mail: maske(m.email) });
      }
    }
  }
  const partner: VorsorgeChefStand["partner"] = [];
  for (const z of zeilen) {
    const d = koopDatenAus(z);
    const stand = await koopLieferStand(z);
    partner.push({
      name: vorsorgePartnerName(d.partner), rolle: vorsorgeRollenZeile(koopSchalterAus(z).rolle, d.partner.anrede),
      freieTermine: stand.sperre ? 0 : (await koopFreieTermine(z)).length, sperre: stand.sperre,
    });
  }
  const [t] = (await sqlPool`
    SELECT (SELECT COUNT(*) FROM fiaon_mail_log WHERE event = ANY(${[...VORSORGE_EINLADUNGEN]}) AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt')::int AS versandt,
           (SELECT COUNT(*) FROM fiaon_vorsorge_ueberblick WHERE link_geoeffnet_am IS NOT NULL)::int AS geoeffnet,
           (SELECT COUNT(*) FROM fiaon_vorsorge_ueberblick WHERE gespeichert_am IS NOT NULL AND themen <> '[]'::jsonb)::int AS ueberblick,
           (SELECT COUNT(*) FROM fiaon_koop_einwilligungen e JOIN fiaon_koop_kontakte k ON k.einwilligung_id = e.id
             WHERE e.fassung = ${VORSORGE_FASSUNG} AND k.status <> 'storniert')::int AS gebucht`) as any[];
  return {
    einstellungen, kreise,
    gesperrt: Array.from(gesperrt.entries()).sort((a, b) => b[1] - a[1]).map(([grund, anzahl]) => ({ grund, text: VORSORGE_SPERRGRUND_TEXT[grund], anzahl })),
    bezahlt: menschen.filter((m) => m.merkmale.bezahlt).length,
    heute: { versandt: heute, deckel: vorsorgeTagesdeckel(einstellungen.kreis) },
    fenster: `${fensterText(einstellungen.kreis)} Uhr`,
    takt: Object.fromEntries(VORSORGE_KREISE.map((k) => [k, { deckel: vorsorgeTagesdeckel(k), fenster: `${fensterText(k)} Uhr` }])) as VorsorgeChefStand["takt"],
    zustellung: await vorsorgeZustellung(),
    partner, naechste,
    trichter: { versandt: Number(t?.versandt ?? 0), geoeffnet: Number(t?.geoeffnet ?? 0), ueberblick: Number(t?.ueberblick ?? 0), gebucht: Number(t?.gebucht ?? 0) },
    protokoll, testAdresse: String(test?.[0]?.value ?? "").trim(),
    seiteOffen: await (await import("./fiaon-vorsorge")).vorsorgeSeiteOffen(),
  };
}

/** Wessen echte Daten Vorschau und Prüfversand zeigen: der Nächste im Kreis — sonst ein erfundener Mensch. */
async function vorschauMensch(kreis: VorsorgeKreis): Promise<Pick<VorsorgeMensch, "personId" | "email" | "vorname" | "nachname"> & { echt: boolean }> {
  const [m] = await vorsorgeKandidaten(kreis, 1, { ruecksicht: false });
  return m ? { ...m, echt: true } : { personId: 0, email: "max.mustermann@example.com", vorname: "Max", nachname: "Mustermann", echt: false };
}

/** VORSCHAU — rendert nur, sendet nie. Knopf und Abmeldelink zeigen auf die Vorschau-Seite. */
export async function vorsorgeVorschau(kreisRoh: unknown): Promise<{ html: string; betreff: string; fuer: string; fehlend: string[] }> {
  const kreis = vorsorgeKreisAus(kreisRoh);
  const m = await vorschauMensch(kreis);
  const { mailRendern } = await import("../mail/motor");
  const event = vorsorgeEventFuer("erste", kreis);
  const r = mailRendern(event, { ...(await vorsorgeNutzlast(m, { vorschau: true })), entgelt_satz: await vorsorgeEntgeltSatz() });
  if (!r) throw new Error(`Vorlage ${event} fehlt im Motor`);
  return { html: r.html, betreff: r.betreff, fuer: m.echt ? `${m.vorname} ${m.nachname} (${maske(m.email)})` : "Beispiel (niemand im Kreis offen)", fehlend: r.fehlend };
}

/** Der erfundene Mensch des Prüfversands — nie ein Kunde (Gutachten 09.11.). */
export const VORSORGE_MUSTER = { personId: 0, email: "max.mustermann@example.com", vorname: "Max", nachname: "Mustermann" } as const;

/**
 * Wohin der Prüfversand geht — rein (Prüfstand). Gutachten 09.11. (E-487 Nachbesserung): NUR an die gespeicherte Testadresse des
 * Mailwerks (sonst BETREIBER_MAIL des Servers). `gewuenscht` ist, was die Karte schickt (das Eingabefeld oben); weicht es ab, ist
 * die neue Adresse noch nicht gespeichert — dann geht nichts raus. Vorher ging der Prüfversand an jede Adresse aus der Anfrage.
 */
export function vorsorgePruefAdresse(gewuenscht: unknown, gespeichert: unknown): { ok: true; an: string } | { ok: false; error: string } {
  const an = String(gespeichert ?? "").trim();
  const wunsch = String(gewuenscht ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(an)) return { ok: false, error: "Keine gültige Testadresse — bitte oben im Mailwerk eintragen und speichern." };
  if (wunsch && wunsch.toLowerCase() !== an.toLowerCase()) {
    return { ok: false, error: `Der Prüfversand geht nur an die gespeicherte Testadresse (${an}) — bitte die neue Adresse oben erst speichern.` };
  }
  return { ok: true, an };
}

/** Die Nutzlast des Prüfversands: Beispielname, Knopf und Abmeldelink auf die Vorschau-Seite, als Test markiert. */
export async function vorsorgePruefNutzlast(an: string): Promise<MakeWebhookPayload> {
  return { ...(await vorsorgeNutzlast(VORSORGE_MUSTER, { vorschau: true, an })), test: true };
}

/** PRÜFVERSAND an die gespeicherte Testadresse — dieselbe Mail wie die Vorschau mit Beispielnamen, als Test im Protokoll, nie an einen Kunden. */
export async function vorsorgePruefversand(anRoh: unknown, kreisRoh?: unknown): Promise<{ ok: true; meldung: string } | { ok: false; error: string }> {
  const [s] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = 'mail_test_adresse'`) as any[];
  const wahl = vorsorgePruefAdresse(anRoh, String(s?.value ?? "").trim() || process.env.BETREIBER_MAIL || "");
  if (!wahl.ok) return wahl;
  const an = wahl.an;
  const event = vorsorgeEventFuer("erste", vorsorgeKreisAus(kreisRoh));
  const nutzlast = { ...(await vorsorgePruefNutzlast(an)), entgelt_satz: await vorsorgeEntgeltSatz() };
  const motor = await import("../mail/motor");
  const r = await motor.mailDirektSenden(event, nutzlast);
  const { mailProtokoll } = await import("./fiaon-mail-log");
  await mailProtokoll({
    event, empfaenger: an, status: r.ok ? "versandt" : "fehlgeschlagen", grund: r.ok ? (r.grund ?? null) : (r.grund ?? "unbekannt"),
    ausgeloestVon: "Prüfversand (Mailwerk › Vorsorge-Überblick)", brevoMessageId: r.messageId,
  });
  // Als Test markieren — zählt gegen keinen Deckel und nicht als „schon bekommen“ (Muster Prüfversand im Mailwerk).
  await sqlPool`UPDATE fiaon_mail_log SET art = 'test' WHERE id = (SELECT MAX(id) FROM fiaon_mail_log WHERE event = ${event} AND empfaenger = ${an})`.catch(() => {});
  return r.ok
    ? { ok: true, meldung: `Prüfversand an ${an} raus (Brevo ${r.messageId ?? "ohne Id"}), mit dem Beispielnamen Max Mustermann. Knopf und Abmeldelink führen auf die Vorschau-Seite.` }
    : { ok: false, error: r.grund ?? "Prüfversand fehlgeschlagen." };
}

/**
 * „FREIGEBEN“ — Justins Knopf (Route: nur Inhaber): Kreis und Schalter in EINER Buchung, dazu wer und wann. Ohne aktiven
 * Vorsorge-Partner oder ohne offenen Empfänger im Kreis geht es nicht (die Seite hätte nichts zu buchen bzw. es gäbe nichts zu
 * senden). Ist beim aktiven Partner gerade kein Termin frei, geht Freigeben trotzdem — der Takt wartet dann (partnerBuchbar).
 */
export async function vorsorgeFreigeben(kreisRoh: unknown, wer: string): Promise<{ ok: true; vorher: VorsorgeEinstellungen; nachher: VorsorgeEinstellungen; offen: number } | { ok: false; error: string }> {
  if (!(VORSORGE_KREISE as readonly string[]).includes(String(kreisRoh ?? ""))) return { ok: false, error: "Bitte zuerst einen Kreis wählen." };
  const kreis = vorsorgeKreisAus(kreisRoh);
  if (!(await partnerAktiv())) return { ok: false, error: "Es gibt keinen aktiven Vorsorge-Partner — ohne Partner hätte die Seite nichts zu buchen." };
  const { vorsorgeSeiteOffen } = await import("./fiaon-vorsorge");
  if (!(await vorsorgeSeiteOffen())) return { ok: false, error: "Erst die Terminseite für Kunden öffnen (Knopf darüber) — sonst führt die Mail auf eine geschlossene Seite." };
  const offen = (await vorsorgeKandidaten(kreis, 100_000, { ruecksicht: false })).length;
  if (!offen) return { ok: false, error: `Im Kreis „${VORSORGE_KREIS_TEXT[kreis].titel}“ wartet niemand mehr auf die Mail.` };
  const vorher = await vorsorgeEinstellungen();
  const freigabe = JSON.stringify({ am: new Date().toISOString(), von: wer.slice(0, 120), kreis, angehaltenAm: null, angehaltenVon: null });
  await (sqlPool as any).begin(async (tx: Lauf) => {
    for (const [key, value] of [[VORSORGE_SCHALTER.kreis, kreis], [VORSORGE_SCHALTER.freigabe, freigabe], [VORSORGE_SCHALTER.an, "1"]] as const) {
      await tx`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${key}, ${value}, NOW())
               ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()`;
    }
  });
  return { ok: true, vorher, nachher: await vorsorgeEinstellungen(), offen };
}

/** „ANHALTEN“ — ab sofort nichts mehr (der laufende Lauf fragt vor jeder Mail). Kreis und Freigabe bleiben zur Nachsicht stehen. */
export async function vorsorgeAnhalten(wer: string): Promise<{ ok: true; nachher: VorsorgeEinstellungen }> {
  const vorher = await vorsorgeEinstellungen();
  const freigabe = vorher.freigabe ? JSON.stringify({ ...vorher.freigabe, angehaltenAm: new Date().toISOString(), angehaltenVon: wer.slice(0, 120) }) : null;
  await (sqlPool as any).begin(async (tx: Lauf) => {
    await tx`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${VORSORGE_SCHALTER.an}, '0', NOW())
             ON CONFLICT (key) DO UPDATE SET value = '0', updated_at = NOW()`;
    if (freigabe) {
      await tx`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${VORSORGE_SCHALTER.freigabe}, ${freigabe}, NOW())
               ON CONFLICT (key) DO UPDATE SET value = ${freigabe}, updated_at = NOW()`;
    }
  });
  return { ok: true, nachher: await vorsorgeEinstellungen() };
}

/** Für den Protokoll-Satz im Chefbüro: „Kreis Grün + Gelb, 163 offen, höchstens 60 am Tag, 09:00–19:00 Uhr“. */
export function freigabeSatz(kreis: VorsorgeKreis, offen: number): string {
  return `Kreis „${VORSORGE_KREIS_TEXT[kreis].titel}“, ${offen} offen, höchstens ${vorsorgeTagesdeckel(kreis)} am Tag, ${fensterText(kreis)} Uhr Berlin, je Mensch eine Mail`;
}
export { PROTOKOLL_ZIEL as VORSORGE_PROTOKOLL_ZIEL };
