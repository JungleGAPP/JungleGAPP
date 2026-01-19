import Database from 'better-sqlite3';
import { app } from 'electron';
import fs from 'fs';
import path from 'path';
import { logger } from './logger';

export interface LocalUser {
  id: number;
  user_id: string | null;
  email: string | null;
  subscription_tier: string;
  api_tokens_remaining: number;
  last_synced: number;
}

export interface LocalSummoner {
  puuid: string;
  summoner_name: string;
  tag_line: string;
  region: string;
  summoner_level: number;
  profile_icon_id: number;
  last_synced: number;
}

export interface LocalMatch {
  match_id: string;
  match_data: string;
  game_creation: number;
  cached_at: number;
}

export interface LocalStats {
  id?: number;
  match_id: string;
  puuid: string;
  champion_name: string;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  gold_earned: number;
  vision_score: number;
  gapp_score: number;
  ai_deep_score: number | null;
  win: number;
  cached_at: number;
}

export interface APIUsage {
  id?: number;
  request_type: 'riot' | 'gemini';
  tokens_used: number;
  cost_usd: number;
  timestamp: number;
}

export interface SessionData {
  id?: number;
  session_token: string;
  email: string;
  is_admin: number; // SQLite uses 0/1 for boolean
  created_at: number;
  last_active: number;
}

