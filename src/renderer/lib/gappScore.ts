/**
 * GAPP Score Calculation Algorithm
 * Proprietary multi-metric performance scoring system
 *
 * Factors considered:
 * - CS per minute (farming efficiency)
 * - Vision Score (map awareness)
 * - Kill Participation (teamfight presence)
 * - Gold difference at 15 minutes (early game dominance)
 * - Objective damage (macro impact)
 *
 * Score Range: 0-100 (higher is better)
 */

interface GAPPMetrics {
  // Core stats
  kills: number;
  deaths: number;
  assists: number;

  // Economy
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  goldEarned: number;

  // Vision
  visionScore: number;
  wardsPlaced: number;
  wardsKilled: number;

  // Damage
  totalDamageDealtToChampions: number;
  damageDealtToObjectives: number;
  totalDamageTaken: number;

  // Match context
  gameDuration: number; // in seconds
  win: boolean;
  teamKills: number; // Total kills by team

  // Optional: positional data
  role?: string;
  championId?: number;
}

interface GAPPResult {
  score: number;
  breakdown: {
    cs: number;
    vision: number;
    killParticipation: number;
    goldEfficiency: number;
    objectives: number;
  };
  rating: string; // S+, S, A, B, C, D, F
}

export class GAPPScoreCalculator {
  // Weight configuration for each metric
  private static readonly WEIGHTS = {
    cs: 0.25,
    vision: 0.20,
    killParticipation: 0.25,
    goldEfficiency: 0.15,
    objectives: 0.15,
  };

  // Role-based CS expectations (per minute)
  private static readonly CS_EXPECTATIONS: Record<string, number> = {
    TOP: 7.5,
    JUNGLE: 5.5,
    MIDDLE: 8.0,
    BOTTOM: 8.5,
    UTILITY: 1.5,
    default: 7.0,
  };

  /**
   * Calculate GAPP Score for a participant
   */
  static calculate(metrics: GAPPMetrics): GAPPResult {
    const gameDurationMinutes = metrics.gameDuration / 60;

    // Calculate individual metric scores (0-100 each)
    const csScore = this.calculateCSScore(metrics, gameDurationMinutes);
    const visionScore = this.calculateVisionScore(metrics, gameDurationMinutes);
    const kpScore = this.calculateKillParticipationScore(metrics);
    const goldScore = this.calculateGoldEfficiencyScore(metrics, gameDurationMinutes);
    const objectiveScore = this.calculateObjectiveScore(metrics);

    // Apply weights
    const totalScore =
      csScore * this.WEIGHTS.cs +
      visionScore * this.WEIGHTS.vision +
      kpScore * this.WEIGHTS.killParticipation +
      goldScore * this.WEIGHTS.goldEfficiency +
      objectiveScore * this.WEIGHTS.objectives;

    // Round to 1 decimal place
    const finalScore = Math.round(totalScore * 10) / 10;

    return {
      score: finalScore,
      breakdown: {
        cs: Math.round(csScore),
        vision: Math.round(visionScore),
        killParticipation: Math.round(kpScore),
        goldEfficiency: Math.round(goldScore),
        objectives: Math.round(objectiveScore),
      },
      rating: this.getRating(finalScore),
    };
  }

  /**
   * CS Score: Farming efficiency
   */
  private static calculateCSScore(metrics: GAPPMetrics, gameDurationMinutes: number): number {
    const totalCS = metrics.totalMinionsKilled + metrics.neutralMinionsKilled;
    const csPerMin = totalCS / gameDurationMinutes;

    // Get role-specific expectation
    const roleExpectation = metrics.role
      ? this.CS_EXPECTATIONS[metrics.role] || this.CS_EXPECTATIONS.default
      : this.CS_EXPECTATIONS.default;

    // Normalize to 0-100 scale
    // Perfect CS: 10 per minute (or role-specific + 2.5)
    const perfectCS = roleExpectation + 2.5;
    const score = Math.min((csPerMin / perfectCS) * 100, 100);

    return Math.max(0, score);
  }

  /**
   * Vision Score: Map awareness and vision control
   */
  private static calculateVisionScore(metrics: GAPPMetrics, gameDurationMinutes: number): number {
    const visionPerMin = metrics.visionScore / gameDurationMinutes;

    // Good vision score: 2 per minute
    // Excellent vision score: 3+ per minute
    const perfectVision = 3;
    const score = Math.min((visionPerMin / perfectVision) * 100, 100);

    // Bonus for wards placed and killed
    const wardBonus = Math.min((metrics.wardsPlaced / gameDurationMinutes) * 5, 10);
    const wardKilledBonus = Math.min((metrics.wardsKilled / gameDurationMinutes) * 5, 10);

    return Math.min(score + wardBonus + wardKilledBonus, 100);
  }

