'use client';

import { useState } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { MealPlanItemData, MealType } from '@/types';

interface WeekDay {
  date: Date;
  dayName: string;
  meals: {
    breakfast: MealPlanItemData | null;
    lunch: MealPlanItemData | null;
    dinner: MealPlanItemData | null;
    snacks: MealPlanItemData[];
  };
}

interface MealCalendarProps {
  weekDays: WeekDay[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onAddMeal: (date: Date, mealType: MealType) => void;
  onMealClick?: (item: MealPlanItemData) => void;
  onWeekChange: (weekStart: Date) => void;
}

const mealTypeConfig: Record<MealType, { label: string; emoji: string; time: string }> = {
  breakfast: { label: 'Breakfast', emoji: '🍳', time: '7:00 AM' },
  lunch: { label: 'Lunch', emoji: '🥗', time: '12:00 PM' },
  dinner: { label: 'Dinner', emoji: '🍽️', time: '6:00 PM' },
  snack: { label: 'Snacks', emoji: '🍎', time: 'Anytime' },
};

export default function MealCalendar({
  weekDays,
  selectedDate,
  onDateSelect,
  onAddMeal,
  onMealClick,
  onWeekChange,
}: MealCalendarProps) {
  const currentWeekStart = weekDays[0]?.date || startOfWeek(new Date(), { weekStartsOn: 1 });

  const goToPreviousWeek = () => {
    onWeekChange(addDays(currentWeekStart, -7));
  };

  const goToNextWeek = () => {
    onWeekChange(addDays(currentWeekStart, 7));
  };

  const renderMealSlot = (day: WeekDay, mealType: MealType) => {
    const config = mealTypeConfig[mealType];
    const meal = mealType === 'snack' ? day.meals.snacks[0] : day.meals[mealType];

    return (
      <div key={mealType} className="mb-2">
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
          <span>{config.emoji}</span>
          <span>{config.label}</span>
        </div>
        {meal ? (
          <button
            onClick={() => onMealClick?.(meal)}
            className="w-full text-left p-2 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
          >
            <p className="text-sm font-medium text-emerald-900 truncate">
              {meal.recipe.name}
            </p>
            {meal.recipe.nutrition && (
              <p className="text-xs text-emerald-600">
                {meal.recipe.nutrition.calories} cal
              </p>
            )}
          </button>
        ) : (
          <button
            onClick={() => onAddMeal(day.date, mealType)}
            className="w-full p-2 border-2 border-dashed border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-colors group"
          >
            <Plus className="w-4 h-4 mx-auto text-gray-300 group-hover:text-emerald-500" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Weekly Meal Plan</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={goToPreviousWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="text-sm font-medium text-gray-700 min-w-[180px] text-center">
            {format(currentWeekStart, 'MMM d')} -{' '}
            {format(addDays(currentWeekStart, 6), 'MMM d, yyyy')}
          </span>
          <button
            onClick={goToNextWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 divide-x divide-gray-200">
        {weekDays.map((day) => {
          const isSelected = isSameDay(day.date, selectedDate);
          const isToday = isSameDay(day.date, new Date());

          return (
            <div key={day.date.toISOString()} className="min-h-[300px]">
              {/* Day header */}
              <button
                onClick={() => onDateSelect(day.date)}
                className={`w-full p-3 text-center border-b border-gray-200 transition-colors ${
                  isSelected
                    ? 'bg-emerald-500 text-white'
                    : isToday
                    ? 'bg-emerald-50'
                    : 'hover:bg-gray-50'
                }`}
              >
                <p
                  className={`text-xs font-medium ${
                    isSelected ? 'text-emerald-100' : 'text-gray-500'
                  }`}
                >
                  {day.dayName.slice(0, 3)}
                </p>
                <p
                  className={`text-lg font-bold ${
                    isSelected ? 'text-white' : isToday ? 'text-emerald-600' : 'text-gray-900'
                  }`}
                >
                  {format(day.date, 'd')}
                </p>
              </button>

              {/* Meals */}
              <div className="p-2">
                {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((mealType) =>
                  renderMealSlot(day, mealType)
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
