import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  UserProfile, 
  MealPlanData, 
  ShoppingListData,
  RecipeData,
  DailyNutritionSummary 
} from '@/types';

interface AppState {
  // User
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;

  // Meal Plan
  currentMealPlan: MealPlanData | null;
  setCurrentMealPlan: (plan: MealPlanData | null) => void;

  // Shopping List
  currentShoppingList: ShoppingListData | null;
  setCurrentShoppingList: (list: ShoppingListData | null) => void;

  // Selected date for meal planning
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;

  // Recipe being viewed/edited
  selectedRecipe: RecipeData | null;
  setSelectedRecipe: (recipe: RecipeData | null) => void;

  // Daily nutrition for selected date
  dailyNutrition: DailyNutritionSummary | null;
  setDailyNutrition: (nutrition: DailyNutritionSummary | null) => void;

  // UI state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // User
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),

      // Meal Plan
      currentMealPlan: null,
      setCurrentMealPlan: (plan) => set({ currentMealPlan: plan }),

      // Shopping List
      currentShoppingList: null,
      setCurrentShoppingList: (list) => set({ currentShoppingList: list }),

      // Selected date
      selectedDate: new Date(),
      setSelectedDate: (date) => set({ selectedDate: date }),

      // Recipe
      selectedRecipe: null,
      setSelectedRecipe: (recipe) => set({ selectedRecipe: recipe }),

      // Nutrition
      dailyNutrition: null,
      setDailyNutrition: (nutrition) => set({ dailyNutrition: nutrition }),

      // UI
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'meal-planner-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
