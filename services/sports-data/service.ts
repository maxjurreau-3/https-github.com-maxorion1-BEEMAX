import type { SportsGame } from "./types.js";
import { SportsDataRepository, SportsInjuryRepository, SportsPlayerRepository, SportsStandingsRepository } from "./repository.js";

export class SportsDataService {
  constructor(
    private readonly repository: SportsDataRepository,
    private readonly playerRepository?: SportsPlayerRepository,
    private readonly standingsRepository?: SportsStandingsRepository,
    private readonly injuryRepository?: SportsInjuryRepository,
  ) {}
  getTeams(leagueCode?: string, limit?: number) { return this.repository.getTeams(leagueCode, limit); }
  getTeam(id: string) { return this.repository.getTeamById(id); }
  getGames(options?: { leagueCode?: string; season?: number; status?: string; limit?: number }) { return this.repository.getGames(options); }
  getGame(id: string): Promise<SportsGame | null> { return this.repository.getGameById(id); }
  getPlayers(filters?: { teamId?: string; leagueId?: string }, limit?: number) {
    if (!this.playerRepository) throw new Error("MAX-DATA player repository is not configured");
    return this.playerRepository.getPlayers(filters, limit);
  }
  getStandings(filters?: { leagueId?: string; season?: number }, limit?: number) {
    if (!this.standingsRepository) throw new Error("MAX-DATA standings repository is not configured");
    return this.standingsRepository.getStandings(filters, limit);
  }
  getInjuries(filters?: { teamId?: string; leagueId?: string }, limit?: number) {
    if (!this.injuryRepository) throw new Error("MAX-DATA injury repository is not configured");
    return this.injuryRepository.getInjuries(filters, limit);
  }
}
