import type { SportsGameStatus } from "./sports-data.js";

export interface SportsLeague {
  id: string;
  code: string;
  name: string;
  sport: string;
}

export interface SportsTeam {
  id: string;
  leagueId: string;
  leagueCode: string;
  name: string;
  city: string | null;
  abbreviation: string;
  conferenceName: string | null;
  divisionName: string | null;
  logoUrl: string | null;
}

export interface SportsGame {
  id: string;
  leagueId: string;
  leagueCode: string;
  homeTeamId: string;
  homeTeam: string;
  awayTeamId: string;
  awayTeam: string;
  gameDate: string;
  season: number;
  weekNumber: number | null;
  venue: string | null;
  status: SportsGameStatus;
  homeScore: number;
  awayScore: number;
}

export interface SportsPlayer {
  id: string;
  teamId: string | null;
  leagueId: string | null;
  fullName: string;
  position: string | null;
  jerseyNumber: string | null;
  status: string | null;
}

export interface SportsStanding {
  id: string;
  leagueId: string;
  teamId: string;
  season: number;
  wins: number;
  losses: number;
  ties: number;
  winPct: number;
  divisionRank?: number;
  conferenceRank?: number;
  updatedAt: string;
}

export interface SportsInjury {
  id: string;
  playerId: string;
  teamId: string | null;
  leagueId: string | null;
  status: string | null;
  injuryType: string | null;
  updatedAt: string;
}

export interface GetGamesResponse { games: SportsGame[] }
export interface GetGameResponse { game: SportsGame }
export interface GetTeamsResponse { teams: SportsTeam[] }
export interface GetTeamResponse { team: SportsTeam }
export interface GetPlayersResponse { players: SportsPlayer[] }
export interface GetStandingsResponse { standings: SportsStanding[] }
export interface GetInjuriesResponse { injuries: SportsInjury[] }
