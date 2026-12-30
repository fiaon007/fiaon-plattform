// ═══════════════════════════════════════════════════════════════════════════
// DIE STUFEN DER GLOBAL-LEADS AN META (30.12.2026, E-668)
//
// Global wirbt mit Facebook-Formularen. Meta erfuhr bisher nur, dass jemand ein Formular abgeschickt hat, und suchte
// deshalb Menschen, die gern Formulare abschicken. Dieser Lauf meldet, was danach geschah: Lead eingegangen, Gespräch
// geführt, Prüfung gestartet, Vertrag angenommen, erste Zahlung bankbestätigt.
//
// ── WAS HINAUSGEHT ────────────────────────────────────────────────────────
// Nur die Lead-Kennung (die hat Meta selbst vergeben), der Name der Stufe und ihr Zeitpunkt. Kein Name, keine Mail, kein
// Telefon, kein Betrag, keine Auftragsnummer. Mail und Person dienen nur hier im Haus der Zuordnung.
//
// ── WARUM ABLESEN STATT EINHÄNGEN ─────────────────────────────────────────
// Gespräche, Einreichungen, Annahmen und Zahlungen entstehen an über einem Dutzend Stellen. Der Lauf liest den Stand im
// Takt „meta_messung“ (alle 3 Minuten) und reiht ein, was neu ist; die Kennung je Lead und Stufe verhindert Doppeltes.
//
// ── DREI RIEGEL ───────────────────────────────────────────────────────────
// 1. Schalter meta_messung_crm_global_an (Vorgabe AUS) UND meta_messung_crm_an — geprüft hier, beim Einreihen und beim Senden.
// 2. Zeitfenster: Formulare der letzten 90 Tage, Ereignisse der letzten sechs. (Bis 30.12.2026, 14 Uhr galt: nur Formulare
//    nach dem ersten Einschalten. Entschieden von der Geschäftsführung: alle laufenden Leads zählen.)
// 3. Abgemeldete, private und gesperrte Kontakte nie (Kontakt-Sperre E-580 und Werbesperre = der Weg für einen Widerspruch).
//    Lässt sich die Werbesperre nicht lesen, bricht der Lauf ab und versucht es in drei Minuten wieder — nie „im Zweifel melden“.
//
// Die Regeln selbst sind rein und stehen in shared/fiaon-meta-global-stufen.ts. Hier wird nur gelesen und eingereiht.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { capiTabellen, crmEreignis, ereignisId, globalStufenAn } from "./fiaon-meta-capi";
import { kontaktSperrenListe } from "./fiaon-kontakt-sperre";
import { werbesperreAnAdresse } from "./fiaon-mail-frequenz";
import { sperreTrifft } from "../../shared/fiaon-kontakt-sperre";
import { angebotKontakt } from "../../shared/fiaon-global-backoffice";
import { GLOBAL_LEAD_TAGE, GLOBAL_STUFEN_TAGE, globalMeldungen, type GlobalMeldung, type StufenGespraech, type StufenLead, type StufenVertrag } from "../../shared/fiaon-meta-global-stufen";

type Lauf = typeof sqlPool;
const zahl = (v: unknown): number | null => (v != null && Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);

