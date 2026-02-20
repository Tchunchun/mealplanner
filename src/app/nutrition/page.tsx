'use client';

import { useState, useEffect } from 'react';
import NutritionDashboard from '@/components/NutritionDashboard';

interface DailyLog {
  date: string;
  meals: Array<{
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    iron: number;
    calcium: number;
    folate: number;
    vitaminD: number;
    omega3: number;
  }>;
}

// Calorie goal options
const CALORIE_GOALS = {
  1800: { label: '1800 cal', description: 'Weight loss' },
  2000: { label: '2000 cal', description: 'Maintenance' },
  2200: { label: '2200 cal', description: 'Active lifestyle' },
  2500: { label: '2500 cal', description: 'Muscle building' },
};

export default function NutritionPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [calorieGoal, setCalorieGoal] = useState<1800 | 2000 | 2200 | 2500>(2000);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDailyNutrition();
  }, [selectedDate]);

  const loadDailyNutrition = async () => {
    setLoading(true);
    try {
      const dateString = selectedDate.toISOString().split('T')[0];
      const response = await fetch(`/api/nutrition?date=${dateString}`);
      const data = await response.json();
      setDailyLog(data);
    } catch (error) {
      console.error('Failed to load nutrition data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totals = dailyLog?.meals.reduce((acc, meal) => ({
    calories: acc.calories + meal.calories,
    protein: acc.protein + meal.protein,
    carbs: acc.carbs + meal.carbs,
    fat: acc.fat + meal.fat,
    fiber: acc.fiber + meal.fiber,
    iron: acc.iron + meal.iron,
    calcium: acc.calcium + meal.calcium,
    folate: acc.folate + meal.folate,
    vitaminD: acc.vitaminD + meal.vitaminD,
    omega3: acc.omega3 + meal.omega3,
  }), {
    calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0,
    iron: 0, calcium: 0, folate: 0, vitaminD: 0, omega3: 0,
  }) || {
    calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0,
    iron: 0, calcium: 0, folate: 0, vitaminD: 0, omega3: 0,
  };

  const targets = {
    calories: calorieGoal,
    protein: Math.round(calorieGoal * 0.25 / 4), // 25% of calories from protein
    carbs: Math.round(calorieGoal * 0.45 / 4), // 45% from carbs
    fat: Math.round(calorieGoal * 0.30 / 9), // 30% from fat
    fiber: 28,
    iron: 18,
    calcium: 1000,
    folate: 400,
    vitaminD: 600,
    omega3: 250,
  };

  const getProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getProgressColor = (current: number, target: number) => {
    const percentage = (current / target) * 100;
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nutrition Tracker</h1>
          <p className="text-gray-600 mt-1">
            Monitor your daily nutrient intake
          </p>
        </div>
        <select
          value={calorieGoal}
          onChange={(e) => setCalorieGoal(parseInt(e.target.value) as 1800 | 2000 | 2200 | 2500)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
        >
          {Object.entries(CALORIE_GOALS).map(([cal, info]) => (
            <option key={cal} value={cal}>{info.label} - {info.description}</option>
          ))}
        </select>
      </div>

      {/* Date Selector */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() - 1);
              setSelectedDate(newDate);
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-xl font-semibold">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </h2>
          <button
            onClick={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() + 1);
              setSelectedDate(newDate);
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Nutrition Dashboard */}
      <NutritionDashboard targets={{}} />

      {/* Macronutrients Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-sm text-gray-600 mb-1">Calories</div>
          <div className="text-3xl font-bold text-gray-900">{Math.round(totals.calories)}</div>
          <div className="text-sm text-gray-500">of {targets.calories} kcal</div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(totals.calories, targets.calories)}`}
              style={{ width: `${getProgress(totals.calories, targets.calories)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-sm text-gray-600 mb-1">Protein</div>
          <div className="text-3xl font-bold text-gray-900">{Math.round(totals.protein)}g</div>
          <div className="text-sm text-gray-500">of {targets.protein}g</div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(totals.protein, targets.protein)}`}
              style={{ width: `${getProgress(totals.protein, targets.protein)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-sm text-gray-600 mb-1">Carbs</div>
          <div className="text-3xl font-bold text-gray-900">{Math.round(totals.carbs)}g</div>
          <div className="text-sm text-gray-500">of {targets.carbs}g</div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(totals.carbs, targets.carbs)}`}
              style={{ width: `${getProgress(totals.carbs, targets.carbs)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-sm text-gray-600 mb-1">Fat</div>
          <div className="text-3xl font-bold text-gray-900">{Math.round(totals.fat)}g</div>
          <div className="text-sm text-gray-500">of {targets.fat}g</div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(totals.fat, targets.fat)}`}
              style={{ width: `${getProgress(totals.fat, targets.fat)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Key Nutrients */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-semibold mb-6">Key Nutrients</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { key: 'iron', name: 'Iron', unit: 'mg', target: targets.iron, icon: '🥩', sources: 'Red meat, spinach, lentils' },
            { key: 'calcium', name: 'Calcium', unit: 'mg', target: targets.calcium, icon: '🥛', sources: 'Dairy, leafy greens, fortified foods' },
            { key: 'fiber', name: 'Fiber', unit: 'g', target: targets.fiber, icon: '🌾', sources: 'Whole grains, vegetables, fruits' },
            { key: 'vitaminD', name: 'Vitamin D', unit: 'IU', target: targets.vitaminD, icon: '☀️', sources: 'Sunlight, fatty fish, fortified foods' },
            { key: 'omega3', name: 'Omega-3', unit: 'mg', target: targets.omega3, icon: '🐟', sources: 'Salmon, walnuts, flaxseed' },
            { key: 'folate', name: 'Folate', unit: 'mcg', target: targets.folate, icon: '🥬', sources: 'Leafy greens, beans, fortified cereals' },
          ].map(nutrient => {
            const current = totals[nutrient.key as keyof typeof totals] as number || 0;
            const progress = getProgress(current, nutrient.target);

            return (
              <div key={nutrient.key} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{nutrient.icon}</span>
                  <div>
                    <div className="font-semibold">{nutrient.name}</div>
                    <div className="text-sm text-gray-600">
                      {Math.round(current)} / {nutrient.target}{nutrient.unit}
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className={`h-2 rounded-full transition-all ${getProgressColor(current, nutrient.target)}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500">{nutrient.sources}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Meal Log */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-semibold mb-4">Today's Meals</h3>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
          </div>
        ) : dailyLog?.meals.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No meals logged for this day yet.</p>
        ) : (
          <div className="space-y-4">
            {dailyLog?.meals.map((meal, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold mb-2">{meal.name}</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">{Math.round(meal.calories)}</span> kcal
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(meal.protein)}g</span> protein
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(meal.carbs)}g</span> carbs
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(meal.fat)}g</span> fat
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(meal.fiber)}g</span> fiber
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-6">
        <h3 className="font-semibold text-lg mb-3">💡 Nutrition Tips</h3>
        <ul className="space-y-2 text-gray-700">
          <li>• Aim for balanced meals with protein, healthy fats, and complex carbs</li>
          <li>• Stay hydrated - drink at least 8 glasses of water daily</li>
          <li>• Include colorful vegetables for vitamins and antioxidants</li>
          <li>• Choose whole grains over refined carbohydrates</li>
          <li>• Plan meals ahead to maintain consistent nutrition</li>
        </ul>
      </div>
    </div>
  );
}
