/**
 * TypeScript definitions for Electron API exposed via preload
 */

export interface ElectronAPI {
  riot: {
    getSummoner: (region: string, gameName: string, tagLine: string) => Promise<APIResponse<any>>;
    getRankedStats: (region: string, summonerId: string) => Promise<APIResponse<any[]>>;
    getMatchHistory: (region: string, puuid: string, count?: number) => Promise<APIResponse<any[]>>;
    getMatch: (region: string, matchId: string) => Promise<APIResponse<any>>;
    getLiveGame: (region: string, puuid: string) => Promise<APIResponse<any>>;
    getChampionMastery: (region: string, puuid: string, count?: number) => Promise<APIResponse<any[]>>;
  };
  db: {
    getCachedSummoner: (puuid: string) => Promise<APIResponse<any>>;
    cacheSummoner: (summoner: any) => Promise<APIResponse<void>>;
    getRecentMatches: (limit?: number) => Promise<APIResponse<any[]>>;
    getAPIUsage: (sinceTimestamp: number) => Promise<APIResponse<any>>;
  };
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