/** Der Stand aus der Datenbank, als Meldungen. Liest nur. */
export async function globalStufenLesen(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<GlobalMeldung[]> {
  const ab = new Date(jetzt.getTime() - GLOBAL_LEAD_TAGE * 86_400_000);
  const fenster = new Date(jetzt.getTime() - GLOBAL_STUFEN_TAGE * 86_400_000);
  // selbst_angebot_id legt erst die Selbst-Prüfung an (E-599) — über to_jsonb gelesen, damit eine fehlende Spalte nicht stört.
  const leadZeilen = (await lauf`
    SELECT m.meta_lead_id, m.erstellt_am, m.gesehen_am, a.id AS anfrage_id, a.status, a.email, a.telefon,
           COALESCE(a.person_id, f.person_id) AS person_id, w.firma_id, w.abgemeldet_am,
           to_jsonb(w)->>'selbst_angebot_id' AS selbst_angebot_id, f.email AS karte_email, f.telefon AS karte_telefon
      FROM fiaon_meta_leads m
      JOIN fiaon_anfragen a ON a.id = m.global_anfrage_id
      LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = a.id
      LEFT JOIN fiaon_firmen_leads f ON f.id = w.firma_id
     WHERE m.weg NOT IN ('meta_test', 'meta_ungueltig') AND a.art = 'global' AND a.ist_test IS NOT TRUE
       AND m.erstellt_am >= ${ab}`) as any[];
  if (!leadZeilen.length) return [];

  const sperren = (await kontaktSperrenListe({ limit: 500 }, lauf)).aktiv;
  const leads: StufenLead[] = leadZeilen.map((z) => {
    const personId = zahl(z.person_id), firmaId = zahl(z.firma_id);
    return {
      metaLeadId: String(z.meta_lead_id), erstelltAm: z.erstellt_am, eingangAm: z.gesehen_am, anfrageId: Number(z.anfrage_id), firmaId, personId,
      emails: [z.email, z.karte_email], selbstAngebotId: zahl(z.selbst_angebot_id),
      gesperrt: z.status === "privat" || !!z.abgemeldet_am || sperren.some((s) =>
        sperreTrifft(s, { personIds: [personId], firmaId, email: z.email, telefon: z.telefon })
        || sperreTrifft(s, { email: z.karte_email, telefon: z.karte_telefon })),
    };
  });

  // Geführt heißt wie im Cockpit: Termin erledigt oder Ergebnis „Gespräch geführt“ an der Karte.
  const gespraeche = ((await lauf`
    SELECT g.firma_id, g.anfrage_id, COALESCE(t.erledigt_am, t.updated_at) AS am
      FROM fiaon_lead_gespraech g JOIN fiaon_termine t ON t.id = g.termin_id
     WHERE t.status = 'erledigt' AND COALESCE(t.erledigt_am, t.updated_at) > ${fenster}
    UNION ALL
    SELECT l.firma_id, NULL::int AS anfrage_id, l.created_at AS am
      FROM fiaon_firmen_log l
     WHERE l.art = 'global' AND l.ergebnis = 'gespraech_gefuehrt' AND l.created_at > ${fenster}`) as any[])
    .map((z): StufenGespraech => ({ firmaId: zahl(z.firma_id), anfrageId: zahl(z.anfrage_id), am: z.am }));

  // Angebote: Prüfung (Auftrag eingereicht oder Prüfung vor dem Auftrag), Annahme, früheste bezahlte Rechnung. Tests,
  // Stornos, zurückgezogene Angebote und Kooperationen zählen nicht. schalter kann als JSON-Text verpackt sein (E-238).
  const angebote = (await lauf`
    SELECT g.id, g.person_id, g.kunde, g.angenommen_am,
           s.schalter->'pruefung'->>'eingereichtAm' AS eingereicht_am, s.schalter->'pruefAnfrage'->>'am' AS anfrage_am,
           LEAST((SELECT MIN(t.bezahlt_am) FROM fiaon_global_angebot_teile t WHERE t.angebot_id = g.id AND t.entfallen_am IS NULL),
                 (SELECT MIN(a.bezahlt_am) FROM fiaon_global_auftraege a WHERE a.angebot_id = g.id)) AS bezahlt_am
      FROM fiaon_global_angebote g
      CROSS JOIN LATERAL (SELECT CASE WHEN jsonb_typeof(g.schalter) = 'string' THEN (g.schalter #>> '{}')::jsonb ELSE g.schalter END AS schalter) s
     WHERE g.zurueckgezogen_am IS NULL AND g.fassung NOT LIKE 'IA-KOOP%'
       AND NOT EXISTS (SELECT 1 FROM fiaon_global_auftraege a WHERE a.angebot_id = g.id AND (a.ist_test_am IS NOT NULL OR a.storniert_am IS NOT NULL))
       AND (g.updated_at > ${fenster} OR g.angenommen_am > ${fenster}
         OR EXISTS (SELECT 1 FROM fiaon_global_angebot_teile t WHERE t.angebot_id = g.id AND t.bezahlt_am > ${fenster})
         OR EXISTS (SELECT 1 FROM fiaon_global_auftraege a WHERE a.angebot_id = g.id AND a.bezahlt_am > ${fenster}))`) as any[];
  // Aufträge direkt von der Website (ohne Angebot).
  const auftraege = (await lauf`
    SELECT person_id, email, unterschrieben_am, bezahlt_am
      FROM fiaon_global_auftraege
     WHERE angebot_id IS NULL AND ist_test_am IS NULL AND storniert_am IS NULL AND unterschrieben_am IS NOT NULL
       AND (unterschrieben_am > ${fenster} OR bezahlt_am > ${fenster})`) as any[];
  const vertraege: StufenVertrag[] = [
    ...angebote.map((z): StufenVertrag => {
      const zeiten = [z.anfrage_am, z.eingereicht_am].filter((t) => t && !Number.isNaN(Date.parse(t))).sort((a, b) => Date.parse(a) - Date.parse(b));
      return {
        angebotId: Number(z.id), personId: zahl(z.person_id), email: angebotKontakt(z.kunde).email,
        pruefungAm: zeiten[0] ?? null, vertragAm: z.angenommen_am, zahlungAm: z.bezahlt_am,
      };
    }),
    ...auftraege.map((z): StufenVertrag => ({
      angebotId: null, personId: zahl(z.person_id), email: z.email ?? null, pruefungAm: null, vertragAm: z.unterschrieben_am, zahlungAm: z.bezahlt_am,
    })),
  ];
  return globalMeldungen({ leads, gespraeche, vertraege, jetzt });
}

/** Neue Stufen in die Warteschlange legen. Ausgeschaltet: eine Abfrage der Einstellung, sonst nichts. `opt` nur für den Prüfstand. */
export async function globalStufenEinreihen(
  lauf: Lauf = sqlPool,
  opt: { jetzt?: Date; werbesperre?: (email: string) => Promise<boolean> } = {},
): Promise<{ aus: boolean; eingereiht: number }> {
  if (!(await globalStufenAn(lauf))) return { aus: true, eingereiht: 0 };
  const gesperrt = opt.werbesperre ?? ((email: string) => werbesperreAnAdresse(email));
  const alle = await globalStufenLesen(opt.jetzt ?? new Date(), lauf);
  if (!alle.length) return { aus: false, eingereiht: 0 };
  await capiTabellen(lauf);
  const da = new Set(((await lauf`
    SELECT ereignis_id FROM fiaon_meta_capi WHERE ereignis_id = ANY(${alle.map((m) => ereignisId(m.stufe, m.metaLeadId))})`) as any[]).map((z) => String(z.ereignis_id)));
  let eingereiht = 0;
  for (const m of alle) {
    if (da.has(ereignisId(m.stufe, m.metaLeadId))) continue;
    let sperre = false;
    for (const email of m.emails) sperre ||= await gesperrt(email);
    if (sperre) continue;
    if ((await crmEreignis(m.stufe, { metaLeadId: m.metaLeadId, zeit: m.am }, lauf)) === "eingereiht") eingereiht++;
  }
  if (eingereiht) console.log(`[META-MESSUNG] ${eingereiht} Global-Stufe(n) eingereiht`);
  return { aus: false, eingereiht };
}
