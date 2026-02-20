'use client';

import { Clock, Users, AlertTriangle, Leaf } from 'lucide-react';
import type { RecipeData } from '@/types';

interface RecipeCardProps {
  recipe: RecipeData;
  onClick?: () => void;
  compact?: boolean;
}

export default function RecipeCard({ recipe, onClick, compact = false }: RecipeCardProps) {
  const totalTime = recipe.prepTime + recipe.cookTime;
  const tags = recipe.tags || [];

  if (compact) {
    return (
      <button
        onClick={onClick}
        className="w-full text-left p-3 bg-white rounded-xl border border-gray-200 hover:border-emerald-300 hover:shadow-sm transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-xl">🍽️</span>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-gray-900 truncate">{recipe.name}</h4>
            <p className="text-xs text-gray-500">
              {totalTime} min • {recipe.servings} servings
            </p>
          </div>
          {!recipe.pregnancySafe && (
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
          )}
        </div>
      </button>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Image or placeholder */}
      <div className="h-40 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-6xl">🥗</span>
        )}
      </div>

      <div className="p-4">
        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {!recipe.pregnancySafe && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
              <AlertTriangle className="w-3 h-3" />
              Caution
            </span>
          )}
          {tags.includes('high-folate') && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
              <Leaf className="w-3 h-3" />
              High Folate
            </span>
          )}
          {tags.includes('iron-rich') && (
            <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-medium">
              Iron Rich
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-900 mb-1">{recipe.name}</h3>

        {/* Description */}
        {recipe.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {recipe.description}
          </p>
        )}

        {/* Meta info */}
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {totalTime} min
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {recipe.servings}
          </span>
          {recipe.nutrition && (
            <span className="ml-auto font-medium text-emerald-600">
              {recipe.nutrition.calories} cal
            </span>
          )}
        </div>

        {/* Safety warning */}
        {recipe.safetyNotes && (
          <div className="mt-3 p-2 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-700">⚠️ {recipe.safetyNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
