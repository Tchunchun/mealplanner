import { NextResponse } from 'next/server';
import { generateWeeklyMealPlan } from '@/lib/openai';
import { startOfWeek } from 'date-fns';

export async function POST(request: Request) {
  try {
    // Check for API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to your .env file.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { userPreferences, weekStart: weekStartParam } = body;

    // Calculate week start date
    const weekStartDate = weekStartParam
      ? startOfWeek(new Date(weekStartParam), { weekStartsOn: 1 })
      : startOfWeek(new Date(), { weekStartsOn: 1 });

    // Generate the meal plan using OpenAI
    const generatedPlan = await generateWeeklyMealPlan(userPreferences || '', weekStartDate);

    return NextResponse.json({
      success: true,
      plan: generatedPlan,
    });
  } catch (error) {
    console.error('Failed to generate meal plan:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate meal plan' },
      { status: 500 }
    );
  }
}
