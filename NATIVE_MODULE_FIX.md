# Better-SQLite3 Native Module Fix

## Problem
`better-sqlite3` is a native Node.js addon that must be compiled for the specific Node.js version used by Electron. When you run `npm rebuild better-sqlite3`, it compiles for your system's Node.js version (v24), but Electron uses its own bundled Node.js version (v18.18.2 for Electron 28.3.3).

## Error Messages
- `Could not locate the bindings file` - Binary not found
- `NODE_MODULE_VERSION 137` vs `NODE_MODULE_VERSION 119` - Binary compiled for wrong Node version

## Solution

### Prerequisites
Install Visual Studio Build Tools with C++ support:
1. Download from: https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022
2. Run installer
3. Select "Desktop development with C++" workload
4. Install

### Rebuild for Electron
After installing VS Build Tools:
```bash
npm run rebuild
```

This runs `electron-rebuild -f -w better-sqlite3` which:
- Forces rebuild (`-f`)
- Targets only better-sqlite3 (`-w`)
- Compiles for Electron's Node.js version (v18.18.2)

### Verification
Run the app:
```bash
npm run dev
```

Check the console for:
- ✅ `[Database] Database initialized successfully`
- ❌ `[Database] Failed to initialize database` (if still broken)

## Graceful Degradation
The app is configured to run without the database:
- All database methods return `null`, `[]`, or default values when DB is unavailable
- Riot API calls work normally
- No crashes or blocking errors
- Cached data and session persistence disabled until DB works

## Architecture Changes
**vite.config.ts:22** - Externalized `better-sqlite3` to prevent Vite bundling
**database.ts** - All methods handle `this.db === null` gracefully

## Alternative: Use Different Database
If native compilation continues to fail, consider alternatives:
- IndexedDB (web-based)
- LocalStorage (simple key-value)
- sql.js (SQLite compiled to WebAssembly)
