import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { createClient } from '@libsql/client';

const libsql = createClient({
  url: 'file:dev.db',
});

const adapter = new PrismaLibSql(libsql);
const prisma = new PrismaClient({ 
  adapter,
  __internal: {
    engine: {
      endpoint: 'file:dev.db'
    }
  }
} as any);

async function main() {
  console.log('Starting database seed...');

  // Create a sample user
  const user = await prisma.user.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      role: 'primary',
      dietaryProfile: {
        create: {
          isPregnancyPlanning: true,
          trimester: 2,
          isVegetarian: false,
          isVegan: false,
          isGlutenFree: false,
          isDairyFree: false,
          allergies: '',
          cuisinePreferences: 'Mediterranean,Asian,American',
          dislikedIngredients: '',
          dailyCalorieTarget: 2350,
        },
      },
    },
  });

  console.log('Created user:', user.name);

  // Create sample recipes
  const recipes = [
    {
      name: 'Spinach and Feta Omelette',
      description: 'A protein-rich breakfast loaded with folate and iron from spinach.',
      instructions: JSON.stringify([
        'Beat 3 eggs with salt and pepper',
        'Heat olive oil in a pan',
        'Add beaten eggs and cook until almost set',
        'Add spinach and feta cheese',
        'Fold and serve hot',
      ]),
      prepTime: 5,
      cookTime: 10,
      servings: 1,
      category: 'breakfast',
      cuisine: 'Mediterranean',
      tags: 'high-protein,iron-rich,folate-rich',
      pregnancySafe: true,
      safetyNotes: 'Use pasteurized feta cheese',
    },
    {
      name: 'Grilled Salmon with Sweet Potato',
      description: 'Omega-3 rich salmon paired with vitamin A-packed sweet potato.',
      instructions: JSON.stringify([
        'Season salmon with lemon, garlic, and herbs',
        'Grill salmon for 4-5 minutes per side',
        'Roast cubed sweet potato at 400°F for 25 minutes',
        'Serve with steamed broccoli',
      ]),
      prepTime: 10,
      cookTime: 30,
      servings: 2,
      category: 'dinner',
      cuisine: 'American',
      tags: 'omega-3,high-protein,vitamin-a',
      pregnancySafe: true,
      safetyNotes: 'Ensure salmon is fully cooked to 145°F',
    },
    {
      name: 'Greek Yogurt Parfait',
      description: 'Calcium-rich yogurt with fresh berries and granola.',
      instructions: JSON.stringify([
        'Layer Greek yogurt in a glass',
        'Add fresh berries (strawberries, blueberries)',
        'Top with granola and a drizzle of honey',
        'Garnish with mint',
      ]),
      prepTime: 5,
      cookTime: 0,
      servings: 1,
      category: 'breakfast',
      cuisine: 'Mediterranean',
      tags: 'calcium-rich,probiotic,quick',
      pregnancySafe: true,
      safetyNotes: 'Use pasteurized yogurt',
    },
    {
      name: 'Lentil and Vegetable Soup',
      description: 'Iron and fiber-rich soup perfect for pregnancy.',
      instructions: JSON.stringify([
        'Sauté onion, carrots, and celery',
        'Add lentils, vegetable broth, and diced tomatoes',
        'Season with cumin, paprika, and bay leaf',
        'Simmer for 30 minutes until lentils are tender',
        'Add spinach at the end',
      ]),
      prepTime: 10,
      cookTime: 35,
      servings: 4,
      category: 'lunch',
      cuisine: 'Mediterranean',
      tags: 'iron-rich,fiber-rich,folate-rich,vegetarian',
      pregnancySafe: true,
    },
    {
      name: 'Avocado Toast with Egg',
      description: 'Healthy fats and protein for a nutritious breakfast.',
      instructions: JSON.stringify([
        'Toast whole grain bread',
        'Mash avocado with lemon juice, salt, and pepper',
        'Cook egg to your preference (fully cooked)',
        'Spread avocado on toast and top with egg',
        'Garnish with cherry tomatoes and microgreens',
      ]),
      prepTime: 5,
      cookTime: 5,
      servings: 1,
      category: 'breakfast',
      cuisine: 'American',
      tags: 'healthy-fats,high-protein,quick',
      pregnancySafe: true,
      safetyNotes: 'Cook egg until yolk and white are firm',
    },
  ];

  for (const recipeData of recipes) {
    const recipe = await prisma.recipe.create({
      data: {
        ...recipeData,
        nutrition: {
          create: {
            calories: Math.floor(Math.random() * 200) + 300,
            protein: Math.floor(Math.random() * 20) + 15,
            carbs: Math.floor(Math.random() * 30) + 20,
            fat: Math.floor(Math.random() * 15) + 10,
            fiber: Math.floor(Math.random() * 5) + 3,
            sugar: Math.floor(Math.random() * 10) + 5,
            sodium: Math.floor(Math.random() * 300) + 200,
            cholesterol: Math.floor(Math.random() * 50) + 50,
            iron: Math.floor(Math.random() * 3) + 2,
            calcium: Math.floor(Math.random() * 150) + 100,
            vitaminA: Math.floor(Math.random() * 500) + 300,
            vitaminC: Math.floor(Math.random() * 20) + 10,
            vitaminD: Math.floor(Math.random() * 3) + 1,
            vitaminE: Math.floor(Math.random() * 5) + 2,
            vitaminK: Math.floor(Math.random() * 30) + 20,
            vitaminB6: Math.floor(Math.random() * 2) + 1,
            vitaminB12: Math.floor(Math.random() * 2) + 1,
            folate: Math.floor(Math.random() * 100) + 50,
            magnesium: Math.floor(Math.random() * 50) + 30,
            potassium: Math.floor(Math.random() * 300) + 200,
            zinc: Math.floor(Math.random() * 3) + 2,
            omega3: Math.floor(Math.random() * 500) + 200,
          },
        },
      },
    });
    console.log('Created recipe:', recipe.name);
  }

  // Create essential nutrients reference
  const nutrients = [
    {
      name: 'Folate (Folic Acid)',
      category: 'vitamin',
      unit: 'mcg',
      description: 'Critical for neural tube development and preventing birth defects.',
      dailyTarget: 600,
      upperLimit: 1000,
      pregnancyImportance: 'Essential in first trimester for neural tube formation.',
      sources: 'Leafy greens, fortified cereals, legumes, citrus fruits',
      deficiencyRisks: 'Neural tube defects, anemia',
    },
    {
      name: 'Iron',
      category: 'mineral',
      unit: 'mg',
      description: 'Supports increased blood volume and prevents anemia.',
      dailyTarget: 27,
      upperLimit: 45,
      pregnancyImportance: 'Critical for oxygen transport to baby.',
      sources: 'Red meat, poultry, fish, beans, fortified cereals, spinach',
      deficiencyRisks: 'Anemia, fatigue, preterm delivery, low birth weight',
    },
    {
      name: 'Calcium',
      category: 'mineral',
      unit: 'mg',
      description: 'Essential for baby\'s bone and teeth development.',
      dailyTarget: 1000,
      upperLimit: 2500,
      pregnancyImportance: 'Prevents maternal bone loss.',
      sources: 'Dairy products, fortified plant milk, leafy greens, tofu',
      deficiencyRisks: 'Maternal bone loss, risk of preeclampsia',
    },
    {
      name: 'Vitamin D',
      category: 'vitamin',
      unit: 'mcg',
      description: 'Works with calcium for bone health.',
      dailyTarget: 15,
      upperLimit: 100,
      pregnancyImportance: 'Supports immune system and bone development.',
      sources: 'Fatty fish, fortified milk, egg yolks, sunlight',
      deficiencyRisks: 'Rickets in baby, gestational diabetes risk',
    },
    {
      name: 'DHA (Omega-3)',
      category: 'fatty-acid',
      unit: 'mg',
      description: 'Crucial for brain and eye development.',
      dailyTarget: 200,
      upperLimit: 3000,
      pregnancyImportance: 'Most important in third trimester for brain development.',
      sources: 'Fatty fish (salmon, sardines), fish oil, algae supplements',
      deficiencyRisks: 'Impaired brain development, vision problems',
    },
  ];

  for (const nutrientData of nutrients) {
    const nutrient = await prisma.nutrient.create({
      data: nutrientData,
    });
    console.log('Created nutrient:', nutrient.name);
  }

  // Create sample meal plan for this week
  const today = new Date();
  const mealTypes = ['breakfast', 'lunch', 'dinner'];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateString = date.toISOString().split('T')[0];

    for (const mealType of mealTypes) {
      const randomRecipe = await prisma.recipe.findFirst({
        skip: Math.floor(Math.random() * 5),
      });

      if (randomRecipe) {
        await prisma.mealPlan.create({
          data: {
            userId: user.id,
            date: dateString,
            mealType,
            recipeId: randomRecipe.id,
          },
        });
      }
    }
  }

  console.log('Created meal plans for the week');

  // Create a sample shopping list
  const shoppingList = await prisma.shoppingList.create({
    data: {
      userId: user.id,
      name: 'Weekly Groceries',
      forWeekOf: today.toISOString().split('T')[0],
      items: {
        create: [
          { name: 'Spinach', quantity: 2, unit: 'bunch', category: 'produce' },
          { name: 'Salmon fillets', quantity: 4, unit: 'lb', category: 'protein' },
          { name: 'Sweet potatoes', quantity: 3, unit: 'lb', category: 'produce' },
          { name: 'Greek yogurt', quantity: 2, unit: 'lb', category: 'dairy' },
          { name: 'Eggs', quantity: 1, unit: 'dozen', category: 'protein' },
          { name: 'Avocados', quantity: 4, unit: 'unit', category: 'produce' },
          { name: 'Whole grain bread', quantity: 1, unit: 'loaf', category: 'grains' },
          { name: 'Lentils', quantity: 1, unit: 'lb', category: 'pantry' },
          { name: 'Feta cheese', quantity: 8, unit: 'oz', category: 'dairy' },
          { name: 'Mixed berries', quantity: 2, unit: 'lb', category: 'produce' },
        ],
      },
    },
  });

  console.log('Created shopping list:', shoppingList.name);

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
