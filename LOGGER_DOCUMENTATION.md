# 📝 Logger System Documentation

## Overview

JungleGAPP includes a comprehensive logging system that writes all application events, errors, and debugging information to a `debug.log` file in your project root directory.

## Features

✅ **Automatic File Writing** - All logs written to `debug.log`
✅ **Thread-Safe** - Queued writes prevent blocking
✅ **Log Rotation** - Automatically rotates when file exceeds 5MB
✅ **Structured Logging** - JSON data support
✅ **Multiple Log Levels** - DEBUG, INFO, WARN, ERROR, FATAL
✅ **Error Stack Traces** - Automatic error object serialization
✅ **Console Mirroring** - Logs also appear in console
✅ **Timestamp** - ISO 8601 timestamps on all entries

## Log File Location

```
Windows: C:\Users\Jake\Desktop\MAINPROJECT\JungleGAPP\debug.log
Mac/Linux: /path/to/project/debug.log
```

**Production (Packaged App):**
```
Windows: [AppFolder]\debug.log
Mac: [AppFolder]/debug.log
Linux: [AppFolder]/debug.log
```

## Log Levels

### DEBUG
Detailed information for debugging purposes.
```typescript
logger.debug('ComponentName', 'Variable value', { value: someVar });
```

### INFO
General information about application flow.
```typescript
logger.info('RiotAPI', 'Fetching match history', { puuid, count: 20 });
```

### WARN
Something unexpected but not critical.
```typescript
logger.warn('RiotAPI', 'Rate limit approaching', { remaining: 10 });
```

### ERROR
Error occurred but app can continue.
```typescript
logger.error('IPC', 'Failed to fetch summoner', error);
```

### FATAL
Critical error that may cause app crash.
```typescript
logger.fatal('Main', 'Unhandled exception', error);
```

## Usage Examples

### Basic Logging
```typescript
import { logger } from '@/main/services/logger';

// Simple info log
logger.info('MyComponent', 'Operation started');

// With additional data
logger.info('MyComponent', 'User action', {
  action: 'search',
  query: 'Doublelift#NA1',
});
```

### Error Logging
```typescript
try {
  await riskyOperation();
} catch (error) {
  // Logger automatically extracts message, stack, and name
  logger.error('MyComponent', 'Operation failed', error);
}
```

### Structured Data
```typescript
logger.info('MatchHistory', 'Matches fetched', {
  count: matches.length,
  puuid: summoner.puuid,
  region: 'na1',
  gappScores: matches.map(m => m.gappScore),
});
```

## Log Format

Each log entry includes:
- **Timestamp**: ISO 8601 format
- **Level**: DEBUG, INFO, WARN, ERROR, FATAL
- **Source**: Component/module name
- **Message**: Human-readable description
- **Data**: Optional structured data (JSON)

### Example Entry
```
[2026-01-18T21:30:45.123Z] [INFO] [RiotAPI] Fetching summoner: Doublelift#NA1
{
  "region": "na1",
  "gameName": "Doublelift",
  "tagLine": "NA1"
}

[2026-01-18T21:30:46.456Z] [ERROR] [IPC] Error getting summoner
{
  "message": "Riot API Error 404: Summoner not found",
  "stack": "Error: Riot API Error 404...\n    at RiotAPIService.getSummonerByRiotId...",
  "name": "Error"
}
```

## Current Integrations

### Main Process
```typescript
// src/main/index.ts
- Application startup/shutdown
- Window lifecycle events
- Uncaught exceptions
- Unhandled promise rejections
```

### Riot API Service
```typescript
// src/main/services/riotService.ts
- All API requests
- Rate limiting events
- API errors (429, 404, etc.)
- Request failures
```

### IPC Handlers
```typescript
// src/main/ipc-handlers.ts
- IPC handler initialization
- Summoner searches
- Match history requests
- Live game checks
- All API responses/errors
```

## Advanced Features

### Log Rotation
When `debug.log` exceeds 5MB:
1. Current log renamed to `debug.2026-01-18T21-30-45.log`
2. New `debug.log` created
3. Old logs preserved for review

### Visual Separator
```typescript
logger.separator();
// Writes: --------------------------------------------------------------------------------
```

### Clear Log File
```typescript
logger.clearLog();
// Deletes all content and reinitializes
```

### Read Log File
```typescript
// Read entire log
const content = await logger.readLog();

// Read last 100 lines
const lastLines = await logger.readLog(100);
```

### Get Log Path
```typescript
const path = logger.getLogFilePath();
console.log(`Logs at: ${path}`);
```

