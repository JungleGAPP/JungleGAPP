/**
 * Logger Utility
 * Writes application logs to debug.log file in project root
 * Thread-safe file writing with log rotation
 */

import fs from 'fs';
import path from 'path';
import { app } from 'electron';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

class Logger {
  private logFilePath: string;
  private maxLogSize: number = 5 * 1024 * 1024; // 5MB
  private writeQueue: string[] = [];
  private isWriting: boolean = false;

  constructor() {
    // Get project root directory (where package.json is)
    const projectRoot = app.isPackaged
      ? path.dirname(app.getPath('exe'))
      : process.cwd();

    this.logFilePath = path.join(projectRoot, 'debug.log');

    // Initialize log file
    this.initLogFile();
  }

  /**
   * Initialize log file with header
   */
  private initLogFile() {
    try {
      // Check if file exists and is too large
      if (fs.existsSync(this.logFilePath)) {
        const stats = fs.statSync(this.logFilePath);
        if (stats.size > this.maxLogSize) {
          this.rotateLog();
        }
      } else {
        // Create new log file with header
        const header = `
${'='.repeat(80)}
JungleGAPP Debug Log
Started: ${new Date().toISOString()}
Version: ${app.getVersion()}
Platform: ${process.platform}
Electron: ${process.versions.electron}
Node: ${process.versions.node}
${'='.repeat(80)}

`;
        fs.writeFileSync(this.logFilePath, header, 'utf8');
      }

      console.log(`[Logger] Initialized - Logging to: ${this.logFilePath}`);
    } catch (error) {
      console.error('[Logger] Failed to initialize log file:', error);
    }
  }

  /**
   * Rotate log file when it gets too large
   */
  private rotateLog() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const archivePath = path.join(
        path.dirname(this.logFilePath),
        `debug.${timestamp}.log`
      );

      // Rename current log to archive
      fs.renameSync(this.logFilePath, archivePath);

      // Create fresh log file
      this.initLogFile();

      this.info('Logger', 'Log file rotated', { archivePath });
    } catch (error) {
      console.error('[Logger] Failed to rotate log:', error);
    }
  }

  /**
   * Format log entry
   */
  private formatLogEntry(
    level: LogLevel,
    source: string,
    message: string,
    data?: any
  ): string {
    const timestamp = new Date().toISOString();
    let entry = `[${timestamp}] [${level}] [${source}] ${message}`;

    if (data) {
      try {
        const dataStr = typeof data === 'object'
          ? JSON.stringify(data, null, 2)
          : String(data);
        entry += `\n${dataStr}`;
      } catch (error) {
        entry += `\n[Error serializing data: ${error}]`;
      }
    }

    return entry + '\n';
  }

  /**
   * Write to log file (async queue to prevent blocking)
   */
  private async writeToFile(entry: string) {
    this.writeQueue.push(entry);

    if (this.isWriting) {
      return; // Already processing queue
    }

    this.isWriting = true;

    while (this.writeQueue.length > 0) {
      const entries = this.writeQueue.splice(0, 10); // Batch write up to 10 entries
      const content = entries.join('');

      try {
        await fs.promises.appendFile(this.logFilePath, content, 'utf8');
      } catch (error) {
        console.error('[Logger] Failed to write to log file:', error);
      }
    }

    this.isWriting = false;
  }

  /**
   * Generic log method
   */
  private log(level: LogLevel, source: string, message: string, data?: any) {
    const entry = this.formatLogEntry(level, source, message, data);

    // Also log to console
    const consoleMethod = level === LogLevel.ERROR || level === LogLevel.FATAL
      ? console.error
      : level === LogLevel.WARN
      ? console.warn
      : console.log;

    consoleMethod(`[${source}] ${message}`, data || '');

    // Write to file
    this.writeToFile(entry);
  }

  /**
   * Debug level - detailed information for debugging
   */
  debug(source: string, message: string, data?: any) {
    this.log(LogLevel.DEBUG, source, message, data);
  }

  /**
   * Info level - general information
   */
  info(source: string, message: string, data?: any) {
    this.log(LogLevel.INFO, source, message, data);
  }

  /**
   * Warning level - something unexpected but not critical
   */
  warn(source: string, message: string, data?: any) {
    this.log(LogLevel.WARN, source, message, data);
  }

  /**
   * Error level - error occurred but app can continue
   */
  error(source: string, message: string, error?: any) {
    const errorData = error instanceof Error
      ? {
          message: error.message,
          stack: error.stack,
          name: error.name,
        }
      : error;

    this.log(LogLevel.ERROR, source, message, errorData);
  }

  /**
   * Fatal level - critical error, app may crash
   */
  fatal(source: string, message: string, error?: any) {
    const errorData = error instanceof Error
      ? {
          message: error.message,
          stack: error.stack,
          name: error.name,
        }
      : error;

    this.log(LogLevel.FATAL, source, message, errorData);
  }

  /**
   * Log separator for visual organization
   */
  separator() {
    this.writeToFile('\n' + '-'.repeat(80) + '\n\n');
  }

  /**
   * Get log file path
   */
  getLogFilePath(): string {
    return this.logFilePath;
  }

  /**
   * Clear log file
   */
  clearLog() {
    try {
      fs.writeFileSync(this.logFilePath, '', 'utf8');
      this.initLogFile();
      this.info('Logger', 'Log file cleared');
    } catch (error) {
      console.error('[Logger] Failed to clear log file:', error);
    }
  }

  /**
   * Read log file contents
   */
  async readLog(lines?: number): Promise<string> {
    try {
      const content = await fs.promises.readFile(this.logFilePath, 'utf8');

      if (lines) {
        // Return last N lines
        const allLines = content.split('\n');
        return allLines.slice(-lines).join('\n');
      }

      return content;
    } catch (error) {
      console.error('[Logger] Failed to read log file:', error);
      return '';
    }
  }
}

// Export singleton instance
export const logger = new Logger();
