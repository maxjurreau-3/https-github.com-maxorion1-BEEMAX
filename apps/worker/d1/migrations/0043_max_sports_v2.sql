-- MAX-SPORTS operational schema. Forecasts are illustrative simulations, not validated predictions.
CREATE TABLE sports_leagues (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  sport TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_sports_leagues_sport ON sports_leagues(sport);

CREATE TABLE sports_teams (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL,
  name TEXT NOT NULL,
  city TEXT,
  abbreviation TEXT NOT NULL,
  conference_name TEXT,
  division_name TEXT,
  logo_url TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (league_id) REFERENCES sports_leagues(id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX uq_team_abbr ON sports_teams(league_id, abbreviation);
CREATE INDEX idx_team_league ON sports_teams(league_id);
CREATE INDEX idx_team_conference ON sports_teams(conference_name);
CREATE INDEX idx_team_division ON sports_teams(division_name);

CREATE TABLE sports_players (
  id TEXT PRIMARY KEY,
  team_id TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  position TEXT,
  jersey_number TEXT,
  status TEXT,
  birth_date TEXT,
  height TEXT,
  weight TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES sports_teams(id) ON DELETE SET NULL
);
CREATE INDEX idx_player_team ON sports_players(team_id);
CREATE INDEX idx_player_last_name ON sports_players(last_name);
CREATE INDEX idx_player_status ON sports_players(status);
CREATE INDEX idx_player_position ON sports_players(position);

CREATE TABLE sports_games (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL,
  home_team_id TEXT NOT NULL,
  away_team_id TEXT NOT NULL,
  game_date TEXT NOT NULL,
  season INTEGER NOT NULL,
  week_number INTEGER,
  venue TEXT,
  status TEXT NOT NULL CHECK (status IN ('scheduled','in_progress','final','postponed','cancelled')),
  home_score INTEGER NOT NULL DEFAULT 0 CHECK (home_score >= 0),
  away_score INTEGER NOT NULL DEFAULT 0 CHECK (away_score >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (league_id) REFERENCES sports_leagues(id) ON DELETE RESTRICT,
  FOREIGN KEY (home_team_id) REFERENCES sports_teams(id) ON DELETE RESTRICT,
  FOREIGN KEY (away_team_id) REFERENCES sports_teams(id) ON DELETE RESTRICT,
  CHECK (home_team_id <> away_team_id)
);
CREATE INDEX idx_game_date ON sports_games(game_date);
CREATE INDEX idx_game_status ON sports_games(status);
CREATE INDEX idx_game_season ON sports_games(season);
CREATE INDEX idx_game_home_team ON sports_games(home_team_id);
CREATE INDEX idx_game_away_team ON sports_games(away_team_id);
CREATE INDEX idx_game_league_date ON sports_games(league_id, game_date);
CREATE INDEX idx_game_league_season_status_date ON sports_games(league_id, season, status, game_date);

CREATE TABLE sports_team_stats (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  season INTEGER NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0 CHECK (wins >= 0),
  losses INTEGER NOT NULL DEFAULT 0 CHECK (losses >= 0),
  points_for REAL NOT NULL DEFAULT 0 CHECK (points_for >= 0),
  points_against REAL NOT NULL DEFAULT 0 CHECK (points_against >= 0),
  offensive_rating REAL,
  defensive_rating REAL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES sports_teams(id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX uq_team_season ON sports_team_stats(team_id, season);
CREATE INDEX idx_stats_season ON sports_team_stats(season);

CREATE TABLE sports_injuries (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  injury_type TEXT,
  status TEXT,
  report_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES sports_players(id) ON DELETE RESTRICT
);
CREATE INDEX idx_injury_player ON sports_injuries(player_id);
CREATE INDEX idx_injury_status ON sports_injuries(status);
CREATE INDEX idx_injury_date ON sports_injuries(report_date);

CREATE TABLE sports_simulations (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  simulations_run INTEGER NOT NULL CHECK (simulations_run > 0),
  home_win_probability REAL CHECK (home_win_probability BETWEEN 0 AND 1),
  away_win_probability REAL CHECK (away_win_probability BETWEEN 0 AND 1),
  expected_home_score REAL,
  expected_away_score REAL,
  variance REAL CHECK (variance IS NULL OR variance >= 0),
  simulation_version TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES sports_games(id) ON DELETE RESTRICT,
  CHECK (home_win_probability IS NULL OR away_win_probability IS NULL OR abs(home_win_probability + away_win_probability - 1) < 0.000001)
);
CREATE INDEX idx_sim_game ON sports_simulations(game_id);
CREATE INDEX idx_sim_created ON sports_simulations(created_at);
CREATE INDEX idx_sim_version ON sports_simulations(simulation_version);
CREATE INDEX idx_sim_game_created ON sports_simulations(game_id, created_at DESC, id DESC);

CREATE TABLE sports_predictions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  home_win_probability REAL CHECK (home_win_probability BETWEEN 0 AND 1),
  away_win_probability REAL CHECK (away_win_probability BETWEEN 0 AND 1),
  projected_spread REAL,
  projected_total REAL,
  confidence REAL CHECK (confidence BETWEEN 0 AND 1),
  model_version TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES sports_games(id) ON DELETE RESTRICT,
  CHECK (home_win_probability IS NULL OR away_win_probability IS NULL OR abs(home_win_probability + away_win_probability - 1) < 0.000001)
);
CREATE INDEX idx_pred_game ON sports_predictions(game_id);
CREATE INDEX idx_pred_confidence ON sports_predictions(confidence);
CREATE INDEX idx_pred_version ON sports_predictions(model_version);
CREATE INDEX idx_pred_created ON sports_predictions(created_at);
CREATE INDEX idx_pred_game_created ON sports_predictions(game_id, created_at DESC, id DESC);

CREATE TABLE sports_prediction_versions (
  id TEXT PRIMARY KEY,
  prediction_id TEXT NOT NULL,
  version_number INTEGER NOT NULL CHECK (version_number > 0),
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prediction_id) REFERENCES sports_predictions(id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX uq_prediction_version ON sports_prediction_versions(prediction_id, version_number);

CREATE TABLE sports_accuracy (
  id TEXT PRIMARY KEY,
  prediction_id TEXT NOT NULL UNIQUE,
  actual_home_score INTEGER CHECK (actual_home_score IS NULL OR actual_home_score >= 0),
  actual_away_score INTEGER CHECK (actual_away_score IS NULL OR actual_away_score >= 0),
  outcome_correct INTEGER CHECK (outcome_correct IN (0,1)),
  error_value REAL CHECK (error_value IS NULL OR error_value >= 0),
  settled_at TEXT,
  FOREIGN KEY (prediction_id) REFERENCES sports_predictions(id) ON DELETE RESTRICT
);
CREATE INDEX idx_accuracy_settled ON sports_accuracy(settled_at);
CREATE INDEX idx_accuracy_correct ON sports_accuracy(outcome_correct);
CREATE INDEX idx_accuracy_settled_prediction ON sports_accuracy(settled_at DESC, prediction_id);

CREATE TABLE sports_audit (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  actor TEXT,
  details_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_entity ON sports_audit(entity_type, entity_id);
CREATE INDEX idx_audit_action ON sports_audit(action);
CREATE INDEX idx_audit_created ON sports_audit(created_at);
CREATE INDEX idx_audit_entity_created ON sports_audit(entity_type, entity_id, created_at DESC);
