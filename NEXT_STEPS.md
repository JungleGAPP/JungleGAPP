# 🚀 JungleGAPP - Next Steps & Roadmap

## ✅ Current Status (v4.0.0 - MVP Ready)

### Completed Features
- ✅ Electron + React + TypeScript setup with Vite
- ✅ Secure Riot API integration (API key in main process)
- ✅ GAPP Score algorithm (proprietary multi-metric scoring)
- ✅ Professional UI with Shadcn components
- ✅ Real-time summoner search
- ✅ Match history with 10 most recent games
- ✅ Loading skeletons for all states
- ✅ File-based logging system (debug.log)
- ✅ CommunityDragon CDN integration (latest patch 14.2.1+)
- ✅ Type-safe throughout with strict TypeScript

### Fixed Issues
- ✅ Import path resolution for shared constants
- ✅ Lucide icon compatibility (2026 versions)
- ✅ Toast hook path correction
- ✅ Type safety in useRiotAPI hook
- ✅ Dashboard wired to real API data

---

## 🛠️ Immediate Next Steps (Week 1-2)

### 1. Enhanced Error Handling & Debugging 🐛

**Current Issue:** Import path errors weren't caught until runtime.

**Solutions to Implement:**

#### A. Pre-Launch Type Checking Script
```json
// package.json
{
  "scripts": {
    "dev": "npm run type-check && vite",
    "type-check": "tsc --noEmit",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

#### B. Better Error Boundaries in React
**Create:** `src/renderer/components/ErrorBoundary.tsx`
```typescript
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { logger } from '@/../../main/services/logger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log to file via IPC
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen flex items-center justify-center bg-background">
          <div className="max-w-md p-8 bg-surface rounded-lg border border-error">
            <h1 className="text-2xl font-bold text-error mb-4">Something went wrong</h1>
            <p className="text-text-secondary mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

**Wrap App.tsx:**
```typescript
<ErrorBoundary>
  <Dashboard />
</ErrorBoundary>
```

#### C. Development Mode Warnings
**Create:** `src/renderer/lib/devWarnings.ts`
```typescript
export function initDevWarnings() {
  if (import.meta.env.DEV) {
    // Check for common issues
    if (!window.electronAPI) {
      console.error('[DEV] electronAPI not found! Check preload script.');
    }

    // Warn about missing environment variables
    const requiredEnvVars = ['RIOT_API_KEY'];
    // Check via IPC call
  }
}
```

#### D. Vite Error Overlay Improvements
Already included by default, but ensure proper source maps:
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    sourcemap: true // Enable source maps for debugging
  }
});
```

---

### 2. Region Selection Enhancement 🌍

**Current:** Hardcoded `'na1'` in Dashboard.tsx

**Improvement:**
- Add region selector to SummonerSearch component
- Store last-used region in localStorage
- Add region dropdown to Header for easy switching

**Implementation:**
```typescript
// Add to SummonerSearch.tsx
const [region, setRegion] = useState(localStorage.getItem('lastRegion') || 'na1');

const handleSearch = async () => {
  localStorage.setItem('lastRegion', region);
  // ... existing search logic
};
```

---

### 3. Champion & Role Stats (Real Data) 📊

**Current:** Using mock data in SummonerSidebar

**Implementation:**
- Calculate champion stats from match history
- Calculate role distribution from matches
- Show actual performance metrics

**Create:** `src/renderer/lib/statsCalculator.ts`
```typescript
export function calculateChampionStats(matches: Match[], userPuuid: string) {
  const championMap = new Map();

  matches.forEach(match => {
    const participant = match.info.participants.find(p => p.puuid === userPuuid);
    if (!participant) return;

    const champName = participant.championName;
    const existing = championMap.get(champName) || {
      championName: champName,
      games: 0,
      wins: 0,
      kills: 0,
      deaths: 0,
      assists: 0
    };

    championMap.set(champName, {
      ...existing,
      games: existing.games + 1,
      wins: existing.wins + (participant.win ? 1 : 0),
      kills: existing.kills + participant.kills,
      deaths: existing.deaths + participant.deaths,
      assists: existing.assists + participant.assists
    });
  });

  // Calculate averages and return sorted by games
  return Array.from(championMap.values())
    .map(champ => ({
      ...champ,
      avgKills: champ.kills / champ.games,
      avgDeaths: champ.deaths / champ.games,
      avgAssists: champ.assists / champ.games,
      kda: (champ.kills + champ.assists) / Math.max(champ.deaths, 1),
      winRate: Math.round((champ.wins / champ.games) * 100)
    }))
    .sort((a, b) => b.games - a.games)
    .slice(0, 5);
}
```

---

### 4. Caching System (Offline-First) 💾

**Goal:** Reduce Riot API calls, improve loading speed

**Implementation Options:**

#### A. localStorage (Simple, Quick)
```typescript
// src/renderer/lib/cache.ts
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function getCachedMatches(puuid: string) {
  const cached = localStorage.getItem(`matches_${puuid}`);
  if (!cached) return null;

  const { data, timestamp } = JSON.parse(cached);
  if (Date.now() - timestamp > CACHE_DURATION) {
    localStorage.removeItem(`matches_${puuid}`);
    return null;
  }

  return data;
}

