-- E-585 Nachtrag 3 (17.12.2026): Warteschleife der Hotline.
-- Der Stand der Rufe ans Team je eingehendem Anruf: gestartet, Kennungen, vorbei, wer angenommen hat.
ALTER TABLE fiaon_calls ADD COLUMN IF NOT EXISTS hotline_beine JSONB;
