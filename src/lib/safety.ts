// Pregnancy food safety checker

export interface SafetyWarning {
  level: 'avoid' | 'caution' | 'limit';
  message: string;
  reason: string;
}

// Foods to completely avoid during pregnancy
export const FOODS_TO_AVOID: Record<string, SafetyWarning> = {
  // Raw/undercooked items
  'raw fish': {
    level: 'avoid',
    message: 'Avoid raw fish',
    reason: 'Risk of parasites and bacteria that can harm the baby.',
  },
  'sushi': {
    level: 'caution',
    message: 'Only cooked sushi is safe',
    reason: 'Raw fish in sushi carries risk of parasites. Cooked rolls are okay.',
  },
  'raw eggs': {
    level: 'avoid',
    message: 'Avoid raw or undercooked eggs',
    reason: 'Risk of Salmonella infection.',
  },
  'raw meat': {
    level: 'avoid',
    message: 'Avoid raw or undercooked meat',
    reason: 'Risk of Toxoplasmosis and other infections.',
  },
  'rare steak': {
    level: 'avoid',
    message: 'Cook steak to at least medium',
    reason: 'Undercooked meat may contain harmful bacteria.',
  },
  
  // Deli meats and soft cheeses
  'deli meat': {
    level: 'caution',
    message: 'Heat deli meats until steaming',
    reason: 'Risk of Listeria. Safe if heated to 165°F (74°C).',
  },
  'hot dog': {
    level: 'caution',
    message: 'Heat hot dogs until steaming',
    reason: 'Risk of Listeria. Safe if heated thoroughly.',
  },
  'soft cheese': {
    level: 'caution',
    message: 'Only pasteurized soft cheese is safe',
    reason: 'Unpasteurized soft cheeses may contain Listeria.',
  },
  'brie': {
    level: 'caution',
    message: 'Only if made with pasteurized milk',
    reason: 'Unpasteurized brie may contain Listeria.',
  },
  'feta': {
    level: 'caution',
    message: 'Only if made with pasteurized milk',
    reason: 'Unpasteurized feta may contain Listeria.',
  },
  
  // High mercury fish
  'shark': {
    level: 'avoid',
    message: 'Avoid shark',
    reason: 'Very high mercury content can harm baby\'s brain development.',
  },
  'swordfish': {
    level: 'avoid',
    message: 'Avoid swordfish',
    reason: 'Very high mercury content can harm baby\'s brain development.',
  },
  'king mackerel': {
    level: 'avoid',
    message: 'Avoid king mackerel',
    reason: 'Very high mercury content can harm baby\'s brain development.',
  },
  'tilefish': {
    level: 'avoid',
    message: 'Avoid tilefish',
    reason: 'Very high mercury content can harm baby\'s brain development.',
  },
  'bigeye tuna': {
    level: 'avoid',
    message: 'Avoid bigeye tuna',
    reason: 'High mercury content. Choose canned light tuna instead.',
  },
  'ahi tuna': {
    level: 'limit',
    message: 'Limit to 6oz per week',
    reason: 'Moderate mercury content.',
  },
  'albacore tuna': {
    level: 'limit',
    message: 'Limit to 6oz per week',
    reason: 'Moderate mercury content.',
  },
  
  // Other
  'alcohol': {
    level: 'avoid',
    message: 'Avoid all alcohol',
    reason: 'No amount of alcohol is safe during pregnancy.',
  },
  'unpasteurized juice': {
    level: 'avoid',
    message: 'Only drink pasteurized juice',
    reason: 'Risk of E. coli and other bacteria.',
  },
  'unpasteurized milk': {
    level: 'avoid',
    message: 'Only drink pasteurized milk',
    reason: 'Risk of Listeria and other bacteria.',
  },
  'raw sprouts': {
    level: 'avoid',
    message: 'Avoid raw sprouts',
    reason: 'High risk of Salmonella and E. coli.',
  },
};

// Low mercury fish (safe choices)
export const SAFE_FISH = [
  'salmon',
  'sardines',
  'anchovies',
  'herring',
  'tilapia',
  'cod',
  'catfish',
  'pollock',
  'shrimp',
  'canned light tuna',
  'trout',
];

// Check if an ingredient has safety concerns
export function checkIngredientSafety(ingredientName: string): SafetyWarning | null {
  const normalized = ingredientName.toLowerCase();
  
  // Check against known problematic foods
  for (const [food, warning] of Object.entries(FOODS_TO_AVOID)) {
    if (normalized.includes(food) || food.includes(normalized)) {
      return warning;
    }
  }
  
  return null;
}

// Check a recipe for safety issues
export function checkRecipeSafety(ingredientNames: string[]): SafetyWarning[] {
  const warnings: SafetyWarning[] = [];
  
  for (const ingredient of ingredientNames) {
    const warning = checkIngredientSafety(ingredient);
    if (warning) {
      warnings.push(warning);
    }
  }
  
  return warnings;
}

// Get fish mercury level
export function getFishMercuryLevel(fishName: string): 'safe' | 'moderate' | 'high' | 'unknown' {
  const normalized = fishName.toLowerCase();
  
  // High mercury
  if (['shark', 'swordfish', 'king mackerel', 'tilefish', 'bigeye tuna'].some(f => normalized.includes(f))) {
    return 'high';
  }
  
  // Moderate mercury
  if (['ahi tuna', 'albacore', 'yellowfin', 'mahi mahi', 'halibut', 'sea bass'].some(f => normalized.includes(f))) {
    return 'moderate';
  }
  
  // Safe fish
  if (SAFE_FISH.some(f => normalized.includes(f))) {
    return 'safe';
  }
  
  return 'unknown';
}

// Foods that boost fertility
export const FERTILITY_BOOSTING_FOODS = {
  folate: ['spinach', 'lentils', 'asparagus', 'broccoli', 'avocado', 'brussels sprouts'],
  iron: ['lean beef', 'spinach', 'beans', 'fortified cereals', 'tofu'],
  zinc: ['oysters', 'beef', 'pumpkin seeds', 'chickpeas', 'cashews'],
  omega3: ['salmon', 'sardines', 'walnuts', 'chia seeds', 'flaxseed'],
  antioxidants: ['berries', 'dark chocolate', 'pecans', 'artichokes', 'kale'],
};
