-- Track applied development/reference-data seeds separately from schema migrations.
CREATE TABLE IF NOT EXISTS seed_history (
  seed_name TEXT PRIMARY KEY,
  executed_at TEXT NOT NULL
);
