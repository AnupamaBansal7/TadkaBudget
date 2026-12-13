import { INDIAN_RECIPES, IndianRecipeTemplate } from '@/data/indianRecipes';
import {
  CityTier,
  getEstimatedPriceInr,
  INDIAN_STAPLES,
  IndianStaple,
  StapleCategory,
} from '@/data/indianStaples';
import { MemberProfile, PantryStockEntry } from '@/store/useOnboardingStore';
import {
  DayPlan,
  GroceryAisle,
  GroceryItem,
  MealPlan,
  MealPlannerProfileInput,
  MealSlotType,
  MemberPortion,
  RecipeDetail,
  RecipeIngredient,
  SmartGrocerySummary,
} from '@/types/mealPlan';

const DAY_LABELS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const STAPLE_MAP = new Map<string, IndianStaple>(
  INDIAN_STAPLES.map((staple) => [staple.id, staple]),
);

const CATEGORY_TO_AISLE: Record<StapleCategory, GroceryAisle> = {
  pulses_dals: 'Grains & Pulses',
  grains_millets: 'Grains & Pulses',
  vegetables: 'Veggies',
  proteins: 'Dairy & Protein',
  spices_oils: 'Spices & Oils',
};

function computeIngredientCostInr(
  ingredient: RecipeIngredient,
  cityTier: CityTier,
  pantryItems: Record<string, PantryStockEntry>,
): number {
  if (!ingredient.stapleId) return 8;
  if (pantryItems[ingredient.stapleId]?.inStock) return 0;
  const staple = STAPLE_MAP.get(ingredient.stapleId);
  if (!staple) return 8;
  const unitPrice = getEstimatedPriceInr(staple, cityTier);
  return Math.max(1, Math.round((unitPrice * ingredient.gramsEstimate) / staple.gramsPerUnit));
}

function isNoNonVegDay(dayIndex: number, profile: MealPlannerProfileInput): boolean {
  if (dayIndex === 1 && profile.culturalRules.includes('no_nonveg_tue')) return true;
  if (dayIndex === 3 && profile.culturalRules.includes('no_nonveg_thu')) return true;
  return false;
}

function isRecipeAllowed(
  recipe: IndianRecipeTemplate,
  profile: MealPlannerProfileInput,
  dayIndex: number,
): boolean {
  const effectiveDiet =
    isNoNonVegDay(dayIndex, profile) && profile.dietType !== 'jain'
      ? 'veg'
      : profile.dietType;

  if (!recipe.dietTags.includes(effectiveDiet)) return false;

  if (
    (profile.dietType === 'jain' ||
      profile.culturalRules.includes('no_onion_garlic')) &&
    recipe.usesOnionGarlic
  ) {
    return false;
  }

  return recipe.appliancesUsed.every((req) => profile.appliances.includes(req));
}

function buildMemberPortions(
  recipe: IndianRecipeTemplate,
  members: MemberProfile[],
  profile: MealPlannerProfileInput,
  dayIndex: number,
): MemberPortion[] {
  const safeMembers = members.length > 0 ? members : [];
  const noNonVeg = isNoNonVegDay(dayIndex, profile);

  return safeMembers.map((member) => {
    const scale = Math.max(0.75, Math.min(1.4, member.targets.dailyCalories / 1900));
    const scaleLabel = scale >= 1.15 ? 'Large ' : scale <= 0.85 ? 'Light ' : '';
    const needsExtraProtein =
      member.goal === 'muscle_gain' || member.targets.dailyProteinG >= 85;

    let proteinAddon: string | undefined;
    if (needsExtraProtein && (recipe.slot === 'lunch' || recipe.slot === 'dinner')) {
      if (
        !noNonVeg &&
        (profile.dietType === 'eggetarian' || profile.dietType === 'non_veg')
      ) {
        proteinAddon = '+ 1 boiled egg';
      } else {
        proteinAddon = '+ 1 katori thick curd';
      }
    }

    return {
      memberId: member.id,
      memberName: member.name,
      portionText: `${scaleLabel}${recipe.basePortionUnit}`,
      proteinAddon,
      estimatedCalories: Math.round(recipe.macros.calories * scale),
      estimatedProteinG:
        Math.round(recipe.macros.proteinG * scale) + (proteinAddon ? 6 : 0),
    };
  });
}

