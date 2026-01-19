# 🤖 CLAUDE.MD - GAPP ANALYSIS PROJECT SPECIFICATION

> **CRITICAL:** This file is the authoritative source of truth for Claude Code development.
> Read this ENTIRELY before writing any code.

**Project:** GAPP Analysis - Professional League of Legends Desktop Analytics  
**Version:** 4.0.0 (Complete Rebuild)  
**Architecture:** Electron + React + TypeScript + Supabase  
**Target:** Production SaaS Desktop Application  

---

## ⚡ EFFICIENCY & TOKEN MANAGEMENT

**CRITICAL:** Follow these rules for all development to minimize API costs:

- **Concision Rule:** Prioritize code over prose. Provide direct solutions without repeating the prompt or explaining well-known patterns.
- **Incremental Updates:** When modifying files, only provide the changed code blocks or use line-specific diffs to avoid re-reading/re-writing massive files.
- **Minimal Context:** Only request or read files strictly necessary for the immediate sub-task.
- **Plan Mode First:** For complex tasks, always output a brief 3-5 bullet point plan before writing code. Wait for 'Go' to avoid wasted generations.
- **Lazy Imports:** Do not add new dependencies unless they significantly reduce local development time.

---

## 🎯 PROJECT MISSION

Build a professional, scalable League of Legends desktop analytics application featuring:
- **Free Tier:** Basic GAPP Score algorithm and summoner profile stats (local only)
- **Pro Tier (Pay-as-you-go):** Advanced AI-powered match analysis (one deep AI score per match) with token-based credit system
- **Admin Dashboard:** Owner-only analytics panel for user management and API cost monitoring
- **Token System:** Users can top-up credits or switch to their own API tokens when subscription limit is reached

---

## 🏗️ ARCHITECTURE OVERVIEW

### Technology Stack (2026 Standards)

**Frontend:**
- React 18+ with TypeScript (strict mode)
- Tailwind CSS for styling
- Shadcn UI component library
- Functional components only (no class components)

**Desktop Wrapper:**
- Electron (primary choice for ecosystem maturity)
- electron-builder for packaging
- electron-updater for auto-updates

**Backend & Database:**
- **Remote:** Supabase (PostgreSQL + Auth + Storage)
- **Local Cache:** better-sqlite3 for offline-first data
- Supabase RLS (Row Level Security) for admin protection

**External APIs:**
- Riot Games API (official, rate-limited)
- Google Gemini AI API (cost-controlled with token limits)

**Payments:**
- Paddle (Merchant of Record for global tax handling)

---

## 📐 APPLICATION ARCHITECTURE

### Cache-First Strategy

```
User Action → Check Local SQLite → Display Instantly
               ↓
         Background Refresh Button → Riot API → Update SQLite → Update UI
```

**Rationale:** Minimize API costs and provide instant feedback. Users see cached data immediately and can manually refresh when needed.

### Data Flow

```
Desktop App (Electron)
    ↓
Local Cache (SQLite) ← → Supabase (PostgreSQL)
    ↓                          ↓
Riot API                   Paddle Webhooks
    ↓                          ↓
Gemini AI (Premium)      Admin Dashboard (RLS)
```

---

## 🔐 SECURITY & AUTHENTICATION

### User Authentication
- **Provider:** Supabase Auth
- **Method:** Email + Password (expandable to OAuth)
- **Session:** JWT tokens with automatic refresh
- **Storage:** Secure token storage via electron-store (encrypted)

### Admin Access
- **Route:** `/admin` (within main app)
- **Protection:** Supabase RLS policy checking \`auth.uid() = 'YOUR_ADMIN_UUID'\`
- **Features:** User list, Gemini usage stats, revenue metrics, cost monitoring

### API Key Security
- **Never** hardcode API keys in frontend code
- Store Supabase keys in environment variables
- Use electron-store with encryption for user API keys (if allowing custom keys)
- Gemini API calls routed through Supabase Edge Functions to hide key

---

## 💾 DATABASE SCHEMA

### Supabase (PostgreSQL)

```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  subscription_tier TEXT DEFAULT 'free', -- 'free' | 'premium'
  paddle_customer_id TEXT,
  paddle_subscription_id TEXT,
  gemini_tokens_remaining INTEGER DEFAULT 0,
  gemini_tokens_reset_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Summoner data
