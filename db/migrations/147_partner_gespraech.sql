-- ═══════════════════════════════════════════════════════════════════════════
-- 147 · GESPRÄCH BEIM PARTNER: THEMEN, VERSCHIEBEN, ABSAGE, ERGEBNIS, ERINNERUNG (E-617, 21.12.2026)
--
-- Die Lieferstrecke (111, 112) kennt je Kontakt ein Thema und einen Termin. Für die Terminseite und den neuen Partnerbereich:
--   themen              die gewählten Themen als Liste von Schlüsseln (jsonb) — `thema` bleibt der lesbare Text
--   kal_sequenz         zählt jede Änderung am Termin (SEQUENCE im Kalender: „derselbe Termin, geändert“)
--   geaendert_am        letzte Änderung am Termin (DTSTAMP)
--   verschoben_am/_von/_anzahl   wer zuletzt verschoben hat („kunde“ oder „partner“) und wie oft
--   abgesagt_am/_von    der Termin entfällt — das eine Zeichen dafür (vorher blieb ein widerrufener Termin beim Partner stehen
--                       und seine Uhrzeit für andere Kunden gesperrt)
--   ergebnis/_am        gefuehrt · folgetermin · nicht_erreicht — vom Partner, nur OB, nie WORÜBER
--   partner_gesehen_am  wann der Partner den Termin zum ersten Mal gesehen hat (Zeichen „Neu“)
--   erinnert_tag_am / erinnert_stunde_am   Erinnerungen an den Kunden, je genau einmal je Termin
-- Nur ADD COLUMN IF NOT EXISTS ohne teure Standardwerte. Der Server führt die Datei nur aus, wenn eine Spalte fehlt.
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS themen JSONB;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS kal_sequenz INTEGER NOT NULL DEFAULT 0;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS geaendert_am TIMESTAMPTZ;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS verschoben_am TIMESTAMPTZ;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS verschoben_von VARCHAR(12);
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS verschoben_anzahl INTEGER NOT NULL DEFAULT 0;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS abgesagt_am TIMESTAMPTZ;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS abgesagt_von VARCHAR(12);
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS ergebnis VARCHAR(16);
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS ergebnis_am TIMESTAMPTZ;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS partner_gesehen_am TIMESTAMPTZ;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS erinnert_tag_am TIMESTAMPTZ;
ALTER TABLE fiaon_koop_kontakte ADD COLUMN IF NOT EXISTS erinnert_stunde_am TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS fiaon_koop_kontakte_termin ON fiaon_koop_kontakte (termin_beginn) WHERE abgesagt_am IS NULL;
