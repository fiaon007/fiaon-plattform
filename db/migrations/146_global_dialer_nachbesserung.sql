-- 146 — Leads anrufen, Nachbesserung nach der Gegenprüfung (E-611, 21.12.2026)
-- Laufzeit-Gegenstück (gleiche Anweisung, idempotent): dialerBereit in server/lib/fiaon-global-dialer.ts.
--
-- offen_bis     so lange liegt das Gespräch gerade vor Justin (die Seite meldet sich alle 20 Sekunden) — so lange bucht die KI nichts allein
-- spaeter_am    er hat „Später entscheiden“ geklickt — dann bucht die KI dieses Gespräch nie allein
-- auftraege_zu  die Anruf-Aufträge, die dieses Ergebnis geschlossen hat — nach einer Berichtigung gehen genau diese wieder auf
DO $$
BEGIN
  IF to_regclass('fiaon_dialer_anruf') IS NOT NULL THEN
    ALTER TABLE fiaon_dialer_anruf
      ADD COLUMN IF NOT EXISTS offen_bis TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS spaeter_am TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS auftraege_zu JSONB NOT NULL DEFAULT '[]'::jsonb;
  END IF;
END $$;
