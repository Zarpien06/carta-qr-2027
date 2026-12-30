-- CartaQR 2027 V2 Blindada — Esquema Cloudflare D1

CREATE TABLE IF NOT EXISTS clients (
  slug TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  activo INTEGER DEFAULT 1,
  version INTEGER DEFAULT 1,
  pin_hash TEXT NOT NULL,
  pin_salt TEXT NOT NULL,
  config_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT PRIMARY KEY,
  attempts INTEGER DEFAULT 0,
  locked_until INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT,
  actor TEXT,
  action TEXT,
  details TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_slug_date ON audit_logs(slug, created_at DESC);
