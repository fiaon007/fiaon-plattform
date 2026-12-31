-- 149 — FIAON Global: neue Leads zuerst in die Prüfung, Anruf nur bei Hilfe-Wunsch (E-692, 31.12.2026)
-- Laufzeit-Gegenstück: leadTaktSchema in server/lib/fiaon-lead-takt.ts (gleiche Anweisungen, idempotent, nie im Eingang).
--   ohne_anruf_am  der Lead geht zuerst in die Prüfung (E-Mail und WhatsApp): keine Anruf-Aufgabe, keine Meldung, keine Erinnerungsleiter
--   anruf_ab       daraus wurde später doch ein Anruf (Rückruf-Wunsch, Sicherheitsnetz): Die Leiter 15/60/120 zählt ab hier
--   netz_am/_grund das Sicherheitsnetz hat gegriffen (drei Stunden ohne Prüfung, Mail, WhatsApp und Termin) — einmal je Lead
-- Einstellung (fiaon_settings, keine Spalte): lead_anruf_neu_an — fehlt sie, gilt der neue Ablauf (keine Aufgabe).
ALTER TABLE IF EXISTS fiaon_lead_takt ADD COLUMN IF NOT EXISTS ohne_anruf_am TIMESTAMPTZ;
ALTER TABLE IF EXISTS fiaon_lead_takt ADD COLUMN IF NOT EXISTS anruf_ab TIMESTAMPTZ;
ALTER TABLE IF EXISTS fiaon_lead_takt ADD COLUMN IF NOT EXISTS netz_am TIMESTAMPTZ;
ALTER TABLE IF EXISTS fiaon_lead_takt ADD COLUMN IF NOT EXISTS netz_grund TEXT;
