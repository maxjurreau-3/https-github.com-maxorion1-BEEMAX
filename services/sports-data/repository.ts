import type { D1Database } from "@cloudflare/workers-types";
import type { SportsGame, SportsTeam } from "./types.js";

const teamColumns = `t.id, t.league_id AS leagueId, l.code AS leagueCode, t.name, t.city,
  t.abbreviation, t.conference_name AS conferenceName, t.division_name AS divisionName,
  t.logo_url AS logoUrl`;
const gameColumns = `g.id, g.league_id AS leagueId, l.code AS leagueCode,
  g.home_team_id AS homeTeamId, ht.name AS homeTeam,
  g.away_team_id AS awayTeamId, at.name AS awayTeam,
  g.game_date AS gameDate, g.season, g.week_number AS weekNumber, g.venue, g.status,
  g.home_score AS homeScore, g.away_score AS awayScore`;

export class SportsDataRepository {
  constructor(private readonly db: D1Database) {}

  async getTeams(leagueCode?: string, limit = 100): Promise<SportsTeam[]> {
    const query = this.db.prepare(`SELECT ${teamColumns} FROM sports_teams t
      JOIN sports_leagues l ON l.id=t.league_id
      WHERE t.active=1 AND l.active=1 AND (? IS NULL OR l.code=?)
      ORDER BY l.code ASC, t.city ASC, t.name ASC, t.id ASC LIMIT ?`)
      .bind(leagueCode ?? null, leagueCode ?? null, limit);
    return (await query.all<SportsTeam>()).results;
  }

  async getTeamById(id: string): Promise<SportsTeam | null> {
    return await this.db.prepare(`SELECT ${teamColumns} FROM sports_teams t
      JOIN sports_leagues l ON l.id=t.league_id
      WHERE t.id=? AND t.active=1 AND l.active=1 LIMIT 1`)
      .bind(id).first<SportsTeam>() ?? null;
  }

  async getGames(options: { leagueCode?: string; season?: number; status?: string; limit?: number } = {}): Promise<SportsGame[]> {
    const { leagueCode, season, status, limit = 100 } = options;
    return (await this.db.prepare(`SELECT ${gameColumns} FROM sports_games g
      JOIN sports_leagues l ON l.id=g.league_id
      JOIN sports_teams ht ON ht.id=g.home_team_id
      JOIN sports_teams at ON at.id=g.away_team_id
      WHERE (? IS NULL OR l.code=?) AND (? IS NULL OR g.season=?) AND (? IS NULL OR g.status=?)
      ORDER BY g.game_date ASC, g.id ASC LIMIT ?`)
      .bind(leagueCode ?? null, leagueCode ?? null, season ?? null, season ?? null,
        status ?? null, status ?? null, limit)).results;
  }

  async getGameById(id: string): Promise<SportsGame | null> {
    return await this.db.prepare(`SELECT ${gameColumns} FROM sports_games g
      JOIN sports_leagues l ON l.id=g.league_id
      JOIN sports_teams ht ON ht.id=g.home_team_id
      JOIN sports_teams at ON at.id=g.away_team_id
      WHERE g.id=? LIMIT 1`)
      .bind(id).first<SportsGame>() ?? null;
  }
}
