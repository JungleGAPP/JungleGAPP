# GAPP Analysis - League of Legends Desktop Analytics

Professional League of Legends desktop analytics application built with Electron, React, TypeScript, and Supabase.

## Project Structure

```
gapp-analysis/
├── src/
│   ├── main/                    # Electron main process
│   │   ├── index.ts            # Entry point
│   │   └── preload.ts          # Preload script
│   ├── renderer/               # React app
│   │   ├── components/
│   │   │   └── ui/            # Shadcn components
│   │   ├── pages/
│   │   ├── lib/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── shared/                 # Shared between main/renderer
├── supabase/
│   ├── functions/             # Edge functions
│   └── migrations/            # SQL migrations
└── build/                     # Build assets
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Shadcn UI Components

```bash
npx shadcn-ui@latest init
```

When prompted, accept the default configuration (it will use the existing components.json).

Then install the core components:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add table
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add input
npx shadcn-ui@latest add label
```

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your API keys:
- Supabase URL and keys
- Riot Games API key
- Google Gemini API key
- Paddle credentials

### 4. Run Development Server

```bash
npm run dev
```

This will start both the Vite dev server and Electron.

## Available Scripts

- `npm run dev` - Start development server with Electron
- `npm run dev:web` - Start React dev server only (browser)
- `npm run build` - Build for production
- `npm run type-check` - Run TypeScript type checking
- `npm run lint` - Run ESLint
- `npm run package:win` - Package for Windows
- `npm run package:mac` - Package for macOS
- `npm run package:linux` - Package for Linux

## Technology Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Shadcn UI
- **Desktop**: Electron
- **Database**: Supabase (PostgreSQL) + better-sqlite3 (local cache)
- **APIs**: Riot Games API, Google Gemini AI API
- **Payments**: Paddle

## Architecture

See `CLAUDE.md` for complete architectural documentation, including:
- Database schemas
- GAPP Score algorithm
- AI integration details
- Security best practices
- Development phases

## License

MIT
