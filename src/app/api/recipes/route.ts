import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/recipes - List all recipes with filtering
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const pregnancySafe = searchParams.get('pregnancySafe');
    const search = searchParams.get('search');
    const tags = searchParams.get('tags');

    const where: Record<string, unknown> = {};

    if (category) {
      where.category = category;
    }

    if (pregnancySafe === 'true') {
      where.pregnancySafe = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (tags) {
      where.tags = { contains: tags };
    }

    const recipes = await prisma.recipe.findMany({
      where,
      include: {
        nutrition: true,
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Transform the data
    const transformed = recipes.map((recipe) => ({
      ...recipe,
      instructions: JSON.parse(recipe.instructions || '[]'),
      tags: recipe.tags ? recipe.tags.split(',').filter(Boolean) : [],
      ingredients: recipe.ingredients.map((ri) => ({
        id: ri.id,
        ingredientId: ri.ingredientId,
        ingredientName: ri.ingredient.name,
        quantity: ri.quantity,
        unit: ri.unit,
        notes: ri.notes,
        category: ri.ingredient.category,
      })),
    }));

    return NextResponse.json({ success: true, data: transformed });
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}

// POST /api/recipes - Create a new recipe
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      instructions,
      prepTime,
      cookTime,
      servings,
      imageUrl,
      sourceUrl,
      category,
      cuisine,
      tags,
      pregnancySafe,
      safetyNotes,
      nutrition,
      ingredients,
    } = body;

    // Create the recipe
    const recipe = await prisma.recipe.create({
      data: {
        name,
        description,
        instructions: JSON.stringify(instructions || []),
        prepTime: prepTime || 0,
        cookTime: cookTime || 0,
        servings: servings || 2,
        imageUrl,
        sourceUrl,
        category: category || 'dinner',
        cuisine,
        tags: Array.isArray(tags) ? tags.join(',') : tags || '',
        pregnancySafe: pregnancySafe !== false,
        safetyNotes,
      },
    });

    // Add nutrition if provided
    if (nutrition) {
      await prisma.recipeNutrition.create({
        data: {
          recipeId: recipe.id,
          ...nutrition,
        },
      });
    }

    // Add ingredients if provided
    if (ingredients && ingredients.length > 0) {
      for (const ing of ingredients) {
        // Find or create ingredient
        let ingredient = await prisma.ingredient.findUnique({
          where: { name: ing.name },
        });

        if (!ingredient) {
          ingredient = await prisma.ingredient.create({
            data: {
              name: ing.name,
              category: ing.category || 'other',
              pregnancySafe: ing.pregnancySafe !== false,
              safetyWarning: ing.safetyWarning,
              avoidDuringPregnancy: ing.avoidDuringPregnancy || false,
            },
          });
        }

        await prisma.recipeIngredient.create({
          data: {
            recipeId: recipe.id,
            ingredientId: ingredient.id,
            quantity: ing.quantity || 1,
            unit: ing.unit || 'piece',
            notes: ing.notes,
          },
        });
      }
    }

    // Fetch the complete recipe
    const completeRecipe = await prisma.recipe.findUnique({
      where: { id: recipe.id },
      include: {
        nutrition: true,
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: completeRecipe }, { status: 201 });
  } catch (error) {
    console.error('Error creating recipe:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create recipe' },
      { status: 500 }
    );
  }
}
