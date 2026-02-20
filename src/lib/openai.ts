import OpenAI from 'openai';

// Initialize OpenAI client
// Add OPENAI_API_KEY to your .env file
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface GeneratedMeal {
  name: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  nutrition: {
    calories: number;
    protein: number;
  };
}

export interface GeneratedWeeklyPlan {
  weekStart: string;
  days: {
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
    };
  }[];
  weeklyNotes: string[];
}

// Generate a weekly meal plan using OpenAI
export async function generateWeeklyMealPlan(
  userPreferences: string,
  weekStartDate: Date
): Promise<GeneratedWeeklyPlan> {

  const userPrompt = `Generate a 7-day meal menu starting ${weekStartDate.toISOString().split('T')[0]}.

${userPreferences ? `User preferences: ${userPreferences}` : 'Create a balanced, healthy meal plan around 2000 calories/day.'}

Return JSON with meal names and calories only:
{
  "weekStart": "YYYY-MM-DD",
  "days": [{
    "date": "YYYY-MM-DD",
    "dayName": "Monday",
    "meals": {
      "breakfast": {"name": "Oatmeal with Berries", "mealType": "breakfast", "nutrition": {"calories": 350, "protein": 12}},
      "lunch": {"name": "Grilled Chicken Salad", "mealType": "lunch", "nutrition": {"calories": 450, "protein": 35}},
      "dinner": {"name": "Salmon with Vegetables", "mealType": "dinner", "nutrition": {"calories": 550, "protein": 40}},
      "snack": {"name": "Greek Yogurt", "mealType": "snack", "nutrition": {"calories": 150, "protein": 10}}
    },
    "dailyTotals": {"calories": 1500, "protein": 97}
  }],
  "weeklyNotes": ["Tip 1"]
}

Just meal names with calories/protein. No recipes needed.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a meal planning assistant. Generate simple meal menus. Respond with valid JSON only.' },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from OpenAI');
  }

  try {
    const plan = JSON.parse(content) as GeneratedWeeklyPlan;
    return plan;
  } catch {
    throw new Error('Failed to parse meal plan response');
  }
}

export default openai;
