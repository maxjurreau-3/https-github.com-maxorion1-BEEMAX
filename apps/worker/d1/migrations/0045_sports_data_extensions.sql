-- MAX-DATA standings and injury freshness fields.
CREATE TABLE sports_standings (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  season INTEGER NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0 CHECK (wins >= 0),
  losses INTEGER NOT NULL DEFAULT 0 CHECK (losses >= 0),
  ties INTEGER NOT NULL DEFAULT 0 CHECK (ties >= 0),
  win_pct REAL NOT NULL DEFAULT 0 CHECK (win_pct BETWEEN 0 AND 1),
  division_rank INTEGER CHECK (division_rank IS NULL OR division_rank > 0),
  conference_rank INTEGER CHECK (conference_rank IS NULL OR conference_rank > 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (league_id) REFERENCES sports_leagues(id) ON DELETE RESTRICT,
  FOREIGN KEY (team_id) REFERENCES sports_teams(id) ON DELETE RESTRICT,
  UNIQUE (team_id, season)
);
CREATE INDEX idx_standings_league_season_rank ON sports_standings(league_id, season, win_pct DESC, wins DESC, team_id);
CREATE INDEX idx_standings_team_season ON sports_standings(team_id, season DESC);

ALTER TABLE sports_injuries ADD COLUMN updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP;
CREATE INDEX idx_injury_updated ON sports_injuries(updated_at DESC, id);

CREATE TRIGGER sports_injuries_updated_at
AFTER UPDATE ON sports_injuries
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
  UPDATE sports_injuries SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
