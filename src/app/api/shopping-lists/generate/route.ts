import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { startOfWeek, addDays } from 'date-fns';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Interface for AI-generated shopping list
interface AIShoppingList {
  asianMarket: { name: string; quantity: string; category: string }[];
  costco: { name: string; quantity: string; category: string }[];
}

// POST /api/shopping-lists/generate - Generate shopping list from meal plan
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mealPlanId, weekStart, userId, householdId, mealPlan: mealPlanJson, fridgeContents } = body;

    // If mealPlan JSON is provided, use AI to categorize ingredients
    if (mealPlanJson) {
      if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json(
          { error: 'OpenAI API key not configured.' },
          { status: 500 }
        );
      }

      // Extract all ingredients from the meal plan
      const allIngredients: { name: string; quantity: string; unit: string }[] = [];
      
      for (const day of mealPlanJson.days) {
        for (const meal of Object.values(day.meals)) {
          if (meal && typeof meal === 'object' && 'ingredients' in meal) {
            const mealData = meal as { ingredients: { name: string; quantity: string; unit: string }[] };
            for (const ingredient of mealData.ingredients) {
              allIngredients.push({
                name: ingredient.name,
                quantity: ingredient.quantity,
                unit: ingredient.unit,
              });
            }
          }
        }
      }

      // Use AI to categorize and consolidate ingredients
      const prompt = `You are a smart grocery shopping assistant. Given a list of ingredients, categorize them into TWO store types:

1. **Asian Market** - Items best bought at an Asian grocery store (H Mart, 99 Ranch, etc.):
   - Asian sauces (soy sauce, fish sauce, oyster sauce, sesame oil, mirin, rice vinegar)
   - Tofu and tempeh
   - Asian vegetables (bok choy, napa cabbage, bean sprouts, daikon, lotus root)
   - Rice noodles, ramen, udon
   - Asian seasonings (five spice, curry paste, miso, gochujang)
   - Fresh Asian herbs (Thai basil, lemongrass, galangal)
   - Specialty items (kimchi, seaweed, dried mushrooms, tapioca pearls)

2. **Costco** - Bulk items and standard groceries:
   - Proteins (chicken, beef, pork, salmon, eggs)
   - Dairy (milk, cheese, yogurt, butter)
   - Fresh produce (common vegetables and fruits)
   - Pantry staples (olive oil, flour, sugar, pasta, rice)
   - Frozen foods
   - Bread and bakery
   - Nuts and dried fruits

${fridgeContents ? `\nThe user already has these items in their fridge, so EXCLUDE them from the shopping list:\n${fridgeContents}\n` : ''}

Consolidate duplicate ingredients by combining quantities. Round quantities to practical shopping amounts.

Ingredients to categorize:
${allIngredients.map(i => `- ${i.quantity} ${i.unit} ${i.name}`).join('\n')}

Respond with valid JSON only in this exact format:
{
  "asianMarket": [
    { "name": "item name", "quantity": "amount with unit", "category": "category" }
  ],
  "costco": [
    { "name": "item name", "quantity": "amount with unit", "category": "category" }
  ]
}

Categories for organization: "Produce", "Protein", "Dairy", "Pantry", "Frozen", "Sauces & Condiments", "Noodles & Rice", "Spices & Seasonings", "Other"`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const shoppingList: AIShoppingList = JSON.parse(content);
      
      return NextResponse.json({
        success: true,
        shoppingList,
      });
    }

    // Original database-based shopping list generation
    let mealPlan;

    if (mealPlanId) {
      mealPlan = await prisma.mealPlan.findUnique({
        where: { id: mealPlanId },
        include: {
          items: {
            include: {
              recipe: {
                include: {
                  ingredients: {
                    include: {
                      ingredient: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    } else if (weekStart) {
      const start = startOfWeek(new Date(weekStart), { weekStartsOn: 1 });
      mealPlan = await prisma.mealPlan.findFirst({
        where: {
          weekStart: {
            gte: start,
            lt: addDays(start, 7),
          },
          userId,
          householdId,
        },
        include: {
          items: {
            include: {
              recipe: {
                include: {
                  ingredients: {
                    include: {
                      ingredient: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    }

    if (!mealPlan) {
      return NextResponse.json(
        { success: false, error: 'Meal plan not found' },
        { status: 404 }
      );
    }

    // Aggregate ingredients from all meals
    const ingredientMap = new Map<
      string,
      {
        ingredientId: string;
        name: string;
        quantity: number;
        unit: string;
        category: string;
      }
    >();

    for (const item of mealPlan.items) {
      const servingMultiplier = item.servings / item.recipe.servings;

      for (const ri of item.recipe.ingredients) {
        const key = `${ri.ingredient.name}-${ri.unit}`;
        const existing = ingredientMap.get(key);

        if (existing) {
          existing.quantity += ri.quantity * servingMultiplier;
        } else {
          ingredientMap.set(key, {
            ingredientId: ri.ingredientId,
            name: ri.ingredient.name,
            quantity: ri.quantity * servingMultiplier,
            unit: ri.unit,
            category: ri.ingredient.category,
          });
        }
      }
    }

    // Create the shopping list
    const shoppingList = await prisma.shoppingList.create({
      data: {
        name: `Shopping List - Week of ${mealPlan.weekStart.toLocaleDateString()}`,
        userId,
        householdId,
        weekStart: mealPlan.weekStart,
      },
    });

    // Add items
    for (const item of ingredientMap.values()) {
      await prisma.shoppingItem.create({
        data: {
          shoppingListId: shoppingList.id,
          ingredientId: item.ingredientId,
          name: item.name,
          quantity: Math.ceil(item.quantity * 10) / 10, // Round up to 1 decimal
          unit: item.unit,
          category: item.category,
        },
      });
    }

    // Fetch complete list
    const fullList = await prisma.shoppingList.findUnique({
      where: { id: shoppingList.id },
      include: {
        items: {
          include: {
            ingredient: true,
          },
          orderBy: [{ category: 'asc' }, { name: 'asc' }],
        },
      },
    });

    return NextResponse.json({ success: true, data: fullList }, { status: 201 });
  } catch (error) {
    console.error('Error generating shopping list:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate shopping list' },
      { status: 500 }
    );
  }
}
