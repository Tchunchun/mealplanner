# Pregnancy Meal Planner - Development Progress

## Project Overview

A Next.js application designed for pregnancy meal planning with features for recipe management, meal scheduling, shopping lists, and nutrition tracking with pregnancy-specific safety and nutrient information.

## Tech Stack

- **Framework**: Next.js 16.1.2 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: SQLite with Prisma 7.2.0
- **State Management**: Zustand 5.0.10
- **Icons**: Lucide React

---

## ✅ Completed Features

### 1. Database Schema (`prisma/schema.prisma`)

Complete database schema with the following models:

| Model | Description |
|-------|-------------|
| `User` | User profiles with support for couples planning |
| `Household` | Links couples together for shared meal planning |
| `DietaryProfile` | Dietary preferences, restrictions, allergies, trimester tracking |
| `Recipe` | Recipe database with pregnancy safety flags |
| `RecipeNutrition` | Detailed nutrition info per recipe (30+ nutrients) |
| `RecipeIngredient` | Recipe ingredients with quantities |
| `Ingredient` | Master ingredient list with categories |
| `MealPlan` | Weekly meal planning entries |
| `ShoppingList` | Shopping list management |
| `ShoppingListItem` | Individual shopping items |
| `Nutrient` | Reference data for pregnancy-important nutrients |
| `Reminder` | User reminders for meals, vitamins, appointments |

### 2. API Routes (`src/app/api/`)

| Route | Methods | Description |
|-------|---------|-------------|
| `/api/recipes` | GET, POST | List and create recipes |
| `/api/meal-plans` | GET, POST | Manage meal plans |
| `/api/shopping-lists` | GET, POST | Manage shopping lists |
| `/api/nutrition` | GET | Get daily nutrition summary |

### 3. React Components (`src/components/`)

| Component | Description |
|-----------|-------------|
| `Sidebar.tsx` | Navigation sidebar with links and quick stats |
| `NutritionDashboard.tsx` | Daily nutrient targets with progress bars |
| `RecipeCard.tsx` | Recipe display with nutrition preview and safety badge |
| `MealCalendar.tsx` | Weekly meal calendar with drag-drop ready structure |
| `ShoppingList.tsx` | Interactive shopping list with categories |
| `SafetyChecker.tsx` | Ingredient safety checker for pregnancy |

### 4. Utility Libraries (`src/lib/`)

| File | Description |
|------|-------------|
| `db.ts` | Prisma client initialization with libSQL adapter |
| `nutrition.ts` | Pregnancy nutrition targets by trimester, nutrient data |
| `safety.ts` | Food safety database for pregnancy (safe/avoid/caution foods) |
| `store.ts` | Zustand store for global state management |

### 5. Pages (`src/app/`)

| Page | Route | Features |
|------|-------|----------|
| Home | `/` | Hero section, features grid, pregnancy safety tips |
| Recipes | `/recipes` | Recipe browser, search, filters, safety checker |
| Meal Plans | `/meal-plans` | Weekly calendar, daily nutrition summary, quick actions |
| Shopping List | `/shopping-list` | Add items, progress tracking, category organization |
| Nutrition | `/nutrition` | Trimester selector, macro tracking, pregnancy nutrients |

### 6. Layout & Styling

- Responsive sidebar layout with main content area
- Rose/pink color theme suitable for pregnancy app
- Tailwind CSS for all styling
- Mobile-friendly design structure

---

## ⚠️ Known Issues

### Prisma 7 + libSQL Adapter Compatibility

**Issue**: Database seeding fails with error:
```
URL_INVALID: The URL 'undefined' is not in a valid format
```

**Cause**: Prisma 7.2.0 has a known compatibility issue with the libSQL adapter for SQLite local files.

**Impact**: Cannot automatically seed database with sample data.

**Workarounds**:
1. Downgrade to Prisma 5.x for stable SQLite support
2. Use Prisma Studio to manually add data
3. Use the app without seed data (data created as you use the app)

