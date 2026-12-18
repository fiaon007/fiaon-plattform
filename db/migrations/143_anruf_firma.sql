-- E-595 Nachtrag (18.12.2026): Ein Anruf kann zu einem Firmen-Lead gehören (FIAON Global, noch keine Person).
-- Das Gesprächsprotokoll geht dann in den Firmenverlauf (fiaon_firmen_log).
ALTER TABLE fiaon_calls ADD COLUMN IF NOT EXISTS firma_id INTEGER;
