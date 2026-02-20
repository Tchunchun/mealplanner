import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { format } from 'date-fns';
import { 
  PRENATAL_NUTRIENT_TARGETS, 
  calculateNutrientPercentage,
  getNutrientStatus 
} from '@/lib/nutrition';

// GET /api/nutrition - Get nutrition summary for a date or date range
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const userId = searchParams.get('userId');
    const householdId = searchParams.get('householdId');

    if (!date) {
      return NextResponse.json(
        { success: false, error: 'Date is required' },
        { status: 400 }
      );
    }

    const targetDate = new Date(date);
    const dateStr = format(targetDate, 'yyyy-MM-dd');

    // Find meal plan items for this date
    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (householdId) where.householdId = householdId;

    const mealPlanItems = await prisma.mealPlanItem.findMany({
      where: {
        mealPlan: where,
        date: {
          gte: new Date(`${dateStr}T00:00:00`),
          lt: new Date(`${dateStr}T23:59:59`),
        },
      },
      include: {
        recipe: {
          include: {
            nutrition: true,
          },
        },
      },
    });

    // Calculate totals
    const totals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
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

    const meals = mealPlanItems.map((item) => {
      const nutrition = item.recipe.nutrition;
      const servingMultiplier = item.servings / item.recipe.servings;

      if (nutrition) {
        totals.calories += nutrition.calories * servingMultiplier;
        totals.protein += nutrition.protein * servingMultiplier;
        totals.carbs += nutrition.carbs * servingMultiplier;
        totals.fat += nutrition.fat * servingMultiplier;
        totals.fiber += nutrition.fiber * servingMultiplier;
        totals.sugar += nutrition.sugar * servingMultiplier;
        totals.folate += nutrition.folate * servingMultiplier;
        totals.iron += nutrition.iron * servingMultiplier;
        totals.calcium += nutrition.calcium * servingMultiplier;
        totals.vitaminD += nutrition.vitaminD * servingMultiplier;
        totals.omega3 += nutrition.omega3 * servingMultiplier;
        totals.zinc += nutrition.zinc * servingMultiplier;
        totals.choline += nutrition.choline * servingMultiplier;
        totals.vitaminB12 += nutrition.vitaminB12 * servingMultiplier;
        totals.caffeine += nutrition.caffeine * servingMultiplier;
      }

      return {
        mealType: item.mealType,
        recipeName: item.recipe.name,
        servings: item.servings,
        nutrition: nutrition
          ? {
              calories: Math.round(nutrition.calories * servingMultiplier),
              protein: Math.round(nutrition.protein * servingMultiplier),
              carbs: Math.round(nutrition.carbs * servingMultiplier),
              fat: Math.round(nutrition.fat * servingMultiplier),
              folate: Math.round(nutrition.folate * servingMultiplier),
              iron: Math.round(nutrition.iron * servingMultiplier * 10) / 10,
              calcium: Math.round(nutrition.calcium * servingMultiplier),
            }
          : null,
      };
    });

    // Calculate targets with percentages
    const targets: Record<string, {
      consumed: number;
      target: number;
      percentage: number;
      status: string;
    }> = {};

    for (const [key, target] of Object.entries(PRENATAL_NUTRIENT_TARGETS)) {
      const consumed = totals[key as keyof typeof totals] || 0;
      targets[key] = {
        consumed: Math.round(consumed * 10) / 10,
        target: target.dailyTarget,
        percentage: calculateNutrientPercentage(consumed, key),
        status: getNutrientStatus(consumed, key),
      };
    }

    // Add caffeine warning
    targets.caffeine = {
      consumed: Math.round(totals.caffeine),
      target: 200,
      percentage: Math.min(100, Math.round((totals.caffeine / 200) * 100)),
      status: totals.caffeine > 200 ? 'high' : 'good',
    };

    return NextResponse.json({
      success: true,
      data: {
        date: targetDate,
        meals,
        totals: {
          calories: Math.round(totals.calories),
          protein: Math.round(totals.protein),
          carbs: Math.round(totals.carbs),
          fat: Math.round(totals.fat),
          fiber: Math.round(totals.fiber),
        },
        targets,
      },
    });
  } catch (error) {
    console.error('Error fetching nutrition:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch nutrition data' },
      { status: 500 }
    );
  }
}
