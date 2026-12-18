-- E-585 Nachtrag 9 Teil 2 (18.12.2026): Weiterleiten an einen Kollegen.
-- An der Zeile, von der weitergeleitet wird: wer klingelt, Kunden-Bein, Rückweg, wer angenommen hat.
-- An der neuen Zeile des Kollegen: {aus: <Herkunft>, kunde_sid, sprache}.
ALTER TABLE fiaon_calls ADD COLUMN IF NOT EXISTS weiterleitung JSONB;
