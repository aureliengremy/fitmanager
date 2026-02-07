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
