// Match and Player Types based on Riot API structure

export interface SummonerProfile {
  puuid: string;
  summonerName: string;
  tagLine: string;
  profileIconId: number;
  summonerLevel: number;
  tier: string; // "SILVER", "GOLD", etc.
  rank: string; // "I", "II", "III", "IV"
  leaguePoints: number;
  wins: number;
  losses: number;
}

export interface MatchParticipant {
  puuid: string;
  summonerName: string;
  riotIdGameName: string;
  riotIdTagline: string;
  championName: string;
  championId: number;
  teamPosition: string; // "TOP", "JUNGLE", "MIDDLE", "BOTTOM", "UTILITY"
  individualPosition: string;
  teamId: number;

  // Core stats
  kills: number;
  deaths: number;
  assists: number;
  champLevel: number;

  // Economy
  goldEarned: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;

  // Combat
  totalDamageDealtToChampions: number;
  totalDamageTaken: number;
  damageDealtToObjectives: number;

  // Vision
  visionScore: number;
  wardsPlaced: number;
  wardsKilled: number;

  // Items (item IDs)
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number; // Trinket

  // Summoner spells
  summoner1Id: number;
  summoner2Id: number;

  // Runes
  perks: {
    styles: Array<{
      description: string;
      selections: Array<{
        perk: number;
        var1: number;
        var2: number;
        var3: number;
      }>;
      style: number;
    }>;
  };

  // Performance
  win: boolean;
  largestMultiKill: number;
  pentaKills: number;
  quadraKills: number;
  tripleKills: number;
  doubleKills: number;

  // Custom GAPP score
  gappScore?: number;
}

export interface Team {
  teamId: number;
  win: boolean;
  bans: Array<{
    championId: number;
    pickTurn: number;
  }>;
  objectives: {
    baron: { first: boolean; kills: number };
    champion: { first: boolean; kills: number };
    dragon: { first: boolean; kills: number };
    inhibitor: { first: boolean; kills: number };
    riftHerald: { first: boolean; kills: number };
    tower: { first: boolean; kills: number };
  };
}

export interface Match {
  metadata: {
    matchId: string;
    dataVersion: string;
    participants: string[]; // PUUIDs
  };
  info: {
    gameCreation: number; // Timestamp
    gameDuration: number; // In seconds
    gameEndTimestamp: number;
    gameId: number;
    gameMode: string;
    gameName: string;
    gameStartTimestamp: number;
    gameType: string;
    gameVersion: string;
    mapId: number;
    participants: MatchParticipant[];
    platformId: string;
    queueId: number;
    teams: Team[];
    tournamentCode: string;
  };
}

export interface ChampionStats {
  championId: number;
  championName: string;
  games: number;
  wins: number;
  losses: number;
  winRate: number;
  kda: number;
  avgKills: number;
  avgDeaths: number;
  avgAssists: number;
  avgGappScore: number;
}

export interface RoleStats {
  role: string;
  games: number;
  wins: number;
  winRate: number;
}

export interface PerformanceData {
  date: string;
  lp: number;
  tier: string;
}
