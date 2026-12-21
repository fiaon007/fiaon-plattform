-- 145 — Leads anrufen: Justins Anrufseite für FIAON Global (E-611, 21.12.2026)
-- Laufzeit-Gegenstücke (gleiche Anweisungen, idempotent): dialerBereit in server/lib/fiaon-global-dialer.ts,
-- ensureFirmen in server/routes/fiaon-firmen.ts.

-- Eine Zeile je Anruf von dieser Seite. Sie entsteht vor dem Wählen (POST /telefon/ausweis) und trägt den Weg danach:
-- ki_status  wartet, laeuft, fertig, fehler, entfaellt — die Auswertung der Abschrift, unabhängig von fiaon_calls.transkript_status
-- ki         was die KI vorschlägt (Ergebnis, Rückruf, Aufgaben, Mail), jede Handlung mit Beleg aus dem Gespräch
-- ergebnis   was gilt; ergebnis_von = justin, ki oder technik
-- log_id     die eine Anruf-Zeile im Firmenverlauf (nie zwei Anrufe für ein Gespräch)
CREATE TABLE IF NOT EXISTS fiaon_dialer_anruf (
  call_id INTEGER PRIMARY KEY,
  firma_id INTEGER,
  angebot_id INTEGER,
  agent_id INTEGER,
  gruppe TEXT,
  ergebnis TEXT,
  ergebnis_von TEXT,
  ergebnis_am TIMESTAMPTZ,
  ki_status TEXT NOT NULL DEFAULT 'wartet',
  ki_versuche INTEGER NOT NULL DEFAULT 0,
  ki_naechster_am TIMESTAMPTZ,
  ki_grund TEXT,
  ki JSONB,
  ki_am TIMESTAMPTZ,
  erledigt JSONB NOT NULL DEFAULT '[]'::jsonb,
  uebernommen_am TIMESTAMPTZ,
  log_id INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS fiaon_dialer_anruf_ki_idx ON fiaon_dialer_anruf (ki_status, ki_naechster_am);
CREATE INDEX IF NOT EXISTS fiaon_dialer_anruf_firma_idx ON fiaon_dialer_anruf (firma_id, created_at DESC) WHERE firma_id IS NOT NULL;

-- Die Lead-Karte: wem der eingetragene Rückruf gehört (leer = der zuständigen Person, wie bisher) und die geprüfte Website
-- (Stufe bestaetigt = Justin hat sie gesehen, sonst leer; dazu, woher sie kommt und wann). Nur neue, leere Spalten: keine
-- Umschreibung der Tabelle.
-- Beide Firmen-Tabellen legt der Server beim ersten Gebrauch an, eine frische Datenbank hat sie hier noch nicht.
DO $$
BEGIN
  IF to_regclass('fiaon_firmen_leads') IS NOT NULL THEN
    ALTER TABLE fiaon_firmen_leads
      ADD COLUMN IF NOT EXISTS rueckruf_agent_id INTEGER,
      ADD COLUMN IF NOT EXISTS website_stufe TEXT,
      ADD COLUMN IF NOT EXISTS website_quelle TEXT,
      ADD COLUMN IF NOT EXISTS website_am TIMESTAMPTZ;
  END IF;
  -- Das Gesprächsprotokoll bekommt eine eigene Art. Vorher (E-595) stand es als art anruf mit ergebnis protokoll da, zählte als
  -- zweiter Anruf und verdeckte das echte Ergebnis.
  IF to_regclass('fiaon_firmen_log') IS NOT NULL THEN
    UPDATE fiaon_firmen_log SET art = 'protokoll', ergebnis = NULL WHERE art = 'anruf' AND ergebnis = 'protokoll';
  END IF;
END $$;