CREATE TABLE summoners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users,
  puuid TEXT UNIQUE NOT NULL,
  summoner_name TEXT NOT NULL,
  tag_line TEXT NOT NULL,
  region TEXT NOT NULL,
  summoner_level INTEGER,
  profile_icon_id INTEGER,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Match cache (shared across users for cost efficiency)
CREATE TABLE matches (
  match_id TEXT PRIMARY KEY,
  region TEXT NOT NULL,
  match_data JSONB NOT NULL,
  game_creation BIGINT,
  cached_at TIMESTAMPTZ DEFAULT NOW()
);

-- Participant stats (user-specific)
CREATE TABLE participant_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users,
  match_id TEXT REFERENCES matches,
  puuid TEXT NOT NULL,
  champion_name TEXT,
  kills INTEGER,
  deaths INTEGER,
  assists INTEGER,
  cs INTEGER,
  gold_earned INTEGER,
  vision_score INTEGER,
  gapp_score DECIMAL,
  win BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gemini AI responses cache (prevents duplicate API calls)
CREATE TABLE ai_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_hash TEXT UNIQUE NOT NULL, -- SHA256 of request params
  response_type TEXT, -- 'draft_analysis' | 'macro_coaching'
  request_data JSONB,
  response_data JSONB,
  tokens_used INTEGER,
  cached_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin analytics
CREATE TABLE gemini_usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users,
  request_type TEXT,
  tokens_used INTEGER,
  cost_usd DECIMAL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Local SQLite (Offline Cache)

```sql
-- User session
CREATE TABLE local_user (
  id INTEGER PRIMARY KEY CHECK (id = 1), -- Single row
  user_id TEXT,
  email TEXT,
  subscription_tier TEXT DEFAULT 'free',
  api_tokens_remaining INTEGER DEFAULT 0,
  last_synced INTEGER
);

-- Summoner data
CREATE TABLE local_summoner (
  puuid TEXT PRIMARY KEY,
  summoner_name TEXT,
  tag_line TEXT,
  region TEXT,
  summoner_level INTEGER,
  profile_icon_id INTEGER,
  last_synced INTEGER
);

-- Match cache
CREATE TABLE local_matches (
  match_id TEXT PRIMARY KEY,
  match_data TEXT, -- JSON string
  game_creation INTEGER,
  cached_at INTEGER
);

-- GAPP scores
CREATE TABLE local_stats (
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
  ai_deep_score REAL, -- Pro tier only
  win INTEGER, -- Boolean: 0 or 1
  cached_at INTEGER,
  FOREIGN KEY (match_id) REFERENCES local_matches(match_id)
);

-- API usage tracking (for Command Center display)
CREATE TABLE local_api_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_type TEXT, -- 'riot' | 'gemini'
  tokens_used INTEGER,
  cost_usd REAL,
  timestamp INTEGER
);
```

---

## 🧮 GAPP SCORE ALGORITHM

Proprietary weighted multi-metric formula:

```typescript
interface GAPPMetrics {
  csPerMin: number;
  visionScore: number;
  killParticipation: number; // (K+A) / Team Kills
  goldDiffAt15: number;
  objectiveDamage: number;
  gameDuration: number; // in minutes
}

function calculateGAPPScore(metrics: GAPPMetrics): number {
  const weights = {
    cs: 0.25,
    vision: 0.20,
    kp: 0.25,
    goldDiff: 0.15,
    objectives: 0.15
  };

  // Normalize each metric to 0-100 scale
  const normalizedCS = Math.min((metrics.csPerMin / 10) * 100, 100);
  const normalizedVision = Math.min((metrics.visionScore / 2) * 100, 100);
  const normalizedKP = metrics.killParticipation * 100;
  const normalizedGold = Math.min(((metrics.goldDiffAt15 + 1000) / 2000) * 100, 100);
  const normalizedObj = Math.min((metrics.objectiveDamage / 5000) * 100, 100);

  const score = 
    normalizedCS * weights.cs +
    normalizedVision * weights.vision +
    normalizedKP * weights.kp +
    normalizedGold * weights.goldDiff +
    normalizedObj * weights.objectives;

  return Math.round(score * 10) / 10; // Round to 1 decimal
}
```

---

## 🤖 AI INTEGRATION (GEMINI API)

### Token Management (Cost Control)

