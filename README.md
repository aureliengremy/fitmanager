# FitManager v2

A fitness coaching platform - affordable Everfit alternative with bodyweight-first approach.

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite 7
- **Styling:** Tailwind CSS 4 + shadcn/ui (Story 0.2)
- **Backend:** Supabase (Auth, PostgreSQL, Storage)
- **State:** TanStack Query v5 + React Context
- **PWA:** vite-plugin-pwa + Workbox
- **i18n:** react-i18next (FR/EN)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Get your credentials from:
1. Go to https://supabase.com/dashboard
2. Select your project (or create one)
3. Navigate to Settings > API
4. Copy the Project URL and anon/public key

## Database Setup

Run the database migrations in order:

```bash
# Option 1: Supabase Dashboard
# Go to SQL Editor and run each file in supabase/migrations/

# Option 2: Supabase CLI
supabase db push

# Option 3: Direct psql
psql -h your-db-host -U postgres -d postgres -f supabase/migrations/00001_initial_schema.sql
psql -h your-db-host -U postgres -d postgres -f supabase/migrations/00002_programs_sessions.sql
psql -h your-db-host -U postgres -d postgres -f supabase/migrations/00003_clients_performance.sql
psql -h your-db-host -U postgres -d postgres -f supabase/migrations/00004_rls_policies.sql
```

### Row Level Security (RLS)

RLS policies enforce data isolation:
- **Coaches** can only access their own data
- **Clients** can only view their own performance data
- Access to sessions/exercises cascades from program ownership

Migration `00004_rls_policies.sql` must be run after schema migrations.

### Database Schema

The database includes these tables:
- `coaches` - Fitness coaches with preferences
- `exercises` - Exercise library (multilingual)
- `clients` - Clients managed by coaches
- `programs` - Workout programs
- `workout_sessions` - Sessions within programs
- `session_exercises` - Exercises with configuration
- `performance_logs` - Client workout performance

## Project Structure

```
src/
├── components/     # UI components
│   ├── ui/         # shadcn/ui components
│   ├── shared/     # Reusable custom components
│   └── features/   # Domain-specific components
├── pages/          # Route pages
├── hooks/          # Custom React hooks
├── lib/            # Utilities (supabase, validators)
├── contexts/       # React contexts (auth, theme)
├── locales/        # i18n translations (fr, en)
└── types/          # TypeScript types
```

## Development

This project follows the BMAD methodology. See `_bmad-output/` for planning artifacts.

## License

Private - All rights reserved.
