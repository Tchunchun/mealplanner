'use client';

// Default nutrient info for display
const NUTRIENT_INFO: Record<string, { name: string; unit: string; description: string }> = {
  folate: { name: 'Folate', unit: 'mcg', description: 'Supports cell growth and DNA synthesis.' },
  iron: { name: 'Iron', unit: 'mg', description: 'Essential for oxygen transport in blood.' },
  calcium: { name: 'Calcium', unit: 'mg', description: 'Important for bone and teeth health.' },
  vitaminD: { name: 'Vitamin D', unit: 'IU', description: 'Helps absorb calcium, supports immune system.' },
  omega3: { name: 'Omega-3', unit: 'mg', description: 'Supports brain and heart health.' },
  choline: { name: 'Choline', unit: 'mg', description: 'Supports brain function and liver health.' },
  zinc: { name: 'Zinc', unit: 'mg', description: 'Supports immune function and wound healing.' },
  vitaminB12: { name: 'Vitamin B12', unit: 'mcg', description: 'Essential for nerve function and energy.' },
  protein: { name: 'Protein', unit: 'g', description: 'Building blocks for muscle and tissue.' },
  fiber: { name: 'Fiber', unit: 'g', description: 'Aids digestion and gut health.' },
};

interface NutrientTarget {
  consumed: number;
  target: number;
  percentage: number;
  status: string;
}

interface NutritionDashboardProps {
  targets: Record<string, NutrientTarget>;
  date?: Date;
}

const statusColors = {
  low: 'bg-amber-500',
  good: 'bg-emerald-500',
  high: 'bg-red-500',
  unknown: 'bg-gray-300',
};

const statusBgColors = {
  low: 'bg-amber-50',
  good: 'bg-emerald-50',
  high: 'bg-red-50',
  unknown: 'bg-gray-50',
};

export default function NutritionDashboard({
  targets,
  date = new Date(),
}: NutritionDashboardProps) {
  const criticalNutrients = ['folate', 'iron', 'calcium', 'vitaminD', 'omega3'];
  const importantNutrients = ['choline', 'zinc', 'vitaminB12', 'protein', 'fiber'];

  const renderNutrientCard = (key: string) => {
    const target = targets[key];
    const info = NUTRIENT_INFO[key];

    if (!target || !info) return null;

    const status = target.status as keyof typeof statusColors;

    return (
      <div
        key={key}
        className={`p-4 rounded-xl ${statusBgColors[status]} border border-gray-100`}
      >
        <div className="flex justify-between items-start mb-2">
          <div>
            <h4 className="font-medium text-gray-900 text-sm">{info.name}</h4>
            <p className="text-xs text-gray-500">
              {target.consumed} / {target.target} {info.unit}
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              status === 'good'
                ? 'bg-emerald-100 text-emerald-700'
                : status === 'low'
                ? 'bg-amber-100 text-amber-700'
                : status === 'high'
                ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {target.percentage}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${statusColors[status]}`}
            style={{ width: `${Math.min(100, target.percentage)}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2 line-clamp-2">{info.description}</p>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Daily Nutrition</h3>
          <p className="text-sm text-gray-500">
            {date.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Good
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Low
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" /> High
          </span>
        </div>
      </div>

      {/* Critical Nutrients */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-400" />
          Essential Nutrients
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {criticalNutrients.map(renderNutrientCard)}
        </div>
      </div>

      {/* Important Nutrients */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          Important Nutrients
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {importantNutrients.map(renderNutrientCard)}
        </div>
      </div>

      {/* Caffeine Warning */}
      {targets.caffeine && (
        <div
          className={`p-4 rounded-xl ${
            targets.caffeine.status === 'high' ? 'bg-red-50' : 'bg-gray-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">☕</span>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">Caffeine</h4>
              <p className="text-sm text-gray-600">
                {targets.caffeine.consumed}mg / {targets.caffeine.target}mg daily limit
              </p>
            </div>
            {targets.caffeine.status === 'high' && (
              <span className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full font-medium">
                Over Limit
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