class DatabaseManager {
  private db: Database.Database | null = null;
  private dbPath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    this.dbPath = path.join(userDataPath, 'gapp-local.db');
    this.initialize();
  }

  private initialize() {
    try {
      logger.info('Database', 'Initializing database', { dbPath: this.dbPath });

      // Ensure directory exists
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Create or open database
      this.db = new Database(this.dbPath);

      // Enable WAL mode for better performance
      this.db.pragma('journal_mode = WAL');

      this.createTables();

      logger.info('Database', 'Database initialized successfully');
    } catch (error) {
      logger.error('Database', 'Failed to initialize database', error);
      // Don't throw - allow app to continue without database
      this.db = null;
    }
  }

  private createTables() {
    if (!this.db) return;

    // User sessions table (for local admin login)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_token TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        is_admin INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        last_active INTEGER NOT NULL
      );
    `);

    // Local user data
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_user (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT UNIQUE,
        email TEXT,
        subscription_tier TEXT DEFAULT 'free',
        api_tokens_remaining INTEGER DEFAULT 0,
        last_synced INTEGER
      );
    `);

    // Cached summoner data
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_summoner (
        puuid TEXT PRIMARY KEY,
        summoner_name TEXT NOT NULL,
        tag_line TEXT NOT NULL,
        region TEXT NOT NULL,
        summoner_level INTEGER,
        profile_icon_id INTEGER,
        last_synced INTEGER
      );
    `);

    // Cached match data
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_matches (
        match_id TEXT PRIMARY KEY,
        match_data TEXT NOT NULL,
        game_creation INTEGER,
        cached_at INTEGER
      );
    `);

    // Participant stats
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id TEXT,
        puuid TEXT,
        champion_name TEXT,
        kills INTEGER,
        deaths INTEGER,
        assists INTEGER,
        cs INTEGER,
        gold_earned INTEGER,
        vision_score INTEGER,
        gapp_score REAL,
        ai_deep_score REAL,
        win INTEGER,
        cached_at INTEGER,
        FOREIGN KEY (match_id) REFERENCES local_matches(match_id)
      );
    `);

    // API usage tracking
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_api_usage (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_type TEXT,
        tokens_used INTEGER,
        cost_usd REAL,
        timestamp INTEGER
      );
    `);

    // Create indexes for better performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(session_token);
      CREATE INDEX IF NOT EXISTS idx_summoner_puuid ON local_summoner(puuid);
      CREATE INDEX IF NOT EXISTS idx_matches_id ON local_matches(match_id);
      CREATE INDEX IF NOT EXISTS idx_stats_match_id ON local_stats(match_id);
      CREATE INDEX IF NOT EXISTS idx_stats_puuid ON local_stats(puuid);
      CREATE INDEX IF NOT EXISTS idx_api_usage_timestamp ON local_api_usage(timestamp);
    `);

    logger.info('Database', 'Tables created/verified successfully');
  }

  // ==================== SESSION MANAGEMENT ====================

  createSession(email: string, isAdmin: boolean = false): SessionData {
    if (!this.db) {
      const now = Date.now();
      return {
        session_token: this.generateSessionToken(),
        email,
        is_admin: isAdmin ? 1 : 0,
        created_at: now,
        last_active: now,
      };
    }

    const sessionToken = this.generateSessionToken();
    const now = Date.now();

    const stmt = this.db.prepare(`
      INSERT INTO sessions (session_token, email, is_admin, created_at, last_active)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(sessionToken, email, isAdmin ? 1 : 0, now, now);

    return {
      session_token: sessionToken,
      email,
      is_admin: isAdmin ? 1 : 0,
      created_at: now,
      last_active: now,
    };
  }

  getSession(sessionToken: string): SessionData | null {
    if (!this.db) return null;

    const stmt = this.db.prepare('SELECT * FROM sessions WHERE session_token = ?');
    return stmt.get(sessionToken) as SessionData | undefined || null;
  }

  updateSessionActivity(sessionToken: string): void {
    if (!this.db) return;

    const stmt = this.db.prepare('UPDATE sessions SET last_active = ? WHERE session_token = ?');
    stmt.run(Date.now(), sessionToken);
  }

  deleteSession(sessionToken: string): void {
    if (!this.db) return;

    const stmt = this.db.prepare('DELETE FROM sessions WHERE session_token = ?');
    stmt.run(sessionToken);
  }

  cleanExpiredSessions(maxAge: number = 7 * 24 * 60 * 60 * 1000): void {
    if (!this.db) return;

    const cutoff = Date.now() - maxAge;
    const stmt = this.db.prepare('DELETE FROM sessions WHERE last_active < ?');
    stmt.run(cutoff);
  }

  private generateSessionToken(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    return `${timestamp}-${random}`;
  }

  // ==================== SUMMONER CACHE ====================

  cacheSummoner(summoner: Omit<LocalSummoner, 'last_synced'>): void {
    if (!this.db) return;

    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO local_summoner
      (puuid, summoner_name, tag_line, region, summoner_level, profile_icon_id, last_synced)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      summoner.puuid,
      summoner.summoner_name,
      summoner.tag_line,
      summoner.region,
      summoner.summoner_level,
      summoner.profile_icon_id,
      Date.now()
    );

    logger.info('Database', 'Cached summoner', { puuid: summoner.puuid });
  }

  getCachedSummoner(puuid: string): LocalSummoner | null {
    if (!this.db) return null;

    const stmt = this.db.prepare('SELECT * FROM local_summoner WHERE puuid = ?');
    return stmt.get(puuid) as LocalSummoner | undefined || null;
  }

  // ==================== MATCH CACHE ====================

  cacheMatch(match: Omit<LocalMatch, 'cached_at'>): void {
    if (!this.db) return;

    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO local_matches
      (match_id, match_data, game_creation, cached_at)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(
      match.match_id,
      match.match_data,
      match.game_creation,
      Date.now()
    );

    logger.info('Database', 'Cached match', { match_id: match.match_id });
  }

  getCachedMatch(matchId: string): LocalMatch | null {
    if (!this.db) return null;

    const stmt = this.db.prepare('SELECT * FROM local_matches WHERE match_id = ?');
    return stmt.get(matchId) as LocalMatch | undefined || null;
  }

  getRecentMatches(limit: number = 20): LocalMatch[] {
    if (!this.db) return [];

    const stmt = this.db.prepare(`
      SELECT * FROM local_matches
      ORDER BY cached_at DESC
      LIMIT ?
    `);

    return stmt.all(limit) as LocalMatch[];
  }

  // ==================== API USAGE TRACKING ====================

  logAPIUsage(usage: Omit<APIUsage, 'id' | 'timestamp'>): void {
    if (!this.db) return;

    const stmt = this.db.prepare(`
      INSERT INTO local_api_usage (request_type, tokens_used, cost_usd, timestamp)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(usage.request_type, usage.tokens_used, usage.cost_usd, Date.now());
  }

  getAPIUsage(since: number): { riot_count: number; gemini_count: number; total_cost: number } {
    if (!this.db) return { riot_count: 0, gemini_count: 0, total_cost: 0 };

    const stmt = this.db.prepare(`
      SELECT
        SUM(CASE WHEN request_type = 'riot' THEN 1 ELSE 0 END) as riot_count,
        SUM(CASE WHEN request_type = 'gemini' THEN 1 ELSE 0 END) as gemini_count,
        SUM(cost_usd) as total_cost
      FROM local_api_usage
      WHERE timestamp >= ?
    `);

    const result = stmt.get(since) as any;
    return {
      riot_count: result.riot_count || 0,
      gemini_count: result.gemini_count || 0,
      total_cost: result.total_cost || 0,
    };
  }

  // ==================== CLEANUP ====================

  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      logger.info('Database', 'Database closed');
    }
  }
}

// Export singleton instance
export const database = new DatabaseManager();
