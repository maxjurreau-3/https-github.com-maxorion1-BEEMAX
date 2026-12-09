import type { D1Database } from "@cloudflare/workers-types";
import type { SportsGame, SportsTeam, SportsGameStatus, SportsPlayer, SportsStanding, SportsInjury } from "./types.js";

interface SportsTeamRow {
  id: string; league_id: string; league_code: string; name: string; city: string | null;
  abbreviation: string; conference_name: string | null; division_name: string | null; logo_url: string | null;
}
interface SportsGameRow {
  id: string; league_id: string; league_code: string; home_team_id: string; home_team: string;
  away_team_id: string; away_team: string; game_date: string; season: number; week_number: number | null;
  venue: string | null; status: SportsGameStatus; home_score: number | null; away_score: number | null;
}
interface SportsPlayerRow {
  id: string; team_id: string | null; league_id: string | null; full_name: string;
  position: string | null; jersey_number: string | null; status: string | null;
}
interface SportsStandingRow {
  id: string; league_id: string; team_id: string; season: number; wins: number; losses: number;
  ties: number; win_pct: number; division_rank: number | null; conference_rank: number | null; updated_at: string;
}
interface SportsInjuryRow {
  id: string; player_id: string; team_id: string | null; league_id: string | null;
  status: string | null; injury_type: string | null; updated_at: string;
}

function mapTeamRow(row: SportsTeamRow): SportsTeam {
  return { id: row.id, leagueId: row.league_id, leagueCode: row.league_code, name: row.name,
    city: row.city, abbreviation: row.abbreviation, conferenceName: row.conference_name,
    divisionName: row.division_name, logoUrl: row.logo_url };
}
function mapGameRow(row: SportsGameRow): SportsGame {
  return { id: row.id, leagueId: row.league_id, leagueCode: row.league_code,
    homeTeamId: row.home_team_id, homeTeam: row.home_team, awayTeamId: row.away_team_id,
    awayTeam: row.away_team, gameDate: row.game_date, season: row.season,
    weekNumber: row.week_number, venue: row.venue, status: row.status,
    homeScore: row.home_score ?? 0, awayScore: row.away_score ?? 0 };
}
function mapPlayerRow(row: SportsPlayerRow): SportsPlayer {
  return { id: row.id, teamId: row.team_id, leagueId: row.league_id, fullName: row.full_name,
    position: row.position, jerseyNumber: row.jersey_number, status: row.status };
}
function mapStandingRow(row: SportsStandingRow): SportsStanding {
  return { id: row.id, leagueId: row.league_id, teamId: row.team_id, season: row.season,
    wins: row.wins, losses: row.losses, ties: row.ties, winPct: row.win_pct,
    divisionRank: row.division_rank ?? undefined, conferenceRank: row.conference_rank ?? undefined,
    updatedAt: row.updated_at };
}
function mapInjuryRow(row: SportsInjuryRow): SportsInjury {
  return { id: row.id, playerId: row.player_id, teamId: row.team_id, leagueId: row.league_id,
    status: row.status, injuryType: row.injury_type, updatedAt: row.updated_at };
}

const teamColumns = `t.id, t.league_id, l.code AS league_code, t.name, t.city,
  t.abbreviation, t.conference_name, t.division_name, t.logo_url`;
const gameColumns = `g.id, g.league_id, l.code AS league_code,
  g.home_team_id, ht.name AS home_team, g.away_team_id, at.name AS away_team,
  g.game_date, g.season, g.week_number, g.venue, g.status, g.home_score, g.away_score`;

