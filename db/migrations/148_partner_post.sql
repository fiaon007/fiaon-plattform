-- E-627 (22.12.2026): Partner-Post — der ganze Mailwechsel mit Anhängen an der Partner-Akte (Chefbüro › Geschäftspartner › E-Mails).
-- Dieselbe DDL steht in server/lib/fiaon-partner-post.ts (ensurePartnerPost). Additiv, ändert keine bestehende Tabelle.
-- Dateien liegen als BYTEA wie die Partner-Dokumente, je Inhalt genau einmal (Prüfsumme).
CREATE TABLE IF NOT EXISTS fiaon_partner_post (
  id SERIAL PRIMARY KEY,
  schluessel TEXT NOT NULL UNIQUE,
  postfach TEXT NOT NULL,
  gmail_id TEXT NOT NULL,
  faden TEXT NOT NULL,
  nachricht_id TEXT,
  bezug TEXT,
  richtung VARCHAR(4) NOT NULL,
  automatisch BOOLEAN NOT NULL DEFAULT FALSE,
  von TEXT NOT NULL,
  an TEXT,
  cc TEXT,
  betreff TEXT NOT NULL,
  am TIMESTAMPTZ NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  suchtext TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS fiaon_partner_post_firmen (
  firma_id INTEGER NOT NULL REFERENCES fiaon_partner_firmen(id),
  post_id INTEGER NOT NULL REFERENCES fiaon_partner_post(id),
  PRIMARY KEY (firma_id, post_id)
);
CREATE INDEX IF NOT EXISTS fiaon_partner_post_firmen_post ON fiaon_partner_post_firmen (post_id);
CREATE TABLE IF NOT EXISTS fiaon_partner_post_dateien (
  pruefsumme VARCHAR(64) PRIMARY KEY,
  groesse INTEGER NOT NULL,
  mime TEXT NOT NULL,
  inhalt BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS fiaon_partner_post_anhaenge (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES fiaon_partner_post(id),
  name TEXT NOT NULL,
  groesse INTEGER NOT NULL,
  pruefsumme VARCHAR(64) REFERENCES fiaon_partner_post_dateien(pruefsumme),
  hinweis TEXT
);
CREATE INDEX IF NOT EXISTS fiaon_partner_post_anhaenge_post ON fiaon_partner_post_anhaenge (post_id);
CREATE TABLE IF NOT EXISTS fiaon_partner_post_gesehen (
  postfach TEXT NOT NULL,
  gmail_id TEXT NOT NULL,
  faden TEXT NOT NULL,
  post_id INTEGER REFERENCES fiaon_partner_post(id),
  grund TEXT,
  am TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (postfach, gmail_id)
);
CREATE INDEX IF NOT EXISTS fiaon_partner_post_gesehen_faden ON fiaon_partner_post_gesehen (postfach, faden);
CREATE TABLE IF NOT EXISTS fiaon_partner_post_stand (
  firma_id INTEGER PRIMARY KEY REFERENCES fiaon_partner_firmen(id),
  ziele TEXT NOT NULL,
  ganz_am TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
