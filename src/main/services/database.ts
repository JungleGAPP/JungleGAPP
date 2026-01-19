import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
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

class DatabaseManager {
  private db: SqlJsDatabase | null = null;
  private dbPath: string;
  private saveTimer: NodeJS.Timeout | null = null;
  private initialized: boolean = false;

  constructor() {
    const userDataPath = app.getPath('userData');
    this.dbPath = path.join(userDataPath, 'gapp-local.db');
    this.initialize();
  }

  private async initialize() {
    try {
      logger.info('Database', 'Initializing database', { dbPath: this.dbPath });

      const SQL = await initSqlJs();

      // Load existing database or create new one
      if (fs.existsSync(this.dbPath)) {
        const buffer = fs.readFileSync(this.dbPath);
        this.db = new SQL.Database(buffer);
        logger.info('Database', 'Loaded existing database');
      } else {
        this.db = new SQL.Database();
        logger.info('Database', 'Created new database');
      }

      this.createTables();
      this.scheduleSave();
      this.initialized = true;

      logger.info('Database', 'Database initialized successfully');
    } catch (error) {
      logger.error('Database', 'Failed to initialize database', error);
    }
  }

  private async waitForInit() {
    while (!this.initialized) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  private scheduleSave() {
    this.saveTimer = setInterval(() => {
      this.saveToDisk();
    }, 30000);
  }

  private saveToDisk() {
    if (!this.db) return;
    try {
      const data = this.db.export();
      fs.writeFileSync(this.dbPath, data);
    } catch (error) {
      logger.error('Database', 'Failed to save database', error);
    }
  }

  private createTables() {
    if (!this.db) throw new Error('Database not initialized');

    this.db.run(`
      CREATE TABLE IF NOT EXISTS local_user (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        user_id TEXT,
        email TEXT,
        subscription_tier TEXT DEFAULT 'free',
        api_tokens_remaining INTEGER DEFAULT 0,
        last_synced INTEGER
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS local_summoner (
        puuid TEXT PRIMARY KEY,
        summoner_name TEXT NOT NULL,
        tag_line TEXT NOT NULL,
        region TEXT NOT NULL,
        summoner_level INTEGER,
        profile_icon_id INTEGER,
        last_synced INTEGER
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS local_matches (
        match_id TEXT PRIMARY KEY,
        match_data TEXT NOT NULL,
        game_creation INTEGER,
        cached_at INTEGER
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS local_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id TEXT NOT NULL,
        puuid TEXT NOT NULL,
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
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS local_api_usage (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_type TEXT NOT NULL,
        tokens_used INTEGER,
        cost_usd REAL,
        timestamp INTEGER
      )
    `);

    logger.info('Database', 'Database tables created/verified');
  }

  async getUser(): Promise<LocalUser | undefined> {
    await this.waitForInit();
    if (!this.db) return undefined;
    const stmt = this.db.prepare('SELECT * FROM local_user WHERE id = 1');
    if (stmt.step()) {
      const result = stmt.getAsObject() as LocalUser;
      stmt.free();
      return result;
    }
    stmt.free();
    return undefined;
  }

  async upsertUser(user: Partial<LocalUser>) {
    await this.waitForInit();
    if (!this.db) return;
    this.db.run(
      `INSERT INTO local_user (id, user_id, email, subscription_tier, api_tokens_remaining, last_synced)
       VALUES (1, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         user_id = excluded.user_id,
         email = excluded.email,
         subscription_tier = excluded.subscription_tier,
         api_tokens_remaining = excluded.api_tokens_remaining,
         last_synced = excluded.last_synced`,
      [
        user.user_id || null,
        user.email || null,
        user.subscription_tier || 'free',
        user.api_tokens_remaining || 0,
        user.last_synced || Date.now()
      ]
    );
    this.saveToDisk();
  }

  async getSummoner(puuid: string): Promise<LocalSummoner | undefined> {
    await this.waitForInit();
    if (!this.db) return undefined;
    const stmt = this.db.prepare('SELECT * FROM local_summoner WHERE puuid = ?', [puuid]);
    if (stmt.step()) {
      const result = stmt.getAsObject() as LocalSummoner;
      stmt.free();
      return result;
    }
    stmt.free();
    return undefined;
  }

  async upsertSummoner(summoner: LocalSummoner) {
    await this.waitForInit();
    if (!this.db) return;
    this.db.run(
      `INSERT INTO local_summoner (puuid, summoner_name, tag_line, region, summoner_level, profile_icon_id, last_synced)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(puuid) DO UPDATE SET
         summoner_name = excluded.summoner_name,
         tag_line = excluded.tag_line,
         region = excluded.region,
         summoner_level = excluded.summoner_level,
         profile_icon_id = excluded.profile_icon_id,
         last_synced = excluded.last_synced`,
      [
        summoner.puuid,
        summoner.summoner_name,
        summoner.tag_line,
        summoner.region,
        summoner.summoner_level,
        summoner.profile_icon_id,
        summoner.last_synced
      ]
    );
    this.saveToDisk();
  }

  async getRecentMatches(limit: number = 20): Promise<LocalMatch[]> {
    await this.waitForInit();
    if (!this.db) return [];
    const stmt = this.db.prepare(
      'SELECT * FROM local_matches ORDER BY game_creation DESC LIMIT ?',
      [limit]
    );
    const matches: LocalMatch[] = [];
    while (stmt.step()) {
      matches.push(stmt.getAsObject() as LocalMatch);
    }
    stmt.free();
    return matches;
  }

  logAPIUsage(usage: APIUsage) {
    if (!this.initialized || !this.db) return;
    try {
      this.db.run(
        `INSERT INTO local_api_usage (request_type, tokens_used, cost_usd, timestamp)
         VALUES (?, ?, ?, ?)`,
        [usage.request_type, usage.tokens_used, usage.cost_usd, usage.timestamp]
      );
      this.saveToDisk();
    } catch (error) {
      logger.error('Database', 'Failed to log API usage', error);
    }
  }

  async getAPIUsageStats(since: number): Promise<{ riot_count: number; gemini_count: number; total_cost: number }> {
    await this.waitForInit();
    if (!this.db) return { riot_count: 0, gemini_count: 0, total_cost: 0 };
    const stmt = this.db.prepare(
      `SELECT
        SUM(CASE WHEN request_type = 'riot' THEN 1 ELSE 0 END) as riot_count,
        SUM(CASE WHEN request_type = 'gemini' THEN 1 ELSE 0 END) as gemini_count,
        SUM(cost_usd) as total_cost
      FROM local_api_usage
      WHERE timestamp >= ?`,
      [since]
    );
    stmt.step();
    const result = stmt.getAsObject() as any;
    stmt.free();
    return {
      riot_count: result.riot_count || 0,
      gemini_count: result.gemini_count || 0,
      total_cost: result.total_cost || 0
    };
  }

  close() {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
    }
    if (this.db) {
      this.saveToDisk();
      this.db.close();
      logger.info('Database', 'Database connection closed');
    }
  }
}

export const dbManager = new DatabaseManager();
