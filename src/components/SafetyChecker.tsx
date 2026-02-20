'use client';

import { AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { checkIngredientSafety, type SafetyWarning } from '@/lib/safety';

interface SafetyCheckerProps {
  ingredients: string[];
}

export default function SafetyChecker({ ingredients }: SafetyCheckerProps) {
  const warnings: Array<{ ingredient: string; warning: SafetyWarning }> = [];

  for (const ingredient of ingredients) {
    const warning = checkIngredientSafety(ingredient);
    if (warning) {
      warnings.push({ ingredient, warning });
    }
  }

  if (warnings.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl">
        <CheckCircle className="w-5 h-5 text-emerald-500" />
        <span className="text-sm text-emerald-700">
          All ingredients check out ✓
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h4 className="flex items-center gap-2 text-sm font-medium text-amber-700">
        <AlertTriangle className="w-4 h-4" />
        Safety Notes
      </h4>
      {warnings.map(({ ingredient, warning }) => (
        <div
          key={ingredient}
          className={`p-3 rounded-lg ${
            warning.level === 'avoid'
              ? 'bg-red-50 border border-red-200'
              : warning.level === 'caution'
              ? 'bg-amber-50 border border-amber-200'
              : 'bg-yellow-50 border border-yellow-200'
          }`}
        >
          <div className="flex items-start gap-2">
            {warning.level === 'avoid' ? (
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-amber-500 mt-0.5" />
            )}
            <div>
              <p
                className={`text-sm font-medium ${
                  warning.level === 'avoid' ? 'text-red-700' : 'text-amber-700'
                }`}
              >
                {warning.message}
              </p>
              <p className="text-xs text-gray-600 mt-1">{warning.reason}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