---

## 📁 Project Structure

```
mealplanner/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── migrations/            # Database migrations
│   └── seed.ts                # Seed script (blocked by Prisma issue)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── recipes/       # Recipe API
│   │   │   ├── meal-plans/    # Meal plans API
│   │   │   ├── shopping-lists/# Shopping lists API
│   │   │   └── nutrition/     # Nutrition API
│   │   ├── recipes/           # Recipes page
│   │   ├── meal-plans/        # Meal plans page
│   │   ├── shopping-list/     # Shopping list page
│   │   ├── nutrition/         # Nutrition tracker page
│   │   ├── layout.tsx         # Root layout with sidebar
│   │   └── page.tsx           # Home page
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── NutritionDashboard.tsx
│   │   ├── RecipeCard.tsx
│   │   ├── MealCalendar.tsx
│   │   ├── ShoppingList.tsx
│   │   └── SafetyChecker.tsx
│   ├── lib/
│   │   ├── db.ts              # Database connection
│   │   ├── nutrition.ts       # Nutrition utilities
│   │   ├── safety.ts          # Food safety data
│   │   └── store.ts           # Zustand store
│   └── generated/
│       └── prisma/            # Generated Prisma client
├── .env                       # Environment variables
├── prisma.config.ts           # Prisma 7 configuration
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations (database already created)
npx prisma migrate dev

# Start development server
npm run dev
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run prisma:seed` | Seed database (currently blocked) |

---

## 🔜 Next Steps

### High Priority
1. **Fix Prisma adapter issue** - Either downgrade Prisma or find alternative seeding method
2. **Add seed data** - Sample recipes, nutrients, and user data
3. **Test all pages** - Verify functionality with database integration

### Medium Priority
4. **Add authentication** - User login/signup with NextAuth.js
5. **Implement recipe CRUD** - Full create/read/update/delete for recipes
6. **Add meal plan drag-drop** - Drag recipes onto calendar
7. **Generate shopping lists from meal plans** - Auto-create lists

### Future Enhancements
8. **Recipe import** - Import from URLs or photos
9. **Meal suggestions** - AI-powered meal recommendations
10. **Partner sharing** - Share meal plans with partner
11. **Vitamin reminders** - Push notifications for prenatal vitamins
12. **Export/print** - Shopping lists and meal plans
13. **Mobile app** - React Native companion app

---

## 📊 Pregnancy-Specific Features

### Nutrition Tracking
- Trimester-specific calorie targets (1st: 1800, 2nd: 2200, 3rd: 2400)
- Key nutrients monitored:
  - Folate (600mcg daily)
  - Iron (27mg daily)
  - Calcium (1000mg daily)
  - Vitamin D (600 IU daily)
  - DHA/Omega-3 (200mg daily)
  - Protein (71g daily in 2nd/3rd trimester)

### Food Safety
- **Safe foods**: Well-cooked meats, pasteurized dairy, washed produce
- **Avoid**: Raw fish, unpasteurized cheese, high-mercury fish, raw eggs
- **Caution**: Caffeine (limit 200mg), deli meats (heat before eating)

---

## 📅 Development Timeline

| Date | Milestone |
|------|-----------|
| Jan 14, 2026 | Project initialized with Next.js 16 |
| Jan 14, 2026 | Database schema designed and migrated |
| Jan 14, 2026 | Core components created |
| Jan 14, 2026 | All main pages implemented |
| Jan 14, 2026 | API routes created |
| Jan 14, 2026 | Prisma 7 adapter issue identified |

---

## 🔧 Configuration Files

### Environment Variables (`.env`)
```env
DATABASE_URL="file:./dev.db"
```

### Prisma Config (`prisma.config.ts`)
```typescript
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env["DATABASE_URL"] }
});
```

---

*Last Updated: January 14, 2026*
