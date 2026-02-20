import Link from 'next/link';
import { Calendar, ChefHat, ShoppingCart, Apple, Heart, Shield } from 'lucide-react';

const features = [
  {
    icon: Calendar,
    title: 'Weekly Meal Planning',
    description: 'Plan your meals for the entire week with a beautiful calendar view.',
    href: '/meal-plans',
    color: 'bg-blue-500',
  },
  {
    icon: ChefHat,
    title: 'Recipe Database',
    description: 'Browse healthy recipes with full nutritional information.',
    href: '/recipes',
    color: 'bg-orange-500',
  },
  {
    icon: ShoppingCart,
    title: 'Smart Shopping Lists',
    description: 'Auto-generate shopping lists from your meal plan.',
    href: '/shopping-list',
    color: 'bg-purple-500',
  },
  {
    icon: Apple,
    title: 'Nutrition Tracking',
    description: 'Track essential nutrients like protein, vitamins, and minerals.',
    href: '/nutrition',
    color: 'bg-emerald-500',
  },
];

const nutrients = [
  { name: 'Folate', target: '600mcg', emoji: '🥬' },
  { name: 'Iron', target: '27mg', emoji: '🥩' },
  { name: 'Calcium', target: '1000mg', emoji: '🥛' },
  { name: 'DHA', target: '300mg', emoji: '🐟' },
  { name: 'Vitamin D', target: '600IU', emoji: '☀️' },
  { name: 'Choline', target: '450mg', emoji: '🥚' },
];

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-6 h-6 text-pink-300" />
            <span className="text-emerald-100 font-medium">Smart Meal Planner</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Healthy Meals Made Simple
          </h1>
          <p className="text-emerald-100 text-lg mb-6">
            Plan nutritious meals, track essential nutrients, and shop smarter — 
            powered by AI to match your dietary goals.
          </p>
          <div className="flex gap-3">
            <Link
              href="/meal-plans"
              className="px-6 py-3 bg-white text-emerald-600 font-semibold rounded-xl hover:bg-emerald-50 transition-colors"
            >
              Start Planning
            </Link>
            <Link
              href="/recipes"
              className="px-6 py-3 bg-emerald-400/30 text-white font-semibold rounded-xl hover:bg-emerald-400/50 transition-colors"
            >
              Browse Recipes
            </Link>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((feature) => (
          <Link
            key={feature.title}
            href={feature.href}
            className="bg-white p-6 rounded-2xl border border-gray-200 hover:shadow-lg hover:border-emerald-200 transition-all group"
          >
            <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <feature.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-sm text-gray-600">{feature.description}</p>
          </Link>
        ))}
      </div>

      {/* Nutrition Targets */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Daily Nutrition Targets</h2>
            <p className="text-sm text-gray-500">Key nutrients for optimal health</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {nutrients.map((nutrient) => (
            <div
              key={nutrient.name}
              className="text-center p-4 bg-gray-50 rounded-xl"
            >
              <span className="text-3xl">{nutrient.emoji}</span>
              <p className="font-medium text-gray-900 mt-2">{nutrient.name}</p>
              <p className="text-sm text-emerald-600">{nutrient.target}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Healthy Eating Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <h3 className="font-semibold text-amber-900 mb-3">⚠️ Foods to Limit</h3>
          <ul className="space-y-2 text-sm text-amber-800">
            <li>• Highly processed foods</li>
            <li>• Added sugars and sweetened drinks</li>
            <li>• Excessive sodium</li>
            <li>• Trans fats and fried foods</li>
            <li>• Refined carbohydrates</li>
          </ul>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
          <h3 className="font-semibold text-emerald-900 mb-3">✓ Nutrient-Dense Foods</h3>
          <ul className="space-y-2 text-sm text-emerald-800">
            <li>• Leafy greens (spinach, kale)</li>
            <li>• Lean proteins (fish, chicken, legumes)</li>
            <li>• Whole grains and fiber</li>
            <li>• Colorful fruits and vegetables</li>
            <li>• Nuts and seeds</li>
          </ul>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-100 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/meal-plans"
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            📅 Plan This Week
          </Link>
          <Link
            href="/shopping-list"
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            🛒 Generate Shopping List
          </Link>
          <Link
            href="/recipes"
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            ➕ Add New Recipe
          </Link>
          <Link
            href="/nutrition"
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            📊 View Today's Nutrition
          </Link>
        </div>
      </div>
    </div>
  );
}
