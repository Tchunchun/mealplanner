# Pregnancy Meal Planner

A Next.js application for pregnancy meal planning with recipe management, weekly meal scheduling, shopping lists, nutrition tracking, and AI-powered meal plan generation.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: SQLite via Prisma 7 + libSQL
- **AI**: OpenAI GPT-4o-mini for meal plan generation
- **State**: Zustand
- **Icons**: Lucide React

## Prerequisites

- **Node.js** >= 20 (tested with v22.20)
- **npm** (comes with Node.js)
- An **OpenAI API key** (optional — only needed for AI meal plan generation)

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd mealplanner
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` and set your OpenAI API key (optional, for AI features):

```
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="sk-your-openai-api-key-here"
```

> The app works without an OpenAI key — AI meal plan generation will be unavailable, but all other features (recipes, manual meal plans, shopping lists, nutrition tracking) work fine.

### 4. Generate Prisma client & create the database

```bash
npx prisma generate
npx prisma migrate deploy
```

### 5. Seed the database (optional)

Populates the database with sample recipes, a demo user, and example data:

```bash
npm run prisma:seed
```

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                  # Next.js App Router pages & API routes
│   ├── api/              # REST API endpoints
│   │   ├── meal-plans/   # Meal plan CRUD + AI generation
│   │   ├── nutrition/    # Nutrition summary
│   │   ├── recipes/      # Recipe CRUD
│   │   └── shopping-lists/ # Shopping list CRUD + AI generation
│   ├── meal-plans/       # Meal plans page
│   ├── nutrition/        # Nutrition dashboard page
│   ├── recipes/          # Recipes browser page
│   └── shopping-list/    # Shopping list page
├── components/           # React components
├── lib/                  # Utilities (db, openai, nutrition, safety, store)
└── types/                # TypeScript type definitions
prisma/
├── schema.prisma         # Database schema
├── seed.ts               # Seed script
└── migrations/           # Migration files
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run prisma:seed` | Seed database with sample data |
| `npx prisma studio` | Open Prisma database GUI |
| `npx prisma migrate dev` | Create & apply new migrations |

## Features

- **Recipe Browser** — Search, filter, and view recipes with pregnancy safety badges
- **Weekly Meal Plans** — Calendar view with daily nutrition summaries
- **AI Meal Generation** — Generate weekly meal plans via OpenAI
- **Shopping Lists** — Auto-generate from meal plans, track progress by category
- **Nutrition Dashboard** — Track macros and pregnancy-specific nutrients by trimester
- **Food Safety Checker** — Check ingredient safety for pregnancy (avoid/caution/safe)
