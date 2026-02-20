import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/shopping-lists - Get shopping list
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('userId');
    const householdId = searchParams.get('householdId');

    if (id) {
      const list = await prisma.shoppingList.findUnique({
        where: { id },
        include: {
          items: {
            include: {
              ingredient: true,
            },
            orderBy: [{ category: 'asc' }, { name: 'asc' }],
          },
        },
      });

      if (!list) {
        return NextResponse.json(
          { success: false, error: 'Shopping list not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: list });
    }

    // Get most recent list
    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (householdId) where.householdId = householdId;

    const list = await prisma.shoppingList.findFirst({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            ingredient: true,
          },
          orderBy: [{ category: 'asc' }, { name: 'asc' }],
        },
      },
    });

    return NextResponse.json({ success: true, data: list });
  } catch (error) {
    console.error('Error fetching shopping list:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch shopping list' },
      { status: 500 }
    );
  }
}

// POST /api/shopping-lists - Create new shopping list
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, userId, householdId, weekStart, items } = body;

    const list = await prisma.shoppingList.create({
      data: {
        name: name || 'Shopping List',
        userId,
        householdId,
        weekStart: weekStart ? new Date(weekStart) : null,
      },
    });

    // Add items if provided
    if (items && items.length > 0) {
      for (const item of items) {
        await prisma.shoppingItem.create({
          data: {
            shoppingListId: list.id,
            ingredientId: item.ingredientId || null,
            name: item.name,
            quantity: item.quantity || 1,
            unit: item.unit || 'piece',
            category: item.category || 'other',
            notes: item.notes,
          },
        });
      }
    }

    const fullList = await prisma.shoppingList.findUnique({
      where: { id: list.id },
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
    console.error('Error creating shopping list:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create shopping list' },
      { status: 500 }
    );
  }
}

// PUT /api/shopping-lists - Update item in shopping list
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { itemId, checked, quantity } = body;

    if (!itemId) {
      return NextResponse.json(
        { success: false, error: 'Item ID required' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (checked !== undefined) updateData.checked = checked;
    if (quantity !== undefined) updateData.quantity = quantity;

    const item = await prisma.shoppingItem.update({
      where: { id: itemId },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error('Error updating shopping item:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update shopping item' },
      { status: 500 }
    );
  }
}
