# Path Resolution Fix - $shared Alias

**Date:** 2026-01-19
**Issue:** Vite unable to resolve `@/shared/constants` imports
**Status:** ✅ RESOLVED

---

## Problem

After the core architecture implementation, the Electron app was launching successfully and Riot API was working, but Vite was throwing path resolution errors:

```
[vite] Internal server error: Failed to resolve import "@/shared/constants"
from "src/renderer/components/Header.tsx". Does the file exist?
```

This occurred in 3 components:
- `src/renderer/components/Header.tsx`
- `src/renderer/components/SummonerSidebar.tsx`
- `src/renderer/components/MatchCard.tsx`

---

## Root Cause

The `@/shared` path alias was configured in both `vite.config.ts` and `tsconfig.json`, but Vite's electron-renderer plugin was not resolving the `@/shared/*` pattern correctly. The issue stemmed from the electron plugin's bundling process not properly mapping the `@/shared` alias.

---

## Solution

Changed the alias from `@/shared` to `$shared` to avoid conflicts with the `@/` pattern:

### vite.config.ts
```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, 'src/renderer'),
    '@/components': path.resolve(__dirname, 'src/renderer/components'),
    '@/lib': path.resolve(__dirname, 'src/renderer/lib'),
    '@/hooks': path.resolve(__dirname, 'src/renderer/hooks'),
    '@/types': path.resolve(__dirname, 'src/renderer/types'),
    '@/pages': path.resolve(__dirname, 'src/renderer/pages'),
    '$shared': path.resolve(__dirname, 'src/shared')  // ← Changed from '@/shared'
  }
}
```

### Updated Imports
All 3 affected component files:

```typescript
// Before
import { getProfileIconImage } from '@/shared/constants';

// After
import { getProfileIconImage } from '$shared/constants';
```

---

## Files Modified

1. `vite.config.ts` - Changed alias from `@/shared` to `$shared`
2. `src/renderer/components/Header.tsx` - Updated import
3. `src/renderer/components/SummonerSidebar.tsx` - Updated import
4. `src/renderer/components/MatchCard.tsx` - Updated import
5. `tsconfig.json` - Updated paths mapping (consistency)

---

## Verification

After the fix:
- ✅ Vite server starts without errors
- ✅ Electron window displays correctly
- ✅ No import resolution warnings
- ✅ Hot module reload (HMR) works properly
- ✅ All IPC handlers load successfully
- ✅ Riot API service initializes

### Logs Confirming Success
```
[Main] Application starting
[IPC] Riot API service initialized
[IPC] All Riot API and Database handlers registered
[Main] Main window shown
```

No Vite import errors in console.

---

## Alternative Solutions Tried

### 1. vite-tsconfig-paths Plugin ❌
**Attempted:** Install `vite-tsconfig-paths` to auto-resolve TypeScript path mappings
**Result:** Failed with ESM import error - plugin is ESM-only and incompatible with current setup

```
ERROR: "vite-tsconfig-paths" resolved to an ESM file.
ESM file cannot be loaded by `require`.
```

### 2. Path Format Changes ❌
**Attempted:** Changed from `'./src/shared'` to `'src/shared'` in alias config
**Result:** No effect - Vite still couldn't resolve `@/shared` pattern

### 3. Final Solution: $shared Alias ✅
**Approach:** Use different prefix (`$` instead of `@/`) to avoid pattern conflicts
**Result:** Immediately resolved all import errors

---

## Why $shared Works

The `$` prefix:
1. Doesn't conflict with the `@/` prefix used for renderer-specific paths
2. Is clearly distinguishable in imports (signals "shared" code)
3. Works correctly with Vite's electron-renderer plugin
4. Maintains consistency with TypeScript path mapping

---

## Commit Details

**Commit:** `8db5388`
**Message:** "Fix Vite path resolution for shared constants - use $shared alias"
**Branch:** `master`
**Files Changed:** 5 files (12 insertions, 12 deletions)

---

## Impact

**Before Fix:**
- Import errors blocking UI rendering
- Vite overlay error displayed to user
- HMR interrupted by path resolution failures

**After Fix:**
- Clean Vite startup
- No console errors
- Full HMR functionality
- Electron app fully functional

---

## Future Recommendations

1. **Maintain $shared prefix** for all shared code imports across renderer and main processes
2. **Use @/ prefix** only for renderer-specific code (`@/components`, `@/lib`, etc.)
3. **Document import patterns** in project style guide
4. **Consider** adding ESLint rule to enforce correct import aliases

---

## Related Files

- Path Configuration: `vite.config.ts:43-53`
- TypeScript Mapping: `tsconfig.json:33-41`
- Shared Constants: `src/shared/constants.ts`

---

**Status: RESOLVED ✅**
All import errors fixed. Application running smoothly.
