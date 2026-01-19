import { contextBridge, ipcRenderer } from 'electron';

/**
 * Secure bridge between renderer and main process
 * API key is NEVER exposed to renderer - all calls go through main process
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // Riot API methods - all go through secure IPC
  riot: {
    getSummoner: (region: string, gameName: string, tagLine: string) =>
      ipcRenderer.invoke('riot:get-summoner', region, gameName, tagLine),

    getRankedStats: (region: string, summonerId: string) =>
      ipcRenderer.invoke('riot:get-ranked-stats', region, summonerId),

    getMatchHistory: (region: string, puuid: string, count?: number) =>
      ipcRenderer.invoke('riot:get-match-history', region, puuid, count),

    getMatch: (region: string, matchId: string) =>
      ipcRenderer.invoke('riot:get-match', region, matchId),

    getLiveGame: (region: string, puuid: string) =>
      ipcRenderer.invoke('riot:get-live-game', region, puuid),

    getChampionMastery: (region: string, puuid: string, count?: number) =>
      ipcRenderer.invoke('riot:get-champion-mastery', region, puuid, count),
  },

  // Database methods - local SQLite cache
  db: {
    getCachedSummoner: (puuid: string) =>
      ipcRenderer.invoke('db:get-cached-summoner', puuid),

    cacheSummoner: (summoner: any) =>
      ipcRenderer.invoke('db:cache-summoner', summoner),

    getRecentMatches: (limit?: number) =>
      ipcRenderer.invoke('db:get-recent-matches', limit),

    getAPIUsage: (sinceTimestamp: number) =>
      ipcRenderer.invoke('db:get-api-usage', sinceTimestamp),
  },
});