  /**
   * Kill Participation: Teamfight presence
   */
  private static calculateKillParticipationScore(metrics: GAPPMetrics): number {
    if (metrics.teamKills === 0) return 50; // Neutral if no team kills

    const killParticipation = (metrics.kills + metrics.assists) / metrics.teamKills;

    // 70%+ KP is excellent
    const score = Math.min((killParticipation / 0.7) * 100, 100);

    // Penalty for deaths
    const kda = metrics.deaths === 0
      ? (metrics.kills + metrics.assists) * 1.5 // Bonus for deathless
      : (metrics.kills + metrics.assists) / metrics.deaths;

    let deathPenalty = 0;
    if (metrics.deaths > 5) {
      deathPenalty = Math.min((metrics.deaths - 5) * 3, 20);
    }

    // Bonus for high KDA
    const kdaBonus = Math.min(kda * 5, 20);

    return Math.max(0, Math.min(score + kdaBonus - deathPenalty, 100));
  }

  /**
   * Gold Efficiency: Economic advantage
   */
  private static calculateGoldEfficiencyScore(
    metrics: GAPPMetrics,
    gameDurationMinutes: number
  ): number {
    const goldPerMin = metrics.goldEarned / gameDurationMinutes;

    // Good gold income: 400 per minute
    // Excellent: 500+ per minute
    const perfectGold = 500;
    const score = Math.min((goldPerMin / perfectGold) * 100, 100);

    return Math.max(0, score);
  }

  /**
   * Objective Score: Macro impact
   */
  private static calculateObjectiveScore(metrics: GAPPMetrics): number {
    // Objective damage should be significant
    const objectiveDamage = metrics.damageDealtToObjectives;

    // Good objective damage: 5000+
    // Excellent: 10000+
    const perfectObjectiveDamage = 10000;
    let score = Math.min((objectiveDamage / perfectObjectiveDamage) * 100, 100);

    // Bonus for winning
    if (metrics.win) {
      score = Math.min(score + 10, 100);
    }

    return Math.max(0, score);
  }

  /**
   * Get letter rating from score
   */
  private static getRating(score: number): string {
    if (score >= 95) return 'S+';
    if (score >= 90) return 'S';
    if (score >= 85) return 'S-';
    if (score >= 80) return 'A+';
    if (score >= 75) return 'A';
    if (score >= 70) return 'A-';
    if (score >= 65) return 'B+';
    if (score >= 60) return 'B';
    if (score >= 55) return 'B-';
    if (score >= 50) return 'C+';
    if (score >= 45) return 'C';
    if (score >= 40) return 'C-';
    if (score >= 35) return 'D+';
    if (score >= 30) return 'D';
    if (score >= 25) return 'D-';
    return 'F';
  }

  /**
   * Calculate GAPP Score for all participants in a match
   */
  static calculateForMatch(matchData: any): Map<string, GAPPResult> {
    const scores = new Map<string, GAPPResult>();

    if (!matchData.info || !matchData.info.participants) {
      return scores;
    }

    const gameDuration = matchData.info.gameDuration;

    // Calculate team kills for each team
    const team100Kills = matchData.info.participants
      .filter((p: any) => p.teamId === 100)
      .reduce((sum: number, p: any) => sum + p.kills, 0);

    const team200Kills = matchData.info.participants
      .filter((p: any) => p.teamId === 200)
      .reduce((sum: number, p: any) => sum + p.kills, 0);

    // Calculate score for each participant
    for (const participant of matchData.info.participants) {
      const teamKills = participant.teamId === 100 ? team100Kills : team200Kills;

      const metrics: GAPPMetrics = {
        kills: participant.kills,
        deaths: participant.deaths,
        assists: participant.assists,
        totalMinionsKilled: participant.totalMinionsKilled,
        neutralMinionsKilled: participant.neutralMinionsKilled,
        goldEarned: participant.goldEarned,
        visionScore: participant.visionScore,
        wardsPlaced: participant.wardsPlaced,
        wardsKilled: participant.wardsKilled,
        totalDamageDealtToChampions: participant.totalDamageDealtToChampions,
        damageDealtToObjectives: participant.damageDealtToObjectives,
        totalDamageTaken: participant.totalDamageTaken,
        gameDuration,
        win: participant.win,
        teamKills,
        role: participant.teamPosition || participant.individualPosition,
        championId: participant.championId,
      };

      const score = this.calculate(metrics);
      scores.set(participant.puuid, score);
    }

    return scores;
  }
}
