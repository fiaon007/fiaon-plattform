-- 140 — WhatsApp nach einem nicht erreichten Anruf (E-580 Punkt 3, 17.12.2026, Meeting 16.12.)
-- Laufzeit-Gegenstück: mbSchema in server/lib/fiaon-mara-business.ts (gleiche Anweisung, idempotent).
-- anruf_ne_am = wann diese Nummer zuletzt die „nicht erreicht“-WhatsApp nach einem Anruf bekam (atomar beansprucht → höchstens
-- einmal in 24 Stunden, auch wenn Ergebnis-Knopf und Telefon-Rückmeldung gleichzeitig kommen). Der Schalter steht in fiaon_settings
-- (wa_anruf_nicht_erreicht_an, Standard aus).
ALTER TABLE fiaon_wa_global ADD COLUMN IF NOT EXISTS anruf_ne_am TIMESTAMPTZ;
