/**
 * React Hook for Riot API
 * Provides easy access to Riot API through secure IPC
 */

import { useState, useCallback } from 'react';
import { GAPPScoreCalculator } from '@/lib/gappScore';

export interface RiotAPIState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useRiotAPI() {
  const [state, setState] = useState<RiotAPIState<any>>({
    data: null,
    loading: false,
    error: null,
  });

  /**
   * Search for summoner by Riot ID
   */
  const searchSummoner = useCallback(async (region: string, gameName: string, tagLine: string) => {
    setState({ data: null, loading: true, error: null });

    try {
      const result = await window.electronAPI.riot.getSummoner(region, gameName, tagLine);

      if (!result.success) {
        setState({ data: null, loading: false, error: result.error || 'Failed to fetch summoner' });
        return null;
      }

      // Get ranked stats
      const rankedResult = await window.electronAPI.riot.getRankedStats(region, result.data.id);

      if (rankedResult.success && rankedResult.data) {
        // Find Solo/Duo rank
        const soloQueue = rankedResult.data.find((q: any) => q.queueType === 'RANKED_SOLO_5x5');
        if (soloQueue) {
          result.data.rankedStats = soloQueue;
        }
      }

      setState({ data: result.data, loading: false, error: null });
      return result.data;
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      setState({ data: null, loading: false, error: errorMessage });
      return null;
    }
  }, []);

  /**
   * Get match history with GAPP scores
   */
  const getMatchHistory = useCallback(async (region: string, puuid: string, count: number = 20) => {
    setState({ data: null, loading: true, error: null });

    try {
      const result = await window.electronAPI.riot.getMatchHistory(region, puuid, count);

      if (!result.success) {
        setState({ data: null, loading: false, error: result.error || 'Failed to fetch matches' });
        return null;
      }

      // Calculate GAPP scores for all matches
      if (!result.data || !Array.isArray(result.data)) {
        setState({ data: null, loading: false, error: 'Invalid match data received' });
        return null;
      }

      const matchesWithScores = result.data.map((match: any) => {
        const gappScores = GAPPScoreCalculator.calculateForMatch(match);

        // Attach GAPP scores to participants
        if (match.info && match.info.participants) {
          match.info.participants = match.info.participants.map((p: any) => ({
            ...p,
            gappScore: gappScores.get(p.puuid)?.score || 0,
            gappRating: gappScores.get(p.puuid)?.rating || 'F',
          }));
        }

        return match;
      });

      setState({ data: matchesWithScores, loading: false, error: null });
      return matchesWithScores;
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      setState({ data: null, loading: false, error: errorMessage });
      return null;
    }
  }, []);

  /**
   * Get live game information
   */
  const getLiveGame = useCallback(async (region: string, puuid: string) => {
    setState({ data: null, loading: true, error: null });

    try {
      const result = await window.electronAPI.riot.getLiveGame(region, puuid);

      if (!result.success) {
        // Not in game is not an error
        if (result.error?.includes('404') || result.data === null) {
          setState({ data: null, loading: false, error: null });
          return null;
        }

        setState({ data: null, loading: false, error: result.error || 'Failed to fetch live game' });
        return null;
      }

      setState({ data: result.data, loading: false, error: null });
      return result.data;
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      setState({ data: null, loading: false, error: errorMessage });
      return null;
    }
  }, []);

  /**
   * Get champion mastery
   */
  const getChampionMastery = useCallback(async (region: string, puuid: string, count: number = 10) => {
    setState({ data: null, loading: true, error: null });

    try {
      const result = await window.electronAPI.riot.getChampionMastery(region, puuid, count);

      if (!result.success) {
        setState({ data: null, loading: false, error: result.error || 'Failed to fetch champion mastery' });
        return null;
      }

      setState({ data: result.data, loading: false, error: null });
      return result.data;
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      setState({ data: null, loading: false, error: errorMessage });
      return null;
    }
  }, []);

  return {
    ...state,
    searchSummoner,
    getMatchHistory,
    getLiveGame,
    getChampionMastery,
  };
}

/**
 * Individual hooks for specific features
 */
export function useSummonerSearch() {
  const { searchSummoner, loading, error, data } = useRiotAPI();
  return { searchSummoner, loading, error, summoner: data };
}

export function useMatchHistory() {
  const { getMatchHistory, loading, error, data } = useRiotAPI();
  return { getMatchHistory, loading, error, matches: data };
}

export function useLiveGame() {
  const { getLiveGame, loading, error, data } = useRiotAPI();
  return { getLiveGame, loading, error, liveGame: data };
}