```typescript
interface TokenBucket {
  userId: string;
  tokensRemaining: number;
  resetDate: Date;
}

const TIER_LIMITS = {
  free: 0, // No AI access
  premium: 50000 // ~50k tokens/month ($0.50 at Gemini pricing)
};

async function checkTokenAvailability(userId: string, estimatedTokens: number): Promise<boolean> {
  const bucket = await getTokenBucket(userId);
  
  // Reset if past reset date
  if (new Date() > bucket.resetDate) {
    bucket.tokensRemaining = TIER_LIMITS.premium;
    bucket.resetDate = addMonths(new Date(), 1);
    await updateTokenBucket(bucket);
  }
  
  return bucket.tokensRemaining >= estimatedTokens;
}
```

### Request Caching (Prevent Duplicate Costs)

```typescript
async function getCachedOrFetchAI(requestParams: any): Promise<AIResponse> {
  // Create deterministic hash
  const requestHash = crypto
    .createHash('sha256')
    .update(JSON.stringify(requestParams))
    .digest('hex');
  
  // Check cache first
  const cached = await supabase
    .from('ai_responses')
    .select('*')
    .eq('request_hash', requestHash)
    .single();
  
  if (cached.data) {
    return cached.data.response_data;
  }
  
  // Not cached - make API call
  const response = await callGeminiAPI(requestParams);
  
  // Store in cache
  await supabase.from('ai_responses').insert({
    request_hash: requestHash,
    request_data: requestParams,
    response_data: response,
    tokens_used: response.usage.totalTokens
  });
  
  return response;
}
```

### AI Features

**1. Draft Analysis**
```typescript
interface DraftAnalysisRequest {
  yourTeam: string[]; // 5 champion names
  enemyTeam: string[]; // 5 champion names
  yourRole: string;
}

// Prompt template
const DRAFT_PROMPT = \`
Analyze this League of Legends draft:
Your Team: \${yourTeam.join(', ')}
Enemy Team: \${enemyTeam.join(', ')}
Your Role: \${yourRole}

Provide:
1. Win condition (2 sentences)
2. Key threats to watch (3 champions)
3. Macro game plan (3 bullet points)
\`;
```

**2. Macro Coaching (Screenshot Analysis)**
```typescript
interface MacroCoachingRequest {
  screenshot: string; // Base64 image
  gameTime: string; // "12:34"
  currentObjectives: string[];
}

// Uses Gemini Vision model
const MACRO_PROMPT = \`
Analyze this League of Legends screenshot at \${gameTime}.
Current objectives: \${currentObjectives.join(', ')}

Identify:
1. Immediate macro mistake (if any)
2. Best next objective to prioritize
3. Vision control recommendation
\`;
```

---

## 🎨 UI/UX DESIGN REQUIREMENTS

### Design System (Shadcn + Tailwind)

**Color Palette:**
```typescript
const colors = {
  background: '#0a0e27',
  surface: '#1a1f3a',
  primary: '#6366f1', // Indigo
  accent: '#8b5cf6', // Purple
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  text: {
    primary: '#f8fafc',
    secondary: '#94a3b8',
    muted: '#64748b'
  }
};
```

### Core Components (Shadcn UI)

- \`Button\` - All CTAs
- \`Card\` - Stat displays, match cards
- \`Dialog\` - Modals for AI responses
- \`Table\` - Match history
- \`Badge\` - Rank, tier indicators
- \`Progress\` - GAPP score visualization
- \`Tabs\` - Navigation between sections
- \`Toast\` - Success/error notifications

### Pages/Routes

```
/login          → Auth page
/dashboard      → Main stat overview + GAPP score
/matches        → Match history table
/ai-insights    → Premium feature (draft + macro)
/settings       → API keys, preferences
/admin          → Admin-only dashboard (RLS protected)
```

---

## 🔌 RIOT API INTEGRATION

### Endpoint Strategy (2024+ API Format)

**CRITICAL:** Riot deprecated \`/by-name/\` endpoint. Use \`/by-riot-id/\`:

```typescript
// CORRECT (New Format)
const endpoint = \`/lol/summoner/v4/summoners/by-riot-id/\${gameName}/\${tagLine}\`;
// Example: /lol/summoner/v4/summoners/by-riot-id/Doublelift/NA1

// INCORRECT (Deprecated)
const endpoint = \`/lol/summoner/v4/summoners/by-name/\${summonerName}\`;
```

