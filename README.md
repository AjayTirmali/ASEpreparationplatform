# ASE Prep — Accenture ASE + Advanced ASE Preparation Platform

An intensive, examination-oriented preparation platform covering Python/DSA, SQL, CS fundamentals, pseudocode, communication, mocks, and interview prep.

## Architecture
- **Frontend:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4, dark-first design
- **Database:** PostgreSQL via Drizzle ORM (`src/db/schema.ts`)
- **DSA engine:** Python 3 sandboxed subprocess (`/api/dsa/run`) — isolated temp dir, 4s timeout, stdin/stdout, hidden tests
- **SQL engine:** Live PostgreSQL practice DBs (`/api/sql/run`) — read-only transactions, 5s statement timeout, cell-by-cell result comparison
- **Speech:** Browser Web Speech API (recognition + synthesis), evaluated locally; no audio uploaded
- **Analytics:** Computed from real attempts (`/api/analytics`)

## Setup
```bash
npm install
npx drizzle-kit push
npm run build
npm run start
# Seed practice databases:
curl -X POST http://localhost:3000/api/seed
```

## Modules
Dashboard (diagnostic + baseline) · Roadmap · DSA (40 problems, 9 levels) · SQL Lab (4 DBs, 16 exercises) · MCQs (60) · Pseudocode (20 with traces) · Communication Lab (7 components) · Mocks (ASE / Advanced / Full) · Interview · Analytics · Settings · Admin

## Content integrity
All questions are original Accenture-pattern practice unless explicitly labelled candidate-reported with source type and verification status. No question is claimed to be an official Accenture exam question.
