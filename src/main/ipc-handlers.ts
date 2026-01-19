/**
 * IPC Handlers - Secure bridge between renderer and main process
 * All Riot API calls go through these handlers to keep API key secure
 */

import { ipcMain } from 'electron';
import { RiotAPIService } from './services/riotService';
import { logger } from './services/logger';
import { dbManager } from './services/database';

let riotService: RiotAPIService | null = null;

export function setupIPCHandlers(apiKey: string) {
  try {
    riotService = new RiotAPIService(apiKey);
    logger.info('IPC', 'Riot API service initialized');
  } catch (error) {
    logger.error('IPC', 'Failed to initialize Riot API service', error);
    throw error;
  }

  /**
   * Get summoner by Riot ID
   */
  ipcMain.handle('riot:get-summoner', async (_event, region: string, gameName: string, tagLine: string) => {
    if (!riotService) {
      throw new Error('Riot API service not initialized');
    }

    try {
      logger.info('IPC', `Getting summoner: ${gameName}#${tagLine} in ${region}`);
      const summoner = await riotService.getSummonerByRiotId(region, gameName, tagLine);
      logger.info('IPC', `Successfully fetched summoner: ${summoner.gameName}#${summoner.tagLine}`);
      return { success: true, data: summoner };
    } catch (error: any) {
      logger.error('IPC', `Error getting summoner: ${gameName}#${tagLine}`, error);
      return {
        success: false,
        error: error.message || 'Failed to fetch summoner data',
      };
    }
  });

  /**
   * Get ranked stats
   */
  ipcMain.handle('riot:get-ranked-stats', async (_event, region: string, summonerId: string) => {
    if (!riotService) {
      throw new Error('Riot API service not initialized');
    }

    try {
      console.log(`[IPC] Getting ranked stats for summoner ID: ${summonerId}`);
      const rankedStats = await riotService.getRankedStats(region, summonerId);
      return { success: true, data: rankedStats };
    } catch (error: any) {
      console.error('[IPC] Error getting ranked stats:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch ranked stats',
      };
    }
  });

  /**
   * Get match history
   */
  ipcMain.handle('riot:get-match-history', async (_event, region: string, puuid: string, count: number = 20) => {
    if (!riotService) {
      throw new Error('Riot API service not initialized');
    }

    try {
      console.log(`[IPC] Getting ${count} matches for PUUID: ${puuid}`);

      // Step 1: Get match IDs
      const matchIds = await riotService.getMatchIds(region, puuid, count);

      // Step 2: Fetch match details
      const matches = await riotService.getMatches(region, matchIds);

      return { success: true, data: matches };
    } catch (error: any) {
      console.error('[IPC] Error getting match history:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch match history',
      };
    }
  });

  /**
   * Get single match details
   */
  ipcMain.handle('riot:get-match', async (_event, region: string, matchId: string) => {
    if (!riotService) {
      throw new Error('Riot API service not initialized');
    }

    try {
      console.log(`[IPC] Getting match: ${matchId}`);
      const match = await riotService.getMatchDetails(region, matchId);
      return { success: true, data: match };
    } catch (error: any) {
      console.error('[IPC] Error getting match:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch match details',
      };
    }
  });

  /**
   * Get current live game
   */
  ipcMain.handle('riot:get-live-game', async (_event, region: string, puuid: string) => {
    if (!riotService) {
      throw new Error('Riot API service not initialized');
    }

    try {
      console.log(`[IPC] Getting live game for PUUID: ${puuid}`);
      const liveGame = await riotService.getCurrentGame(region, puuid);
      return { success: true, data: liveGame };
    } catch (error: any) {
      console.error('[IPC] Error getting live game:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch live game',
      };
    }
  });

  /**
   * Get champion mastery
   */
  ipcMain.handle('riot:get-champion-mastery', async (_event, region: string, puuid: string, count: number = 10) => {
    if (!riotService) {
      throw new Error('Riot API service not initialized');
    }

    try {
      console.log(`[IPC] Getting champion mastery for PUUID: ${puuid}`);
      const mastery = await riotService.getChampionMastery(region, puuid, count);
      return { success: true, data: mastery };
    } catch (error: any) {
      console.error('[IPC] Error getting champion mastery:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch champion mastery',
      };
    }
  });

  /**
   * Database handlers
   */
  ipcMain.handle('db:get-cached-summoner', async (_event, puuid: string) => {
    try {
      const summoner = dbManager.getSummoner(puuid);
      return { success: true, data: summoner };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:cache-summoner', async (_event, summoner: any) => {
    try {
      dbManager.upsertSummoner({
        puuid: summoner.puuid,
        summoner_name: summoner.gameName,
        tag_line: summoner.tagLine,
        region: summoner.region,
        summoner_level: summoner.summonerLevel,
        profile_icon_id: summoner.profileIconId,
        last_synced: Date.now()
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:get-recent-matches', async (_event, limit: number = 20) => {
    try {
      const matches = dbManager.getRecentMatches(limit);
      return { success: true, data: matches };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:get-api-usage', async (_event, sinceTimestamp: number) => {
    try {
      const usage = dbManager.getAPIUsageStats(sinceTimestamp);
      return { success: true, data: usage };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  console.log('[IPC] All Riot API and Database handlers registered');
}

export function cleanupIPCHandlers() {
  ipcMain.removeHandler('riot:get-summoner');
  ipcMain.removeHandler('riot:get-ranked-stats');
  ipcMain.removeHandler('riot:get-match-history');
  ipcMain.removeHandler('riot:get-match');
  ipcMain.removeHandler('riot:get-live-game');
  ipcMain.removeHandler('riot:get-champion-mastery');
  ipcMain.removeHandler('db:get-cached-summoner');
  ipcMain.removeHandler('db:cache-summoner');
  ipcMain.removeHandler('db:get-recent-matches');
  ipcMain.removeHandler('db:get-api-usage');
  riotService = null;
  console.log('[IPC] All handlers cleaned up');
}
