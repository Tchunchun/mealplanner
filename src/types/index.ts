// Type definitions for the meal planner

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type RecipeCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert';

export type StoreSection = 
  | 'produce'
  | 'dairy'
  | 'protein'
  | 'pantry'
  | 'frozen'
  | 'bakery'
  | 'beverages'
  | 'other';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'primary' | 'partner';
  dietaryProfile?: DietaryProfileData;
}

export interface DietaryProfileData {
  isPregnancyPlanning: boolean;
  trimester: number | null;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isDairyFree: boolean;
  allergies: string[];
  cuisinePreferences: string[];
  dislikedIngredients: string[];
  dailyCalorieTarget: number;
}

export interface RecipeData {
  id: string;
  name: string;
  description: string | null;
  instructions: string[];
  prepTime: number;
  cookTime: number;
  servings: number;
  imageUrl: string | null;
  sourceUrl: string | null;
  category: RecipeCategory;
  cuisine: string | null;
  tags: string[];
  pregnancySafe: boolean;
  safetyNotes: string | null;
  nutrition: NutritionData | null;
  ingredients: RecipeIngredientData[];
}

export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  folate: number;
  iron: number;
  calcium: number;
  vitaminD: number;
  omega3: number;
  zinc: number;
  choline: number;
  vitaminB12: number;
  caffeine: number;
  mercury: 'none' | 'low' | 'moderate' | 'high';
}

export interface RecipeIngredientData {
  id: string;
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  notes: string | null;
  category: StoreSection;
}

export interface MealPlanData {
  id: string;
  weekStart: Date;
  items: MealPlanItemData[];
}

export interface MealPlanItemData {
  id: string;
  recipeId: string;
  recipe: RecipeData;
  date: Date;
  mealType: MealType;
  servings: number;
  notes: string | null;
  completed: boolean;
}

export interface ShoppingListData {
  id: string;
  name: string;
  weekStart: Date | null;
  items: ShoppingItemData[];
}

export interface ShoppingItemData {
  id: string;
  ingredientId: string | null;
  name: string;
  quantity: number;
  unit: string;
  category: StoreSection;
  checked: boolean;
  notes: string | null;
}

export interface ReminderData {
  id: string;
  type: 'meal' | 'shopping' | 'supplement' | 'prep';
  title: string;
  message: string | null;
  scheduledFor: Date;
  recurring: boolean;
  frequency: string | null;
  completed: boolean;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Nutrition tracking
export interface DailyNutritionSummary {
  date: Date;
  meals: {
    mealType: MealType;
    recipeName: string;
    nutrition: NutritionData;
  }[];
  totals: NutritionData;
  targets: {
    [key: string]: {
      consumed: number;
      target: number;
      percentage: number;
      status: 'low' | 'good' | 'high';
    };
  };
}

// Week view for meal planning
export interface WeekDay {
  date: Date;
  dayName: string;
  meals: {
    breakfast: MealPlanItemData | null;
    lunch: MealPlanItemData | null;
    dinner: MealPlanItemData | null;
    snacks: MealPlanItemData[];
  };
}