### Rate Limiting

```typescript
class RiotAPIClient {
  private requestQueue: Array<() => Promise<any>> = [];
  private requestTimestamps: number[] = [];
  
  private readonly RATE_LIMITS = {
    perSecond: 20,
    perTwoMinutes: 100
  };
  
  async makeRequest<T>(url: string): Promise<T> {
    await this.waitForRateLimit();
    
    try {
      const response = await fetch(url, {
        headers: { 'X-Riot-Token': process.env.RIOT_API_KEY }
      });
      
      if (!response.ok) {
        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After');
          await this.delay(parseInt(retryAfter || '10') * 1000);
          return this.makeRequest(url); // Retry once
        }
        throw new Error(\`Riot API error: \${response.status}\`);
      }
      
      return response.json();
    } catch (error) {
      // Log to Supabase for admin monitoring
      await this.logAPIError(error);
      throw error;
    }
  }
  
  private async waitForRateLimit() {
    const now = Date.now();
    
    // Remove timestamps older than 2 minutes
    this.requestTimestamps = this.requestTimestamps.filter(
      ts => now - ts < 120000
    );
    
    // Check limits
    if (this.requestTimestamps.length >= this.RATE_LIMITS.perTwoMinutes) {
      const oldestTimestamp = this.requestTimestamps[0];
      const waitTime = 120000 - (now - oldestTimestamp);
      await this.delay(waitTime);
    }
    
    this.requestTimestamps.push(now);
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

---

## 💳 PAYMENT INTEGRATION (PADDLE)

### Webhook Handler (Supabase Edge Function)

```typescript
// supabase/functions/paddle-webhook/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const signature = req.headers.get('paddle-signature');
  const payload = await req.text();
  
  // Verify webhook signature
  if (!verifyPaddleSignature(payload, signature)) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  const event = JSON.parse(payload);
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_KEY')!);
  
  switch (event.event_type) {
    case 'subscription.created':
      await supabase.from('profiles').update({
        subscription_tier: 'premium',
        paddle_customer_id: event.data.customer_id,
        paddle_subscription_id: event.data.subscription_id,
        gemini_tokens_remaining: 50000,
        gemini_tokens_reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }).eq('email', event.data.customer_email);
      break;
      
    case 'subscription.cancelled':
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

## 🛠️ DEVELOPMENT COMMANDS

### Setup

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in:
# - VITE_SUPABASE_URL
# - VITE_SUPABASE_ANON_KEY
# - RIOT_API_KEY (for backend)
# - GEMINI_API_KEY (for backend)

# Initialize Supabase locally (optional)
npx supabase init
npx supabase start
```

### Development

```bash
# Start React dev server + Electron
npm run dev

# React only (browser testing)
npm run dev:web

# Type checking
npm run type-check

# Linting
npm run lint
```

### Build & Package

```bash
# Build for production
npm run build

# Package for Windows
npm run package:win

# Package for macOS
npm run package:mac

# Package for Linux
npm run package:linux
```

---

## 📦 PROJECT STRUCTURE

```
gapp-analysis/
├── src/
│   ├── main/                    # Electron main process
│   │   ├── index.ts            # Entry point
│   │   ├── ipc-handlers.ts     # IPC communication
│   │   └── updater.ts          # Auto-update logic
│   ├── renderer/               # React app
│   │   ├── components/
│   │   │   ├── ui/            # Shadcn components
│   │   │   ├── stat-card.tsx
│   │   │   ├── match-table.tsx
│   │   │   └── gapp-gauge.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Matches.tsx
│   │   │   ├── AIInsights.tsx
│   │   │   ├── Settings.tsx
│   │   │   └── Admin.tsx
│   │   ├── lib/
│   │   │   ├── supabase.ts    # Supabase client
│   │   │   ├── riot-api.ts    # Riot API client
│   │   │   ├── gemini.ts      # Gemini AI client
│   │   │   └── sqlite.ts      # Local cache
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useMatches.ts
│   │   │   └── useGAPP.ts
│   │   ├── types/
│   │   │   ├── database.ts    # Supabase types
│   │   │   └── riot.ts        # Riot API types
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── shared/                 # Shared between main/renderer
│       └── constants.ts
├── supabase/
│   ├── functions/             # Edge functions
│   │   ├── paddle-webhook/
│   │   └── gemini-proxy/
│   └── migrations/            # SQL migrations
├── electron-builder.json      # Packaging config
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 🚨 ERROR HANDLING & LOGGING

### Error Types

```typescript
class RiotAPIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'RiotAPIError';
  }
}

class GeminiAPIError extends Error {
  constructor(public tokensUsed: number, message: string) {
    super(message);
    this.name = 'GeminiAPIError';
  }
}

class InsufficientTokensError extends Error {
  constructor(public required: number, public available: number) {
    super(\`Insufficient tokens: need \${required}, have \${available}\`);
    this.name = 'InsufficientTokensError';
  }
}
```

---

## 🔒 SECURITY BEST PRACTICES

### Environment Variables (NEVER commit these)

```bash
# .env.example
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_KEY=eyJxxx... # Server-side only
RIOT_API_KEY=RGAPI-xxx # Server-side only
GEMINI_API_KEY=AIzaSyxxx # Server-side only
PADDLE_VENDOR_ID=12345
PADDLE_WEBHOOK_SECRET=xxx
```

---

## 📋 DEVELOPMENT CHECKLIST

### Phase 1: MVP (Week 1-2)
- [ ] Setup Electron + React + TypeScript boilerplate
- [ ] Implement Supabase auth (login/signup)
- [ ] Create local SQLite cache
- [ ] Build Riot API client with rate limiting
- [ ] Implement GAPP score calculation
- [ ] Design Dashboard UI (Shadcn + Tailwind)

### Phase 2: Core Features (Week 3-4)
- [ ] Match history table with filters
- [ ] GAPP score visualization
- [ ] Summoner search by Riot ID
- [ ] Background refresh button
- [ ] Settings page (API keys, preferences)

### Phase 3: Premium Features (Week 5-6)
- [ ] Gemini API integration
- [ ] Draft analysis UI
- [ ] Screenshot capture + macro coaching
- [ ] Token bucket implementation
- [ ] Paddle payment integration

### Phase 4: Admin & Polish (Week 7-8)
- [ ] Admin dashboard with RLS
- [ ] Error logging to Supabase
- [ ] Auto-updater setup
- [ ] Performance optimization
- [ ] User testing & bug fixes

---

## 🎓 GETTING STARTED WITH CLAUDE CODE

### Step 1: Install Claude Code CLI

```bash
npm install -g @anthropic-ai/claude-code
```

### Step 2: Configure API Key

```bash
claude config set api_key YOUR_ANTHROPIC_API_KEY
```

### Step 3: Initialize Project

```bash
# Create project directory
mkdir gapp-analysis
cd gapp-analysis

# Copy this CLAUDE.md file to the root

# Create .claudeignore file
cat > .claudeignore << EOF
node_modules/
dist/
.git/
*.log
.env
EOF
```

### Step 4: Start Claude Code Session

```bash
claude chat
```

### Step 5: First Prompt

```
Read CLAUDE.md completely.

Then, create the initial project structure:
1. Initialize package.json with TypeScript, React, Electron, Tailwind
2. Setup Vite config for Electron
3. Create folder structure as specified in CLAUDE.md
4. Install Shadcn UI components
5. Setup Supabase client

Show me the commands to run.
```

---

## 📚 REFERENCE LINKS

- **Riot API Docs:** https://developer.riotgames.com/apis
- **Gemini API Pricing:** https://ai.google.dev/pricing
- **Supabase Docs:** https://supabase.com/docs
- **Paddle Integration:** https://developer.paddle.com/
- **Shadcn UI:** https://ui.shadcn.com/
- **Electron Builder:** https://www.electron.build/

---

Cost Optimization Rules
Efficiency First: prioritize minimal file reads. Do not read the entire project unless explicitly asked.

Concise Thinking: Keep "thought" blocks brief. Focus on the direct solution rather than exploring multiple architectural alternatives.

Auto-Compact: Trigger conversation compaction as soon as context hits 50% to keep per-message costs low.

Batching: If fixing multiple errors, group them into a single file-write operation instead of multiple separate turns.

Always show somewhere that you are in reduced function mode if working on API key. 

---

**END OF CLAUDE.MD**

> This is a living document. Update as architecture evolves.
