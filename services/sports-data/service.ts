import type { SportsGame } from "./types.js";
import { SportsDataRepository } from "./repository.js";

export class SportsDataService {
  constructor(private readonly repository: SportsDataRepository) {}

  getTeams(leagueCode?: string, limit?: number) {
    return this.repository.getTeams(leagueCode, limit);
  }

  getTeam(id: string) {
    return this.repository.getTeamById(id);
  }

  getGames(options?: { leagueCode?: string; season?: number; status?: string; limit?: number }) {
    return this.repository.getGames(options);
  }

  async getGame(id: string): Promise<SportsGame> {
    const game = await this.repository.getGameById(id);
    if (!game) throw new Error("Game not found");
    return game;
  }
}