export class SportsDataRepository {
  constructor(protected readonly db: D1Database) {}
  async getTeams(leagueCode?: string, limit = 100): Promise<SportsTeam[]> {
    const result = await this.db.prepare(`SELECT ${teamColumns} FROM sports_teams t JOIN sports_leagues l ON l.id=t.league_id
      WHERE t.active=1 AND l.active=1 AND (? IS NULL OR l.code=?)
      ORDER BY l.code, t.city, t.name, t.id LIMIT ?`).bind(leagueCode ?? null, leagueCode ?? null, limit).all<SportsTeamRow>();
    return result.results.map(mapTeamRow);
  }
  async getTeamById(id: string): Promise<SportsTeam | null> {
    const row = await this.db.prepare(`SELECT ${teamColumns} FROM sports_teams t JOIN sports_leagues l ON l.id=t.league_id
      WHERE t.id=? AND t.active=1 AND l.active=1 LIMIT 1`).bind(id).first<SportsTeamRow>();
    return row ? mapTeamRow(row) : null;
  }
  async getGames(options: { leagueCode?: string; season?: number; status?: string; limit?: number } = {}): Promise<SportsGame[]> {
    const { leagueCode, season, status, limit = 100 } = options;
    const result = await this.db.prepare(`SELECT ${gameColumns} FROM sports_games g JOIN sports_leagues l ON l.id=g.league_id
      JOIN sports_teams ht ON ht.id=g.home_team_id JOIN sports_teams at ON at.id=g.away_team_id
      WHERE (? IS NULL OR l.code=?) AND (? IS NULL OR g.season=?) AND (? IS NULL OR g.status=?)
      ORDER BY g.game_date, g.id LIMIT ?`).bind(leagueCode ?? null, leagueCode ?? null, season ?? null,
      season ?? null, status ?? null, status ?? null, limit).all<SportsGameRow>();
    return result.results.map(mapGameRow);
  }
  async getGameById(id: string): Promise<SportsGame | null> {
    const row = await this.db.prepare(`SELECT ${gameColumns} FROM sports_games g JOIN sports_leagues l ON l.id=g.league_id
      JOIN sports_teams ht ON ht.id=g.home_team_id JOIN sports_teams at ON at.id=g.away_team_id WHERE g.id=? LIMIT 1`)
      .bind(id).first<SportsGameRow>();
    return row ? mapGameRow(row) : null;
  }
}

export class SportsPlayerRepository {
  constructor(private readonly db: D1Database) {}
  async getPlayers(filters: { teamId?: string; leagueId?: string } = {}, limit = 100): Promise<SportsPlayer[]> {
    const result = await this.db.prepare(`SELECT p.id, p.team_id, t.league_id,
      trim(p.first_name || ' ' || p.last_name) AS full_name, p.position, p.jersey_number, p.status
      FROM sports_players p LEFT JOIN sports_teams t ON t.id=p.team_id
      WHERE p.active=1 AND (? IS NULL OR p.team_id=?) AND (? IS NULL OR t.league_id=?)
      ORDER BY full_name, p.id LIMIT ?`).bind(filters.teamId ?? null, filters.teamId ?? null,
      filters.leagueId ?? null, filters.leagueId ?? null, limit).all<SportsPlayerRow>();
    return result.results.map(mapPlayerRow);
  }
}

export class SportsStandingsRepository {
  constructor(private readonly db: D1Database) {}
  async getStandings(filters: { leagueId?: string; season?: number } = {}, limit = 100): Promise<SportsStanding[]> {
    const result = await this.db.prepare(`SELECT id, league_id, team_id, season, wins, losses, ties, win_pct,
      division_rank, conference_rank, updated_at FROM sports_standings
      WHERE (? IS NULL OR league_id=?) AND (? IS NULL OR season=?)
      ORDER BY win_pct DESC, wins DESC, losses ASC, team_id ASC LIMIT ?`)
      .bind(filters.leagueId ?? null, filters.leagueId ?? null, filters.season ?? null, filters.season ?? null, limit)
      .all<SportsStandingRow>();
    return result.results.map(mapStandingRow);
  }
}

export class SportsInjuryRepository {
  constructor(private readonly db: D1Database) {}
  async getInjuries(filters: { teamId?: string; leagueId?: string } = {}, limit = 100): Promise<SportsInjury[]> {
    const result = await this.db.prepare(`SELECT i.id, i.player_id, p.team_id, t.league_id,
      i.status, i.injury_type, i.updated_at FROM sports_injuries i
      JOIN sports_players p ON p.id=i.player_id LEFT JOIN sports_teams t ON t.id=p.team_id
      WHERE (? IS NULL OR p.team_id=?) AND (? IS NULL OR t.league_id=?)
      ORDER BY i.updated_at DESC, i.id LIMIT ?`).bind(filters.teamId ?? null, filters.teamId ?? null,
      filters.leagueId ?? null, filters.leagueId ?? null, limit).all<SportsInjuryRow>();
    return result.results.map(mapInjuryRow);
  }
}