## Integration Guide

### In Main Process
```typescript
import { logger } from './services/logger';

function myFunction() {
  logger.info('MyModule', 'Starting operation');

  try {
    // Your code
    logger.debug('MyModule', 'Intermediate state', { someData });
  } catch (error) {
    logger.error('MyModule', 'Operation failed', error);
  }
}
```

### Global Error Handlers
Already configured in `src/main/index.ts`:
```typescript
process.on('uncaughtException', (error) => {
  logger.fatal('Process', 'Uncaught exception', error);
});

process.on('unhandledRejection', (reason) => {
  logger.fatal('Process', 'Unhandled rejection', { reason });
});
```

## Best Practices

### ✅ DO
- Use descriptive source names (component/module)
- Log important state changes
- Include relevant data objects
- Use appropriate log levels
- Log both success and failure

### ❌ DON'T
- Log sensitive data (API keys, passwords)
- Log in tight loops (performance)
- Use console.log (use logger instead)
- Log every variable (too verbose)
- Log user passwords or tokens

### Good Examples
```typescript
// ✅ Good - Clear source, message, and data
logger.info('SummonerSearch', 'Search completed', {
  gameName: 'Doublelift',
  region: 'na1',
  found: true,
});

// ✅ Good - Error with context
logger.error('MatchHistory', 'Failed to fetch matches', error);

// ❌ Bad - Too vague
logger.info('App', 'Something happened');

// ❌ Bad - Too verbose
logger.debug('Loop', `Processing item ${i}`, { item }); // In loop

// ❌ Bad - Sensitive data
logger.info('API', 'Request made', { apiKey: 'RGAPI-xxx' }); // NO!
```

## Viewing Logs

### During Development
1. Open terminal
2. Run: `tail -f debug.log` (Mac/Linux) or `Get-Content debug.log -Wait` (PowerShell)
3. Watch logs in real-time

### Manual Review
1. Open `debug.log` in text editor
2. Search for ERROR or FATAL
3. Review timestamps for debugging

### Programmatically
```typescript
// Read last 50 lines
const recent = await logger.readLog(50);
console.log(recent);
```

## Troubleshooting

### No log file created
- Check permissions in project directory
- Verify app has write access
- Check logger initialization in main.ts

### Log file too large
- Automatic rotation at 5MB
- Manually delete old rotated logs
- Adjust `maxLogSize` in logger.ts if needed

### Missing logs
- Ensure logger is imported and used
- Check log level (DEBUG won't show in production)
- Verify logger initialization succeeded

## Performance

- **Async Writes**: Non-blocking queue system
- **Batch Writing**: Up to 10 entries per write
- **Minimal Overhead**: ~1-2ms per log entry
- **Auto-Rotation**: Prevents unlimited growth

## Examples from JungleGAPP

### Application Start
```
[2026-01-18T21:00:00.000Z] [INFO] [Main] Application starting
{
  "version": "4.0.0",
  "platform": "win32",
  "electron": "28.1.0",
  "node": "24.13.0"
}
```

### Summoner Search
```
[2026-01-18T21:00:10.123Z] [INFO] [IPC] Getting summoner: Doublelift#NA1 in na1
[2026-01-18T21:00:10.456Z] [INFO] [RiotAPI] Fetching account: Doublelift#NA1
[2026-01-18T21:00:11.789Z] [INFO] [IPC] Successfully fetched summoner: Doublelift#NA1
```

### Error Example
```
[2026-01-18T21:00:15.000Z] [ERROR] [RiotAPI] Request failed: 404
{
  "url": "https://americas.api.riotgames.com/riot/account/v1/accounts/by-riot-id/Invalid/NA1",
  "errorText": "Data not found - summoner not found"
}
```

### Rate Limit Warning
```
[2026-01-18T21:00:20.000Z] [WARN] [RiotAPI] Rate limit reached, waiting 5000ms
[2026-01-18T21:00:25.100Z] [INFO] [RiotAPI] Fetching match: NA1_1234567890
```

## Summary

The logger system provides comprehensive debugging and monitoring capabilities:

✅ All errors automatically logged
✅ Application lifecycle tracked
✅ API requests/responses recorded
✅ Performance issues identifiable
✅ Debug information preserved
✅ Production-ready with rotation

**Location**: `debug.log` in project root
**Access**: Import `logger` from `@/main/services/logger`
**Levels**: DEBUG, INFO, WARN, ERROR, FATAL

Your app is now fully instrumented with professional logging! 🎉
