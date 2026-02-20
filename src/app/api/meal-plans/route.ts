import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { startOfWeek, addDays, format } from 'date-fns';

// GET /api/meal-plans - Get meal plan for a week
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const weekStartParam = searchParams.get('weekStart');
    const userId = searchParams.get('userId');
    const householdId = searchParams.get('householdId');

    // Default to current week starting Monday
    const weekStart = weekStartParam
      ? startOfWeek(new Date(weekStartParam), { weekStartsOn: 1 })
      : startOfWeek(new Date(), { weekStartsOn: 1 });

    const where: Record<string, unknown> = {
      weekStart: {
        gte: weekStart,
        lt: addDays(weekStart, 7),
      },
    };

    if (userId) where.userId = userId;
    if (householdId) where.householdId = householdId;

    let mealPlan = await prisma.mealPlan.findFirst({
      where,
      include: {
        items: {
          include: {
            recipe: {
              include: {
                nutrition: true,
              },
            },
          },
          orderBy: [{ date: 'asc' }, { mealType: 'asc' }],
        },
      },
    });

    // If no meal plan exists, create an empty one
    if (!mealPlan) {
      mealPlan = await prisma.mealPlan.create({
        data: {
          weekStart,
          userId,
          householdId,
        },
        include: {
          items: {
            include: {
              recipe: {
                include: {
                  nutrition: true,
                },
              },
            },
          },
        },
      });
    }

    // Transform to week view
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayItems = mealPlan.items.filter(
        (item) => format(new Date(item.date), 'yyyy-MM-dd') === dateStr
      );

      weekDays.push({
        date,
        dayName: format(date, 'EEEE'),
        meals: {
          breakfast: dayItems.find((i) => i.mealType === 'breakfast') || null,
          lunch: dayItems.find((i) => i.mealType === 'lunch') || null,
          dinner: dayItems.find((i) => i.mealType === 'dinner') || null,
          snacks: dayItems.filter((i) => i.mealType === 'snack'),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: mealPlan.id,
        weekStart: mealPlan.weekStart,
        weekDays,
      },
    });
  } catch (error) {
    console.error('Error fetching meal plan:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch meal plan' },
      { status: 500 }
    );
  }
}

// POST /api/meal-plans - Add a meal to the plan
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mealPlanId, recipeId, date, mealType, servings, notes } = body;

    if (!mealPlanId || !recipeId || !date || !mealType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if there's already a meal for this slot
    const existingItem = await prisma.mealPlanItem.findFirst({
      where: {
        mealPlanId,
        date: new Date(date),
        mealType,
      },
    });

    if (existingItem && mealType !== 'snack') {
      // Update existing meal (except for snacks which can have multiple)
      const item = await prisma.mealPlanItem.update({
        where: { id: existingItem.id },
        data: {
          recipeId,
          servings: servings || 2,
          notes,
        },
        include: {
          recipe: {
            include: {
              nutrition: true,
            },
          },
        },
      });

      return NextResponse.json({ success: true, data: item });
    }

    // Create new meal plan item
    const item = await prisma.mealPlanItem.create({
      data: {
        mealPlanId,
        recipeId,
        date: new Date(date),
        mealType,
        servings: servings || 2,
        notes,
      },
      include: {
        recipe: {
          include: {
            nutrition: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error('Error adding meal to plan:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add meal to plan' },
      { status: 500 }
    );
  }
}
