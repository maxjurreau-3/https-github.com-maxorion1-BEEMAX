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

export type SportsGameStatus = "scheduled" | "in_progress" | "final" | "postponed" | "cancelled";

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
