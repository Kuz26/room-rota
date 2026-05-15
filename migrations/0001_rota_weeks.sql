CREATE TABLE IF NOT EXISTS rota_weeks (
  week_start TEXT PRIMARY KEY,
  entries TEXT NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  updated_by TEXT
);
