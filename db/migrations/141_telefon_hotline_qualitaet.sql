-- 141 — Telefon & Hotline (E-585, 17.12.2026)
-- qualitaet  = Messwerte eines Gesprächs aus dem Browser (Sprachnote MOS, Laufzeit, Schwankung, Verlust, Edge, Codec)
-- aufbau_ms  = Klick auf „Anrufen" bis „es klingelt beim Kunden" in Millisekunden
-- weg        = 'handy', wenn über „Über mein Handy anrufen" (Handy-Brücke) telefoniert wurde; sonst NULL (Browser)
-- Nur neue, leere Spalten ohne Vorgabewert: keine Umschreibung der Tabelle, Sperre nur für einen Augenblick (der Lauf setzt lock_timeout 5 s).
ALTER TABLE fiaon_calls
  ADD COLUMN IF NOT EXISTS qualitaet JSONB,
  ADD COLUMN IF NOT EXISTS aufbau_ms INTEGER,
  ADD COLUMN IF NOT EXISTS weg TEXT;
