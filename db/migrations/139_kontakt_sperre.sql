-- 139 — Kontakt-Sperre „Nicht mehr kontaktieren“ mit Grund (E-580 Punkt 1, 17.12.2026, Meeting 14.12.)
-- Laufzeit-Gegenstück: kontaktSperreBereit in server/lib/fiaon-kontakt-sperre.ts (gleiche Anweisungen, idempotent).
-- Eine Zeile je Sperre; sie trifft über Person (Kopf), Firmen-Karte, E-Mail (klein) und Telefon (letzte neun Ziffern).
-- Nie löschen: Aufheben setzt aufgehoben_* (Protokoll). werbesperre_gesetzt / vertriebssperre_gesetzt merken, was die Sperre an
-- der Person selbst gesetzt hat (die Vertriebssperre nimmt das Aufheben zurück, die Werbesperre nie — das tut nur ein Mensch).
CREATE TABLE IF NOT EXISTS fiaon_kontakt_sperren (
  id SERIAL PRIMARY KEY,
  person_id INTEGER,
  firma_id INTEGER,
  angebot_id INTEGER,
  email_norm TEXT,
  telefon_norm TEXT,
  name TEXT,
  grund_art TEXT NOT NULL,
  grund_text TEXT NOT NULL,
  quelle TEXT NOT NULL,
  gesetzt_am TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  gesetzt_von_id INTEGER,
  gesetzt_von_name TEXT NOT NULL,
  werbesperre_gesetzt BOOLEAN NOT NULL DEFAULT FALSE,
  vertriebssperre_gesetzt BOOLEAN NOT NULL DEFAULT FALSE,
  aufgehoben_am TIMESTAMPTZ,
  aufgehoben_von_id INTEGER,
  aufgehoben_von_name TEXT,
  aufhebe_grund TEXT
);
CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_person_idx ON fiaon_kontakt_sperren (person_id) WHERE aufgehoben_am IS NULL AND person_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_firma_idx ON fiaon_kontakt_sperren (firma_id) WHERE aufgehoben_am IS NULL AND firma_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_mail_idx ON fiaon_kontakt_sperren (email_norm) WHERE aufgehoben_am IS NULL AND email_norm IS NOT NULL;
CREATE INDEX IF NOT EXISTS fiaon_kontakt_sperren_tel_idx ON fiaon_kontakt_sperren (telefon_norm) WHERE aufgehoben_am IS NULL AND telefon_norm IS NOT NULL;