function materializeRecipe(
  template: IndianRecipeTemplate,
  profile: MealPlannerProfileInput,
  dayIndex: number,
): RecipeDetail {
  const householdScale = Math.max(1, profile.members.length);
  const perServingCost = template.ingredients.reduce(
    (sum, ing) => sum + computeIngredientCostInr(ing, profile.cityTier, profile.pantryItems),
    0,
  );

  return {
    id: `${template.id}-d${dayIndex}`,
    title: template.title,
    slot: template.slot,
    emoji: template.emoji,
    prepTimeMins: template.prepTimeMins,
    appliancesUsed: template.appliancesUsed,
    dietTags: template.dietTags,
    usesOnionGarlic: template.usesOnionGarlic,
    estimatedCostInr: Math.max(0, Math.round(perServingCost * householdScale)),
    macros: template.macros,
    ingredients: template.ingredients,
    steps: template.steps,
    memberPortions: buildMemberPortions(template, profile.members, profile, dayIndex),
  };
}

function scoreCandidate(
  template: IndianRecipeTemplate,
  profile: MealPlannerProfileInput,
  dayIndex: number,
  targetSlotBudgetInr: number,
  recentlyUsedIds: Set<string>,
): number {
  let score = 0;

  // Strongly prioritize Use Soon perishables in Days 1-3
  for (const ing of template.ingredients) {
    if (!ing.stapleId) continue;
    const stock = profile.pantryItems[ing.stapleId];
    if (stock?.useSoon && dayIndex <= 2) {
      score += 40;
    } else if (stock?.inStock) {
      score += 12;
    }
  }

  // Penalize recently used recipes for variety across the week
  if (recentlyUsedIds.has(template.id)) {
    score -= 22;
  }

  // Budget lock preference
  const estimated = template.ingredients.reduce(
    (sum, ing) => sum + computeIngredientCostInr(ing, profile.cityTier, profile.pantryItems),
    0,
  );
  if (estimated <= targetSlotBudgetInr) {
    score += 15;
  } else {
    score -= (estimated - targetSlotBudgetInr) * 1.5;
  }

  return score;
}

function pickBestCandidate(
  slot: MealSlotType,
  profile: MealPlannerProfileInput,
  dayIndex: number,
  targetSlotBudgetInr: number,
  recentlyUsedIds: Set<string>,
): IndianRecipeTemplate {
  const slotRecipes = INDIAN_RECIPES.filter((r) => r.slot === slot);

  let eligible = slotRecipes.filter((r) => isRecipeAllowed(r, profile, dayIndex));

  // Graceful fallback if user selected very narrow appliances (e.g., microwave-only)
  if (eligible.length === 0) {
    eligible = slotRecipes.filter((r) => {
      const noNonVeg = isNoNonVegDay(dayIndex, profile);
      const effectiveDiet =
        noNonVeg && profile.dietType !== 'jain' ? 'veg' : profile.dietType;
      return r.dietTags.includes(effectiveDiet);
    });
  }

  if (eligible.length === 0) {
    eligible = slotRecipes;
  }

  const ranked = [...eligible].sort((a, b) => {
    const diff =
      scoreCandidate(b, profile, dayIndex, targetSlotBudgetInr, recentlyUsedIds) -
      scoreCandidate(a, profile, dayIndex, targetSlotBudgetInr, recentlyUsedIds);
    return diff;
  });

  // Deterministic tie-break rotation by dayIndex
  return ranked[0];
}

/**
 * Deterministic local budget-locked Indian meal plan generator (offline & no-key fallback).
 */
