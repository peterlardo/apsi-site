-- 0009 : parcours d'adhésion, comptes membres, confidentialité et droits
-- Additive uniquement (ALTER TABLE / CREATE TABLE).

-- Vérification email du compte (membres ; les admins ne sont pas soumis au contrôle)
ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN verify_token TEXT;
ALTER TABLE users ADD COLUMN verify_expires_at TEXT;
ALTER TABLE users ADD COLUMN verify_sent_at TEXT;

-- Statut, confidentialité et droits du membre
ALTER TABLE members ADD COLUMN user_id INTEGER;
ALTER TABLE members ADD COLUMN category TEXT NOT NULL DEFAULT 'nouveau';
ALTER TABLE members ADD COLUMN commission TEXT;
ALTER TABLE members ADD COLUMN confidentiality TEXT NOT NULL DEFAULT 'public';
ALTER TABLE members ADD COLUMN access_level INTEGER NOT NULL DEFAULT 1;
ALTER TABLE members ADD COLUMN application_id INTEGER;
ALTER TABLE members ADD COLUMN validated_by INTEGER;
ALTER TABLE members ADD COLUMN validated_at TEXT;
ALTER TABLE members ADD COLUMN photo_data TEXT;

-- Niveau minimal requis pour consulter un fichier téléchargeable (0 = public)
ALTER TABLE download_files ADD COLUMN min_level INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS member_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  profession TEXT,
  company TEXT,
  city TEXT,
  motivation TEXT,
  requested_category TEXT NOT NULL DEFAULT 'nouveau',
  requested_commission TEXT,
  status TEXT NOT NULL DEFAULT 'soumise',
  user_id INTEGER,
  member_id INTEGER,
  review_notes TEXT,
  reviewed_by INTEGER,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_application_status ON member_applications(status);
CREATE INDEX IF NOT EXISTS idx_application_email ON member_applications(email);
CREATE INDEX IF NOT EXISTS idx_application_user ON member_applications(user_id);

CREATE TABLE IF NOT EXISTS member_application_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'autre',
  file_name TEXT NOT NULL,
  mime_type TEXT,
  file_size INTEGER NOT NULL DEFAULT 0,
  file_data TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (application_id) REFERENCES member_applications(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_application_document ON member_application_documents(application_id);

CREATE TABLE IF NOT EXISTS member_privileges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL,
  feature_key TEXT NOT NULL,
  granted INTEGER NOT NULL DEFAULT 1,
  granted_by INTEGER,
  granted_at TEXT NOT NULL DEFAULT (datetime('now')),
  notes TEXT,
  UNIQUE(member_id, feature_key),
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_privilege_member ON member_privileges(member_id);
