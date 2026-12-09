import type { SportsGame, SportsTeam } from "./types.js";

export interface GetGamesResponse {
  games: SportsGame[];
}

export interface GetGameResponse {
  game: SportsGame;
}

export interface GetTeamsResponse {
  teams: SportsTeam[];
}

export interface GetTeamResponse {
  team: SportsTeam;
}