export function generateLocalMealPlan(profile: MealPlannerProfileInput): MealPlan {
  const weeklyBudgetInr =
    profile.planDuration === 'monthly'
      ? Math.max(400, Math.round(profile.budgetInr / 4.3))
      : profile.budgetInr;

  const targetPerDayInr = weeklyBudgetInr / 7;
  const slotRatios: Record<MealSlotType, number> = {
    breakfast: 0.22,
    lunch: 0.34,
    snack: 0.12,
    dinner: 0.32,
  };

  const recentlyUsed = new Set<string>();
  const days: DayPlan[] = [];

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const breakfastTpl = pickBestCandidate(
      'breakfast',
      profile,
      dayIndex,
      targetPerDayInr * slotRatios.breakfast,
      recentlyUsed,
    );
    recentlyUsed.add(breakfastTpl.id);

    const lunchTpl = pickBestCandidate(
      'lunch',
      profile,
      dayIndex,
      targetPerDayInr * slotRatios.lunch,
      recentlyUsed,
    );
    recentlyUsed.add(lunchTpl.id);

    const snackTpl = pickBestCandidate(
      'snack',
      profile,
      dayIndex,
      targetPerDayInr * slotRatios.snack,
      recentlyUsed,
    );
    recentlyUsed.add(snackTpl.id);

    const dinnerTpl = pickBestCandidate(
      'dinner',
      profile,
      dayIndex,
      targetPerDayInr * slotRatios.dinner,
      recentlyUsed,
    );
    recentlyUsed.add(dinnerTpl.id);

    const breakfast = materializeRecipe(breakfastTpl, profile, dayIndex);
    const lunch = materializeRecipe(lunchTpl, profile, dayIndex);
    const snack = materializeRecipe(snackTpl, profile, dayIndex);
    const dinner = materializeRecipe(dinnerTpl, profile, dayIndex);

    const totalDayInr =
      breakfast.estimatedCostInr +
      lunch.estimatedCostInr +
      snack.estimatedCostInr +
      dinner.estimatedCostInr;

    days.push({
      dayIndex,
      dayLabel: DAY_LABELS[dayIndex],
      isNoNonVegDay: isNoNonVegDay(dayIndex, profile),
      totalEstimatedInr: totalDayInr,
      meals: {
        breakfast: { slot: 'breakfast', recipe: breakfast },
        lunch: { slot: 'lunch', recipe: lunch },
        snack: { slot: 'snack', recipe: snack },
        dinner: { slot: 'dinner', recipe: dinner },
      },
    });
  }

  const totalEstimatedInr = days.reduce((sum, day) => sum + day.totalEstimatedInr, 0);

  return {
    id: `plan-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    source: 'local_fallback',
    planDuration: profile.planDuration,
    budgetInr: profile.budgetInr,
    cityTier: profile.cityTier,
    mode: profile.mode,
    totalEstimatedInr,
    days,
  };
}

/**
 * Generates a budget-locked meal plan via Supabase Edge Function (Gemini) when configured,
 * automatically falling back to the local Indian planner when offline or unconfigured.
 */
export async function generateMealPlan(
  profile: MealPlannerProfileInput,
): Promise<MealPlan> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  const isConfigured =
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl?.includes('your-project-ref');

  if (!isConfigured) {
    return generateLocalMealPlan(profile);
  }

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/generate-meal-plan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabaseAnonKey}`,
        apikey: supabaseAnonKey ?? '',
      },
      body: JSON.stringify(profile),
    });

    if (!response.ok) {
      return generateLocalMealPlan(profile);
    }

    const payload = (await response.json()) as {
      plan?: {
        totalEstimatedInr: number;
        days: {
          dayIndex: number;
          dayLabel: string;
          isNoNonVegDay: boolean;
          totalEstimatedInr: number;
          breakfast: RecipeDetail;
          lunch: RecipeDetail;
          snack: RecipeDetail;
          dinner: RecipeDetail;
        }[];
      };
    };

    if (!payload?.plan?.days?.length) {
      return generateLocalMealPlan(profile);
    }

    return {
      id: `plan-gemini-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      source: 'gemini_edge',
      planDuration: profile.planDuration,
      budgetInr: profile.budgetInr,
      cityTier: profile.cityTier,
      mode: profile.mode,
      totalEstimatedInr: payload.plan.totalEstimatedInr,
      days: payload.plan.days.map((d) => ({
        dayIndex: d.dayIndex,
        dayLabel: d.dayLabel,
        isNoNonVegDay: d.isNoNonVegDay,
        totalEstimatedInr: d.totalEstimatedInr,
        meals: {
          breakfast: { slot: 'breakfast', recipe: d.breakfast },
          lunch: { slot: 'lunch', recipe: d.lunch },
          snack: { slot: 'snack', recipe: d.snack },
          dinner: { slot: 'dinner', recipe: d.dinner },
        },
      })),
    };
  } catch {
    return generateLocalMealPlan(profile);
  }
}

function formatQuantityFromGrams(grams: number, staple?: IndianStaple): string {
  if (grams >= 1000) {
    const kg = Math.round((grams / 1000) * 10) / 10;
    return `${kg} kg`;
  }
  if (staple?.id === 'eggs') {
    const count = Math.max(2, Math.round(grams / 50));
    return `${count} eggs`;
  }
  return `${Math.round(grams)} g`;
}

/**
 * Aggregates ingredients across the meal plan, deducts in-stock pantry staples,
 * estimates ₹ cost by city tier, and groups items by Kirana aisle.
 */
export function buildSmartGroceryList(
  plan: MealPlan,
  pantryItems: Record<string, PantryStockEntry>,
  cityTier: CityTier,
): SmartGrocerySummary {
  const aggregated = new Map<
    string,
    { stapleId?: string; name: string; totalGrams: number }
  >();

  const householdScale = plan.mode === 'family' ? 2 : 1;

  for (const day of plan.days) {
    const slots: MealSlotType[] = ['breakfast', 'lunch', 'snack', 'dinner'];
    for (const slot of slots) {
      const recipe = day.meals[slot].recipe;
      if (recipe.ateOutside) continue;

      for (const ing of recipe.ingredients) {
        const key = ing.stapleId ?? ing.name.toLowerCase();
        const existing = aggregated.get(key);
        const addedGrams = ing.gramsEstimate * householdScale;
        if (existing) {
          existing.totalGrams += addedGrams;
        } else {
          aggregated.set(key, {
            stapleId: ing.stapleId,
            name: ing.name,
            totalGrams: addedGrams,
          });
        }
      }
    }
  }

  const items: GroceryItem[] = [];
  let totalEstimatedInr = 0;
  let pantrySavingsInr = 0;

  for (const [key, entry] of aggregated.entries()) {
    const staple = entry.stapleId ? STAPLE_MAP.get(entry.stapleId) : undefined;
    const stock = entry.stapleId ? pantryItems[entry.stapleId] : undefined;
    const deductedFromPantry = Boolean(stock?.inStock);

    const rawPriceInr = staple
      ? Math.max(
          5,
          Math.round(
            (getEstimatedPriceInr(staple, cityTier) * entry.totalGrams) /
              staple.gramsPerUnit,
          ),
        )
      : 20;

    const estimatedCostInr = deductedFromPantry ? 0 : rawPriceInr;
    if (deductedFromPantry) {
      pantrySavingsInr += rawPriceInr;
    } else {
      totalEstimatedInr += estimatedCostInr;
    }

    const aisle: GroceryAisle = staple
      ? CATEGORY_TO_AISLE[staple.category]
      : 'Spices & Oils';

    items.push({
      id: `groc-${key}`,
      stapleId: entry.stapleId,
      name: staple?.name ?? entry.name,
      category: aisle,
      quantity: formatQuantityFromGrams(entry.totalGrams, staple),
      estimatedCostInr,
      checked: deductedFromPantry,
      deductedFromPantry,
      useSoonPriority: Boolean(stock?.useSoon),
    });
  }

  const aisleOrder: Record<GroceryAisle, number> = {
    'Veggies': 1,
    'Dairy & Protein': 2,
    'Grains & Pulses': 3,
    'Spices & Oils': 4,
  };

  items.sort((a, b) => {
    if (a.deductedFromPantry !== b.deductedFromPantry) {
      return a.deductedFromPantry ? 1 : -1;
    }
    return aisleOrder[a.category] - aisleOrder[b.category];
  });

  const weeklyTarget =
    plan.planDuration === 'monthly'
      ? Math.round(plan.budgetInr / 4.3)
      : plan.budgetInr;

  return {
    items,
    totalEstimatedInr,
    pantrySavingsInr,
    budgetInr: weeklyTarget,
    withinBudget: totalEstimatedInr <= weeklyTarget,
  };
}

/**
 * Returns an equal-budget, equal-macro alternative Indian dish for the same meal slot.
 */
export function swapMealOption(
  currentMeal: RecipeDetail,
  profile: MealPlannerProfileInput,
  dayIndex: number,
): RecipeDetail {
  const baseId = currentMeal.id.replace(/-d\d+$/, '');
  const slotCandidates = INDIAN_RECIPES.filter(
    (r) => r.slot === currentMeal.slot && r.id !== baseId,
  );

  const allowed = slotCandidates.filter((r) => isRecipeAllowed(r, profile, dayIndex));
  const pool = allowed.length > 0 ? allowed : slotCandidates;

  if (pool.length === 0) {
    return currentMeal;
  }

  // Pick closest calorie & cost match
  const best = [...pool].sort((a, b) => {
    const matA = materializeRecipe(a, profile, dayIndex);
    const matB = materializeRecipe(b, profile, dayIndex);
    const diffA =
      Math.abs(matA.macros.calories - currentMeal.macros.calories) +
      Math.abs(matA.estimatedCostInr - currentMeal.estimatedCostInr) * 3;
    const diffB =
      Math.abs(matB.macros.calories - currentMeal.macros.calories) +
      Math.abs(matB.estimatedCostInr - currentMeal.estimatedCostInr) * 3;
    return diffA - diffB;
  })[0];

  return materializeRecipe(best, profile, dayIndex);
}
