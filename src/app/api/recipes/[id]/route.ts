import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/recipes/[id] - Get a specific recipe
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const recipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        nutrition: true,
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
    });

    if (!recipe) {
      return NextResponse.json(
        { success: false, error: 'Recipe not found' },
        { status: 404 }
      );
    }

    const transformed = {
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
    };

    return NextResponse.json({ success: true, data: transformed });
  } catch (error) {
    console.error('Error fetching recipe:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch recipe' },
      { status: 500 }
    );
  }
}

// PUT /api/recipes/[id] - Update a recipe
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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
    } = body;

    const updateData: Record<string, unknown> = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (instructions !== undefined)
      updateData.instructions = JSON.stringify(instructions);
    if (prepTime !== undefined) updateData.prepTime = prepTime;
    if (cookTime !== undefined) updateData.cookTime = cookTime;
    if (servings !== undefined) updateData.servings = servings;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (sourceUrl !== undefined) updateData.sourceUrl = sourceUrl;
    if (category !== undefined) updateData.category = category;
    if (cuisine !== undefined) updateData.cuisine = cuisine;
    if (tags !== undefined)
      updateData.tags = Array.isArray(tags) ? tags.join(',') : tags;
    if (pregnancySafe !== undefined) updateData.pregnancySafe = pregnancySafe;
    if (safetyNotes !== undefined) updateData.safetyNotes = safetyNotes;

    const recipe = await prisma.recipe.update({
      where: { id },
      data: updateData,
    });

    // Update nutrition if provided
    if (nutrition) {
      await prisma.recipeNutrition.upsert({
        where: { recipeId: id },
        create: {
          recipeId: id,
          ...nutrition,
        },
        update: nutrition,
      });
    }

    return NextResponse.json({ success: true, data: recipe });
  } catch (error) {
    console.error('Error updating recipe:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update recipe' },
      { status: 500 }
    );
  }
}

// DELETE /api/recipes/[id] - Delete a recipe
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.recipe.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting recipe:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete recipe' },
      { status: 500 }
    );
  }
}
