-- 138 — FIAON Global: Verrechnung auf eine teilbezahlte Rechnung (E-572, 15.12.2026)
-- Laufzeit-Gegenstück: ensureTeilzahlungen in server/lib/fiaon-teilzahlung.ts (gleiche Anweisungen, idempotent).
-- art = 'bank' (echter Eingang, bank_txn_id Pflicht) oder 'verrechnung' (mit einer Gutschrift beglichen, ohne Bankeingang).
-- Eine Verrechnung zählt nie als Umsatz (TEIL_ZAEHLT in server/lib/fiaon-umsatz-quelle.ts).
ALTER TABLE fiaon_teilzahlungen ADD COLUMN IF NOT EXISTS art VARCHAR NOT NULL DEFAULT 'bank';
ALTER TABLE fiaon_teilzahlungen ALTER COLUMN bank_txn_id DROP NOT NULL;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fiaon_teilzahlungen_art_chk') THEN
    ALTER TABLE fiaon_teilzahlungen ADD CONSTRAINT fiaon_teilzahlungen_art_chk
      CHECK ((art = 'bank' AND bank_txn_id IS NOT NULL) OR (art = 'verrechnung' AND bank_txn_id IS NULL));
  END IF;
END $$;