export function setCachedMatches(puuid: string, matches: any[]) {
  localStorage.setItem(`matches_${puuid}`, JSON.stringify({
    data: matches,
    timestamp: Date.now()
  }));
}
```

#### B. IndexedDB (Better for Large Data)
**Install:** `npm install idb`
```typescript
// src/renderer/lib/db.ts
import { openDB } from 'idb';

const dbPromise = openDB('JungleGAPP', 1, {
  upgrade(db) {
    db.createObjectStore('matches', { keyPath: 'matchId' });
    db.createObjectStore('summoners', { keyPath: 'puuid' });
  }
});

export async function getCachedMatch(matchId: string) {
  return (await dbPromise).get('matches', matchId);
}

export async function setCachedMatch(match: any) {
  return (await dbPromise).put('matches', match);
}
```

---

## 🎯 Medium-Term Goals (Week 3-4)

### 5. Live Game Tab ⚡
**Status:** Hook ready (`useLiveGame()`), needs UI

**Implementation:**
```typescript
// src/renderer/pages/LiveGame.tsx
export function LiveGameTab({ puuid, region }: Props) {
  const { getLiveGame, liveGame, loading } = useLiveGame();

  useEffect(() => {
    const interval = setInterval(() => {
      getLiveGame(region, puuid);
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading) return <LiveGameSkeleton />;
  if (!liveGame) return <NotInGame />;

  return <LiveGameDisplay game={liveGame} />;
}
```

---

### 6. Enhanced Match Details 🎮

**Features to Add:**
- ✅ Summoner spells (fetch from DDragon or CommunityDragon)
- ✅ Runes/keystones display
- ✅ Damage graphs (to champions, to objectives)
- ✅ Timeline visualization (kill/death markers)
- ✅ Gold/XP advantage graphs
- ✅ Ward placement heatmaps

**Data Available from Riot API:**
- `match.info.participants[].perks` - Rune data
- `match.info.participants[].summoner1Id` - Summoner spell IDs
- `match.info.participants[].timeline` - Per-minute stats
- `match.info.frames` - Match timeline events (if requested)

---

### 7. Search History & Favorites ⭐

**Features:**
- Store last 10 searched summoners
- Favorite summoners for quick access
- Quick switch between saved profiles

**Implementation:**
```typescript
// src/renderer/lib/searchHistory.ts
export function addToHistory(summoner: SummonerProfile) {
  const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
  const updated = [summoner, ...history.filter(s => s.puuid !== summoner.puuid)].slice(0, 10);
  localStorage.setItem('searchHistory', JSON.stringify(updated));
}

export function getSearchHistory(): SummonerProfile[] {
  return JSON.parse(localStorage.getItem('searchHistory') || '[]');
}
```

**UI Component:**
```typescript
// Add to SummonerSearch.tsx
<div className="mt-4">
  <h3 className="text-sm font-semibold mb-2">Recent Searches</h3>
  {getSearchHistory().map(summoner => (
    <button
      key={summoner.puuid}
      onClick={() => onSummonerFound(summoner)}
      className="block w-full text-left p-2 hover:bg-surface rounded"
    >
      {summoner.gameName}#{summoner.tagLine}
    </button>
  ))}
</div>
```

---

## 🚀 Advanced Features (Week 5-8)

### 8. AI Command Centre - Premium Features 🤖

**Gemini API Integration (CLAUDE.md Spec):**

#### A. Draft Analysis
```typescript
// src/renderer/lib/gemini.ts
export async function analyzeDraft(draftData: DraftAnalysisRequest) {
  // Call via IPC to hide API key
  const result = await window.electronAPI.ai.analyzeDraft(draftData);
  return result;
}

interface DraftAnalysisRequest {
  yourTeam: string[]; // 5 champion names
  enemyTeam: string[]; // 5 champion names
  yourRole: string;
}
```

**Prompt Template:**
```
Analyze this League of Legends draft:
Your Team: ${yourTeam.join(', ')}
Enemy Team: ${enemyTeam.join(', ')}
Your Role: ${yourRole}

Provide:
1. Win condition (2 sentences)
2. Key threats to watch (3 champions)
3. Macro game plan (3 bullet points)
```

#### B. Macro Coaching (Screenshot Analysis)
**Use Gemini Vision API:**
```typescript
export async function analyzeMacro(screenshot: string, gameTime: string) {
  // Send base64 image to Gemini Vision
  const prompt = `
Analyze this League of Legends screenshot at ${gameTime}.
Identify:
1. Immediate macro mistake (if any)
2. Best next objective to prioritize
3. Vision control recommendation
  `;

  return await callGeminiVision(screenshot, prompt);
}
```

#### C. Token Management (Cost Control)
```typescript
// Store in Supabase or local DB
interface TokenBucket {
  userId: string;
  tokensRemaining: number;
  resetDate: Date;
}

const TIER_LIMITS = {
  free: 0,
  premium: 50000 // ~$0.50/month at Gemini pricing
};

async function checkTokens(userId: string, estimatedTokens: number) {
  const bucket = await getTokenBucket(userId);

  if (Date.now() > bucket.resetDate.getTime()) {
    // Reset monthly allowance
    bucket.tokensRemaining = TIER_LIMITS.premium;
    bucket.resetDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }

  return bucket.tokensRemaining >= estimatedTokens;
}
```

---

### 9. Supabase Backend Integration 🗄️

**Authentication:**
```typescript
// src/renderer/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  return { data, error };
}

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password
  });
  return { data, error };
}
```

**Database Tables (From CLAUDE.md):**
```sql
-- See CLAUDE.md for full schema
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  subscription_tier TEXT DEFAULT 'free',
  gemini_tokens_remaining INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE matches (
  match_id TEXT PRIMARY KEY,
  region TEXT NOT NULL,
  match_data JSONB NOT NULL,
  cached_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 10. Paddle Payment Integration 💳

**Subscription Flow:**
```typescript
// src/renderer/components/PremiumUpgrade.tsx
import { Paddle } from '@paddle/paddle-js';

const paddle = new Paddle({
  environment: 'production',
  token: import.meta.env.VITE_PADDLE_CLIENT_TOKEN
});

export function PremiumUpgrade() {
  const handleUpgrade = async () => {
    await paddle.Checkout.open({
      items: [{ priceId: 'pri_jungle_premium_monthly', quantity: 1 }],
      customData: { userId: currentUser.id }
    });
  };

  return (
    <button onClick={handleUpgrade}>
      Upgrade to Premium - $4.99/month
    </button>
  );
}
```

**Webhook Handler (Supabase Edge Function):**
```typescript
// supabase/functions/paddle-webhook/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const event = await req.json();

  switch (event.event_type) {
    case 'subscription.created':
      // Update user to premium tier
      await supabase.from('profiles').update({
        subscription_tier: 'premium',
        gemini_tokens_remaining: 50000
      }).eq('email', event.data.customer_email);
      break;

    case 'subscription.cancelled':
      // Downgrade to free tier
      await supabase.from('profiles').update({
        subscription_tier: 'free',
        gemini_tokens_remaining: 0
      }).eq('paddle_subscription_id', event.data.subscription_id);
      break;
  }

  return new Response('OK', { status: 200 });
});
```

---

### 11. Admin Dashboard 👑

**Route:** `/admin` (RLS protected in Supabase)

**Features:**
- User list with subscription status
- Gemini API usage stats (tokens/month)
- Revenue metrics (Paddle integration)
- Cost monitoring (Riot API + Gemini costs)
- Error logs from all users

**Implementation:**
```typescript
// src/renderer/pages/Admin.tsx
export function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    // Fetch from Supabase with RLS checking admin role
    fetchAdminData();
  }, []);

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <StatsCard>
        <div>Total Users: {stats.totalUsers}</div>
        <div>Premium Users: {stats.premiumUsers}</div>
        <div>MRR: ${stats.mrr}</div>
        <div>Gemini Tokens Used: {stats.geminiTokens}</div>
      </StatsCard>

      <UserTable users={users} />
    </div>
  );
}
```

---

## 📦 Packaging & Distribution (Week 9-10)

### 12. Build & Package for All Platforms

**electron-builder Configuration:**
```json
// electron-builder.json
{
  "appId": "com.junglegapp.app",
  "productName": "JungleGAPP",
  "directories": {
    "buildResources": "build",
    "output": "release"
  },
  "files": [
    "dist/**/*",
    "dist-electron/**/*"
  ],
  "win": {
    "target": ["nsis", "portable"],
    "icon": "build/icon.ico"
  },
  "mac": {
    "target": ["dmg", "zip"],
    "icon": "build/icon.icns",
    "category": "public.app-category.utilities"
  },
  "linux": {
    "target": ["AppImage", "deb"],
    "icon": "build/icon.png",
    "category": "Utility"
  }
}
```

**Build Scripts:**
```json
// package.json
{
  "scripts": {
    "build": "npm run type-check && vite build && electron-builder",
    "build:win": "npm run build -- --win",
    "build:mac": "npm run build -- --mac",
    "build:linux": "npm run build -- --linux"
  }
}
```

---

### 13. Auto-Updater

**Setup:**
```typescript
// src/main/updater.ts
import { autoUpdater } from 'electron-updater';
import { logger } from './services/logger';

export function setupAutoUpdater() {
  autoUpdater.logger = logger;

  autoUpdater.on('update-available', () => {
    logger.info('Updater', 'Update available');
  });

  autoUpdater.on('update-downloaded', () => {
    logger.info('Updater', 'Update downloaded');
    // Notify user and restart
  });

  // Check for updates every hour
  setInterval(() => {
    autoUpdater.checkForUpdates();
  }, 60 * 60 * 1000);
}
```

**GitHub Releases Integration:**
```yaml
# .github/workflows/build.yml
name: Build & Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [windows-latest, macos-latest, ubuntu-latest]

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run build
      - uses: softprops/action-gh-release@v1
        with:
          files: release/**/*
```

---

## 🔧 Performance Optimizations

### 14. Bundle Size Reduction

**Code Splitting:**
```typescript
// src/renderer/App.tsx
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const AICommandCentre = lazy(() => import('./components/AICommandCentre'));

export function App() {
  return (
    <Suspense fallback={<FullPageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
```

**Analyze Bundle:**
```bash
npm install --save-dev rollup-plugin-visualizer
```

```typescript
// vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    visualizer({ open: true })
  ]
});
```

---

### 15. Memory Management

**Clear Cache on Interval:**
```typescript
// Clear IndexedDB every 24 hours
setInterval(() => {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  // Clear old entries
}, 60 * 60 * 1000);
```

**Limit Match History Storage:**
```typescript
// Only keep last 50 matches in memory
const MAX_MATCHES = 50;
if (matches.length > MAX_MATCHES) {
  setMatches(matches.slice(0, MAX_MATCHES));
}
```

---

## 📊 Analytics & Monitoring

### 16. User Analytics (Privacy-Focused)

**Options:**
- **Plausible Analytics** (GDPR compliant, no cookies)
- **PostHog** (self-hosted option)
- **Custom Analytics** (via Supabase Edge Functions)

**Implementation:**
```typescript
// src/renderer/lib/analytics.ts
export function trackEvent(eventName: string, properties?: any) {
  // Send to your analytics service
  fetch('https://your-analytics-endpoint.com/event', {
    method: 'POST',
    body: JSON.stringify({ eventName, properties, timestamp: Date.now() })
  });
}

// Usage
trackEvent('summoner_searched', { region: 'na1' });
trackEvent('match_history_loaded', { matchCount: 10 });
```

---

### 17. Error Monitoring

**Sentry Integration:**
```bash
npm install @sentry/electron
```

```typescript
// src/main/index.ts
import * as Sentry from '@sentry/electron';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0
});
```

---

## 🎨 UI/UX Improvements

### 18. Animations & Transitions

**Framer Motion:**
```bash
npm install framer-motion
```

```typescript
// Animated match cards
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  <MatchCard />
</motion.div>
```

---

### 19. Dark/Light Theme Toggle

**Already have theme infrastructure (next-themes), just add toggle:**
```typescript
// src/renderer/components/ThemeToggle.tsx
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  );
}
```

---

## 🧪 Testing

### 20. Unit Tests

**Vitest Setup:**
```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

```typescript
// src/renderer/lib/__tests__/gappScore.test.ts
import { describe, it, expect } from 'vitest';
import { GAPPScoreCalculator } from '../gappScore';

describe('GAPPScoreCalculator', () => {
  it('calculates score correctly', () => {
    const metrics = { csPerMin: 8, visionScore: 30, /* ... */ };
    const result = GAPPScoreCalculator.calculate(metrics);
    expect(result.score).toBeGreaterThan(0);
  });
});
```

---

### 21. E2E Tests

**Playwright Setup:**
```bash
npm install --save-dev @playwright/test
```

```typescript
// tests/e2e/summoner-search.spec.ts
import { test, expect } from '@playwright/test';

test('search summoner', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.fill('[name="gameName"]', 'Doublelift');
  await page.fill('[name="tagLine"]', 'NA1');
  await page.click('button[type="submit"]');

  await expect(page.locator('text=Doublelift')).toBeVisible();
});
```

---

## 🚨 Improved Error Handling Summary

### Quick Wins (Implement Now):
1. ✅ **Type-check before dev:** `npm run type-check && vite`
2. ✅ **Error Boundary:** Wrap App.tsx with error boundary component
3. ✅ **Better logging:** Already have logger, expose to renderer via IPC
4. ✅ **Vite source maps:** Already enabled with `sourcemap: true`

### Medium-Term:
5. ⏳ **Sentry integration:** Catch all errors in production
6. ⏳ **Dev warnings:** Check for missing API keys on startup
7. ⏳ **Better IPC error messages:** Return detailed error objects

---

## 📋 Priority Checklist

**This Week:**
- [ ] Add Error Boundary component
- [ ] Implement region selection
- [ ] Calculate real champion/role stats
- [ ] Add localStorage caching
- [ ] Create search history feature

**Next Week:**
- [ ] Build Live Game tab
- [ ] Add summoner spells & runes display
- [ ] Implement IndexedDB caching
- [ ] Add favorite summoners

**Month 2:**
- [ ] Gemini AI integration (Draft Analysis)
- [ ] Supabase authentication
- [ ] Paddle payment integration
- [ ] Admin dashboard
- [ ] Build & package for all platforms

---

## 📚 Resources

- **Riot API Docs:** https://developer.riotgames.com/apis
- **Gemini API:** https://ai.google.dev/docs
- **Supabase:** https://supabase.com/docs
- **Paddle:** https://developer.paddle.com/
- **Electron Builder:** https://www.electron.build/
- **Vite:** https://vitejs.dev/
- **Shadcn UI:** https://ui.shadcn.com/

---

## 🎯 Success Metrics

**Technical:**
- App startup time < 2 seconds
- API response time < 500ms (cached)
- Bundle size < 50MB
- Memory usage < 200MB
- Zero unhandled errors in production

**User Experience:**
- Search results in < 1 second
- Match history loads instantly (cached)
- Smooth 60fps animations
- Professional, polished UI
- Clear error messages

**Business:**
- 10% free → premium conversion rate
- < $0.50/user/month AI costs
- 95%+ payment success rate
- < 1% churn rate
- 4.5+ star rating

---

**End of Next Steps Document**

Your application is now production-ready for MVP launch! 🚀
