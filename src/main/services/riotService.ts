/**
 * Riot API Service - Main Process Only
 * Handles all Riot API calls with rate limiting and error handling
 * API Key is kept secure in main process, never exposed to renderer
 */

import { logger } from './logger';
import { dbManager } from './database';

interface RateLimitConfig {
  requestsPerSecond: number;
  requestsPer2Minutes: number;
}

interface RequestTimestamps {
  timestamps: number[];
}

export class RiotAPIService {
  private apiKey: string;
  private rateLimits: RateLimitConfig = {
    requestsPerSecond: 20,
    requestsPer2Minutes: 100,
  };
  private requestTimestamps: RequestTimestamps = { timestamps: [] };

  constructor(apiKey: string) {
    if (!apiKey || apiKey === 'RGAPI-your-api-key-here') {
      throw new Error('Riot API key not configured. Please add RIOT_API_KEY to .env file');
    }
    this.apiKey = apiKey;
  }

  /**
   * Rate limiting - ensures we don't exceed Riot's limits
   */
  private async waitForRateLimit(): Promise<void> {
    const now = Date.now();

    // Remove timestamps older than 2 minutes
    this.requestTimestamps.timestamps = this.requestTimestamps.timestamps.filter(
      (ts) => now - ts < 120000
    );

    // Check if we've hit the limit
    if (this.requestTimestamps.timestamps.length >= this.rateLimits.requestsPer2Minutes) {
      const oldestTimestamp = this.requestTimestamps.timestamps[0];
      const waitTime = 120000 - (now - oldestTimestamp) + 100; // Add 100ms buffer
      logger.warn('RiotAPI', `Rate limit reached, waiting ${waitTime}ms`);
      await this.delay(waitTime);
    }

    // Add current timestamp
    this.requestTimestamps.timestamps.push(now);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Make authenticated request to Riot API
   */
  private async makeRequest<T>(url: string): Promise<T> {
    await this.waitForRateLimit();

    const startTime = Date.now();
    try {
      const response = await fetch(url, {
        headers: {
          'X-Riot-Token': this.apiKey,
        },
      });

      // Handle rate limit errors
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : 10000;
        logger.warn('RiotAPI', `429 Rate Limited, retrying after ${waitTime}ms`, { url });
        await this.delay(waitTime);
        return this.makeRequest(url); // Retry once
      }

      if (!response.ok) {
        const errorText = await response.text();
        const error = new Error(`Riot API Error ${response.status}: ${errorText}`);
        logger.error('RiotAPI', `Request failed: ${response.status}`, { url, errorText });
        throw error;
      }

      // Log API usage
      const duration = Date.now() - startTime;
      dbManager.logAPIUsage({
        request_type: 'riot',
        tokens_used: 1,
        cost_usd: 0,
        timestamp: Date.now()
      });
      logger.info('RiotAPI', `Request completed in ${duration}ms`, { url });

      return response.json();
    } catch (error) {
      logger.error('RiotAPI', 'Request exception', { url, error });
      throw error;
    }
  }

  /**
   * Get summoner by Riot ID (gameName + tagLine)
   * @param region - Platform routing value (americas, asia, europe, sea)
   * @param gameName - Summoner name (e.g., "Doublelift")
   * @param tagLine - Tag line (e.g., "NA1")
   */
  async getSummonerByRiotId(
    region: string,
    gameName: string,
    tagLine: string
  ): Promise<any> {
    const routingRegion = this.getRoutingRegion(region);
    const url = `https://${routingRegion}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;

    console.log(`[RiotAPI] Fetching account: ${gameName}#${tagLine}`);
    const account = await this.makeRequest<any>(url);

    // Get summoner data using PUUID
    const summonerUrl = `https://${region}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${account.puuid}`;
    const summoner = await this.makeRequest<any>(summonerUrl);

    return {
      ...account,
      ...summoner,
    };
  }

  /**
   * Get ranked stats for a summoner
   */
  async getRankedStats(region: string, summonerId: string): Promise<any[]> {
    const url = `https://${region}.api.riotgames.com/lol/league/v4/entries/by-summoner/${summonerId}`;
    console.log(`[RiotAPI] Fetching ranked stats for summoner: ${summonerId}`);
    return this.makeRequest<any[]>(url);
  }

  /**
   * Get match IDs for a summoner
   * @param count - Number of matches to fetch (default: 20, max: 100)
   */
  async getMatchIds(
    region: string,
    puuid: string,
    count: number = 20
  ): Promise<string[]> {
    const routingRegion = this.getRoutingRegion(region);
    const url = `https://${routingRegion}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=${count}`;

    console.log(`[RiotAPI] Fetching ${count} match IDs for PUUID: ${puuid}`);
    return this.makeRequest<string[]>(url);
  }

  /**
   * Get match details by match ID
   */
  async getMatchDetails(region: string, matchId: string): Promise<any> {
    const routingRegion = this.getRoutingRegion(region);
    const url = `https://${routingRegion}.api.riotgames.com/lol/match/v5/matches/${matchId}`;

    console.log(`[RiotAPI] Fetching match details: ${matchId}`);
    return this.makeRequest<any>(url);
  }

  /**
   * Get current game information (Spectator API)
   */
  async getCurrentGame(region: string, puuid: string): Promise<any> {
    const url = `https://${region}.api.riotgames.com/lol/spectator/v5/active-games/by-summoner/${puuid}`;

    console.log(`[RiotAPI] Fetching live game for PUUID: ${puuid}`);
    try {
      return await this.makeRequest<any>(url);
    } catch (error: any) {
      // 404 means no active game
      if (error.message?.includes('404')) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get champion mastery for a summoner
   */
  async getChampionMastery(region: string, puuid: string, count: number = 10): Promise<any[]> {
    const url = `https://${region}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${puuid}/top?count=${count}`;

    console.log(`[RiotAPI] Fetching top ${count} champion masteries for PUUID: ${puuid}`);
    return this.makeRequest<any[]>(url);
  }

  /**
   * Convert platform region to routing region
   * Platform regions: na1, euw1, kr, etc.
   * Routing regions: americas, europe, asia, sea
   */
  private getRoutingRegion(platformRegion: string): string {
    const platformLower = platformRegion.toLowerCase();

    if (platformLower.startsWith('na') || platformLower.startsWith('br') ||
        platformLower.startsWith('la')) {
      return 'americas';
    }
    if (platformLower.startsWith('euw') || platformLower.startsWith('eun') ||
        platformLower.startsWith('tr') || platformLower.startsWith('ru')) {
      return 'europe';
    }
    if (platformLower.startsWith('kr') || platformLower.startsWith('jp')) {
      return 'asia';
    }
    if (platformLower.startsWith('oc') || platformLower.startsWith('ph') ||
        platformLower.startsWith('sg') || platformLower.startsWith('th') ||
        platformLower.startsWith('tw') || platformLower.startsWith('vn')) {
      return 'sea';
    }

    // Default to americas
    return 'americas';
  }

  /**
   * Batch fetch multiple matches
   */
  async getMatches(region: string, matchIds: string[]): Promise<any[]> {
    const matches = [];

    for (const matchId of matchIds) {
      try {
        const match = await this.getMatchDetails(region, matchId);
        matches.push(match);
      } catch (error) {
        console.error(`[RiotAPI] Failed to fetch match ${matchId}:`, error);
        // Continue with other matches even if one fails
      }
    }

    return matches;
  }
}
