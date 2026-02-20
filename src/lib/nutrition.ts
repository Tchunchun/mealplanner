// Pregnancy nutrition targets and utilities

export interface NutrientTarget {
  name: string;
  unit: string;
  dailyTarget: number;
  minTarget: number;
  maxTarget?: number;
  importance: 'critical' | 'important' | 'beneficial';
  description: string;
}

// Daily nutrient targets for pregnancy planning
export const PRENATAL_NUTRIENT_TARGETS: Record<string, NutrientTarget> = {
  folate: {
    name: 'Folate (Folic Acid)',
    unit: 'mcg',
    dailyTarget: 600,
    minTarget: 400,
    maxTarget: 1000,
    importance: 'critical',
    description: 'Prevents neural tube defects. Critical before and during early pregnancy.',
  },
  iron: {
    name: 'Iron',
    unit: 'mg',
    dailyTarget: 27,
    minTarget: 18,
    importance: 'critical',
    description: 'Supports increased blood volume and prevents anemia.',
  },
  calcium: {
    name: 'Calcium',
    unit: 'mg',
    dailyTarget: 1000,
    minTarget: 800,
    maxTarget: 2500,
    importance: 'critical',
    description: 'Essential for baby\'s bone and teeth development.',
  },
  vitaminD: {
    name: 'Vitamin D',
    unit: 'IU',
    dailyTarget: 600,
    minTarget: 400,
    maxTarget: 4000,
    importance: 'critical',
    description: 'Helps absorb calcium, supports immune system.',
  },
  omega3: {
    name: 'Omega-3 (DHA)',
    unit: 'mg',
    dailyTarget: 300,
    minTarget: 200,
    importance: 'critical',
    description: 'Essential for baby\'s brain and eye development.',
  },
  choline: {
    name: 'Choline',
    unit: 'mg',
    dailyTarget: 450,
    minTarget: 400,
    importance: 'important',
    description: 'Supports brain development and prevents neural tube defects.',
  },
  zinc: {
    name: 'Zinc',
    unit: 'mg',
    dailyTarget: 11,
    minTarget: 8,
    maxTarget: 40,
    importance: 'important',
    description: 'Supports fertility (both partners) and fetal development.',
  },
  vitaminB12: {
    name: 'Vitamin B12',
    unit: 'mcg',
    dailyTarget: 2.6,
    minTarget: 2.4,
    importance: 'important',
    description: 'Works with folate for DNA synthesis and nerve function.',
  },
  protein: {
    name: 'Protein',
    unit: 'g',
    dailyTarget: 71,
    minTarget: 60,
    importance: 'important',
    description: 'Building blocks for baby\'s growth.',
  },
  fiber: {
    name: 'Fiber',
    unit: 'g',
    dailyTarget: 28,
    minTarget: 25,
    importance: 'beneficial',
    description: 'Helps with digestion and prevents constipation.',
  },
};

// Nutrients to limit during pregnancy
export const NUTRIENTS_TO_LIMIT = {
  caffeine: {
    name: 'Caffeine',
    unit: 'mg',
    maxDaily: 200,
    warning: 'Limit caffeine to 200mg/day (about one 12oz coffee)',
  },
  mercury: {
    levels: ['none', 'low', 'moderate', 'high'] as const,
    warning: 'Avoid high-mercury fish. Limit moderate-mercury fish to 1 serving/week.',
  },
};

// Calculate percentage of daily target met
export function calculateNutrientPercentage(
  consumed: number,
  nutrient: string
): number {
  const target = PRENATAL_NUTRIENT_TARGETS[nutrient];
  if (!target) return 0;
  return Math.min(100, Math.round((consumed / target.dailyTarget) * 100));
}

// Get nutrient status color
export function getNutrientStatus(
  consumed: number,
  nutrient: string
): 'low' | 'good' | 'high' | 'unknown' {
  const target = PRENATAL_NUTRIENT_TARGETS[nutrient];
  if (!target) return 'unknown';

  const percentage = (consumed / target.dailyTarget) * 100;
  
  if (percentage < 50) return 'low';
  if (target.maxTarget && consumed > target.maxTarget) return 'high';
  return 'good';
}

// Calculate daily nutrition totals from meals
export interface DailyNutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  folate: number;
  iron: number;
  calcium: number;
  vitaminD: number;
  omega3: number;
  zinc: number;
  choline: number;
  vitaminB12: number;
  caffeine: number;
}

export function createEmptyNutrition(): DailyNutrition {
  return {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    folate: 0,
    iron: 0,
    calcium: 0,
    vitaminD: 0,
    omega3: 0,
    zinc: 0,
    choline: 0,
    vitaminB12: 0,
    caffeine: 0,
  };
}

export function addNutrition(
  total: DailyNutrition,
  meal: Partial<DailyNutrition>,
  servings: number = 1
): DailyNutrition {
  return {
    calories: total.calories + (meal.calories || 0) * servings,
    protein: total.protein + (meal.protein || 0) * servings,
    carbs: total.carbs + (meal.carbs || 0) * servings,
    fat: total.fat + (meal.fat || 0) * servings,
    fiber: total.fiber + (meal.fiber || 0) * servings,
    folate: total.folate + (meal.folate || 0) * servings,
    iron: total.iron + (meal.iron || 0) * servings,
    calcium: total.calcium + (meal.calcium || 0) * servings,
    vitaminD: total.vitaminD + (meal.vitaminD || 0) * servings,
    omega3: total.omega3 + (meal.omega3 || 0) * servings,
    zinc: total.zinc + (meal.zinc || 0) * servings,
    choline: total.choline + (meal.choline || 0) * servings,
    vitaminB12: total.vitaminB12 + (meal.vitaminB12 || 0) * servings,
    caffeine: total.caffeine + (meal.caffeine || 0) * servings,
  };
}
