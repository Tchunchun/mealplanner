'use client';

import { useState, useEffect } from 'react';

interface MealPlan {
  id: string;
  date: string;
  mealType: string;
  recipeId: string;
  recipe: {
    name: string;
    imageUrl: string | null;
    prepTime: number;
    cookTime: number;
    nutrition?: {
      calories: number;
      protein: number;
    };
  };
}

interface GeneratedMeal {
  name: string;
  description: string;
  mealType: string;
  prepTime: number;
  cookTime: number;
  nutrition: {
    calories: number;
    protein: number;
    folate: number;
    iron: number;
    calcium: number;
  };
  notes?: string;
}

interface GeneratedDay {
  date: string;
  dayName: string;
  meals: {
    breakfast: GeneratedMeal;
    lunch: GeneratedMeal;
    dinner: GeneratedMeal;
    snack?: GeneratedMeal;
  };
  dailyTotals: {
    calories: number;
    protein: number;
    folate: number;
    iron: number;
    calcium: number;
  };
}

interface GeneratedPlan {
  weekStart: string;
  days: GeneratedDay[];
  weeklyNotes: string[];
}

export default function MealPlansPage() {
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Generate plan modal state
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Simple user input
  const [userPreferences, setUserPreferences] = useState('');

  // Shopping list state
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [shoppingList, setShoppingList] = useState<{
    asianMarket: { name: string; quantity: string; category: string }[];
    costco: { name: string; quantity: string; category: string }[];
  } | null>(null);
  const [generatingShoppingList, setGeneratingShoppingList] = useState(false);

  useEffect(() => {
    loadMealPlans();
  }, []);

  const loadMealPlans = async () => {
    try {
      const response = await fetch('/api/meal-plans');
      const result = await response.json();
      // API returns { success: true, data: { weekDays: [...] } }
      // Extract meal items from weekDays structure
      if (result.success && result.data?.weekDays) {
        const items: MealPlan[] = [];
        for (const day of result.data.weekDays) {
          const dateStr = new Date(day.date).toISOString().split('T')[0];
          if (day.meals.breakfast) {
            items.push({ ...day.meals.breakfast, date: dateStr, mealType: 'breakfast' });
          }
          if (day.meals.lunch) {
            items.push({ ...day.meals.lunch, date: dateStr, mealType: 'lunch' });
          }
          if (day.meals.dinner) {
            items.push({ ...day.meals.dinner, date: dateStr, mealType: 'dinner' });
          }
          if (day.meals.snacks) {
            for (const snack of day.meals.snacks) {
              items.push({ ...snack, date: dateStr, mealType: 'snack' });
            }
          }
        }
        setMealPlans(items);
      } else {
        setMealPlans([]);
      }
    } catch (error) {
      console.error('Failed to load meal plans:', error);
      setMealPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    setGenerating(true);
    setGenerateError(null);
    setGeneratedPlan(null);

    try {
      const response = await fetch('/api/meal-plans/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPreferences: userPreferences.trim() || undefined,
          weekStart: selectedDate.toISOString(),
          saveToDatabase: false,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate meal plan');
      }

      setGeneratedPlan(data.plan);
    } catch (error) {
      console.error('Failed to generate meal plan:', error);
      setGenerateError(error instanceof Error ? error.message : 'Failed to generate meal plan');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateShoppingList = async () => {
    if (!generatedPlan) return;
    
    setGeneratingShoppingList(true);
    try {
      const response = await fetch('/api/shopping-lists/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mealPlan: generatedPlan,
          userPreferences: userPreferences.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate shopping list');
      }

      setShoppingList(data.shoppingList);
      setShowShoppingList(true);
    } catch (error) {
      console.error('Failed to generate shopping list:', error);
    } finally {
      setGeneratingShoppingList(false);
    }
  };

  const getDailyMeals = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return mealPlans.filter(mp => mp.date === dateString);
  };

  const dailyMeals = getDailyMeals(selectedDate);
  const dailyCalories = dailyMeals.reduce((sum, mp) => sum + (mp.recipe.nutrition?.calories || 0), 0);
  const dailyProtein = dailyMeals.reduce((sum, mp) => sum + (mp.recipe.nutrition?.protein || 0), 0);

  const getWeekDates = () => {
    const week = [];
    const today = new Date(selectedDate);
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      week.push(date);
    }
    return week;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Meal Plans</h1>
        <p className="text-gray-600 mt-1">
          Plan your weekly meals with healthy, balanced recipes
        </p>
      </div>

      {/* Daily Summary */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
            <p className="text-rose-100 mt-1">
              {dailyMeals.length} meals planned
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{Math.round(dailyCalories)}</div>
            <div className="text-rose-100">calories</div>
            <div className="mt-2 text-sm">{Math.round(dailyProtein)}g protein</div>
          </div>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() - 7);
              setSelectedDate(newDate);
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h3 className="text-lg font-semibold">
            Week of {getWeekDates()[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </h3>
          <button
            onClick={() => {
              const newDate = new Date(selectedDate);
              newDate.setDate(newDate.getDate() + 7);
              setSelectedDate(newDate);
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Week Grid */}
        <div className="grid grid-cols-7 gap-2">
          {getWeekDates().map((date) => {
            const isSelected = date.toDateString() === selectedDate.toDateString();
            const meals = getDailyMeals(date);
            return (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={`p-3 rounded-lg text-center transition-colors ${
                  isSelected
                    ? 'bg-rose-600 text-white'
                    : meals.length > 0
                    ? 'bg-rose-50 hover:bg-rose-100'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="text-xs font-medium">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-lg font-bold mt-1">
                  {date.getDate()}
                </div>
                {meals.length > 0 && (
                  <div className={`text-xs mt-1 ${isSelected ? 'text-rose-100' : 'text-rose-600'}`}>
                    {meals.length} meals
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Meal Calendar */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading meal plans...</p>
          </div>
        ) : (
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Meals for {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            {dailyMeals.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No meals planned for this day.</p>
                <p className="text-sm mt-2">Click "Generate Plan" to create an AI-powered meal plan!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
                  const meal = dailyMeals.find(m => m.mealType === mealType);
                  if (!meal) return null;
                  return (
                    <div key={mealType} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl">
                        {mealType === 'breakfast' ? '🍳' : mealType === 'lunch' ? '🥗' : mealType === 'dinner' ? '🍽️' : '🍎'}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs uppercase text-gray-500 font-medium">{mealType}</div>
                        <div className="font-semibold">{meal.recipe?.name || 'Meal'}</div>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <div>{meal.recipe?.nutrition?.calories || 0} cal</div>
                        <div>{meal.recipe?.nutrition?.protein || 0}g protein</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow text-left">
          <div className="text-rose-600 mb-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h3 className="font-semibold">Add Meal</h3>
          <p className="text-sm text-gray-600 mt-1">Plan a new meal for this week</p>
        </button>

        <button 
          onClick={() => setShowGenerateModal(true)}
          className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow text-left"
        >
          <div className="text-rose-600 mb-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="font-semibold">Generate Plan</h3>
          <p className="text-sm text-gray-600 mt-1">AI-powered personalized meal plan</p>
        </button>

        <button className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow text-left">
          <div className="text-rose-600 mb-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="font-semibold">Create Shopping List</h3>
          <p className="text-sm text-gray-600 mt-1">Generate list from this week's meals</p>
        </button>
      </div>

      {/* Generate Plan Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b px-6 py-4 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Generate Meal Plan</h2>
                  <p className="text-sm text-gray-600 mt-1">AI will create a personalized weekly menu</p>
                </div>
                <button
                  onClick={() => {
                    setShowGenerateModal(false);
                    setGeneratedPlan(null);
                    setGenerateError(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Show generated plan or form */}
              {generatedPlan ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="font-semibold">Meal Plan Generated!</span>
                    </div>
                    <p className="text-sm text-green-600">Your 7-day personalized meal plan has been created and saved.</p>
                  </div>

                  {/* Weekly Notes */}
                  {generatedPlan.weeklyNotes && generatedPlan.weeklyNotes.length > 0 && (
                    <div className="bg-rose-50 rounded-lg p-4">
                      <h4 className="font-semibold text-rose-900 mb-2">Weekly Tips</h4>
                      <ul className="text-sm text-rose-700 space-y-1">
                        {generatedPlan.weeklyNotes.map((note, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span>•</span>
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Generated Days Preview */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Your Menu</h4>
                    {generatedPlan.days.map((day) => (
                      <details key={day.date} className="bg-gray-50 rounded-lg overflow-hidden">
                        <summary className="px-4 py-3 cursor-pointer hover:bg-gray-100 flex items-center justify-between">
                          <span className="font-medium">{day.dayName}</span>
                          <span className="text-sm text-gray-600">{day.dailyTotals.calories} cal</span>
                        </summary>
                        <div className="px-4 py-3 border-t bg-white space-y-2">
                          {Object.entries(day.meals).map(([type, meal]) => meal && (
                            <div key={type} className="flex items-start gap-3">
                              <span className="text-xs font-medium uppercase text-gray-400 w-16">{type}</span>
                              <div>
                                <p className="font-medium text-sm">{meal.name}</p>
                                <p className="text-xs text-gray-500">{meal.nutrition.calories} cal • {meal.nutrition.protein}g protein</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>

                  {/* Shopping List Section */}
                  {!showShoppingList ? (
                    <button
                      onClick={handleGenerateShoppingList}
                      disabled={generatingShoppingList}
                      className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {generatingShoppingList ? (
                        <>
                          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Creating shopping list...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                          </svg>
                          <span>Generate Shopping List</span>
                        </>
                      )}
                    </button>
                  ) : shoppingList && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Shopping List
                      </h4>

                      {/* Asian Market */}
                      <div className="bg-amber-50 rounded-lg p-4">
                        <h5 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
                          <span>🏪</span> Asian Market
                        </h5>
                        {shoppingList.asianMarket.length > 0 ? (
                          <ul className="space-y-2">
                            {shoppingList.asianMarket.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <span className="text-amber-600 mt-0.5">•</span>
                                <span className="text-gray-700">
                                  <span className="font-medium">{item.name}</span>
                                  {item.quantity && <span className="text-gray-500"> – {item.quantity}</span>}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-amber-700">No items needed from Asian market</p>
                        )}
                      </div>

                      {/* Costco */}
                      <div className="bg-blue-50 rounded-lg p-4">
                        <h5 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                          <span>🛒</span> Costco
                        </h5>
                        {shoppingList.costco.length > 0 ? (
                          <ul className="space-y-2">
                            {shoppingList.costco.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <span className="text-blue-600 mt-0.5">•</span>
                                <span className="text-gray-700">
                                  <span className="font-medium">{item.name}</span>
                                  {item.quantity && <span className="text-gray-500"> – {item.quantity}</span>}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-blue-700">No items needed from Costco</p>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setShowGenerateModal(false);
                      setGeneratedPlan(null);
                    }}
                    className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold hover:bg-rose-700 transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  {/* Error Message */}
                  {generateError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-red-700">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-semibold">Error</span>
                      </div>
                      <p className="text-sm text-red-600 mt-1">{generateError}</p>
                    </div>
                  )}

                  {/* Simple Preferences Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tell us about your preferences
                    </label>
                    <textarea
                      value={userPreferences}
                      onChange={(e) => setUserPreferences(e.target.value)}
                      placeholder="Examples:
• I want healthy Asian meals, around 2000 calories/day
• Vegetarian, no nuts, love Mediterranean food
• I have chicken, eggs, and spinach in my fridge
• Low carb meals, meal prep friendly"
                      className="w-full px-3 py-3 border rounded-lg text-sm focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none"
                      rows={5}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Include dietary restrictions, allergies, calorie goals, cuisine preferences, or ingredients you want to use.
                    </p>
                  </div>

                  {/* Generate Button */}
                  <button
                    onClick={handleGeneratePlan}
                    disabled={generating}
                    className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {generating ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Generating menu...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span>Generate Weekly Menu</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
