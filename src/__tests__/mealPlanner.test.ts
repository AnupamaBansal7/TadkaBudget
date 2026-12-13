import {
  buildSmartGroceryList,
  generateLocalMealPlan,
  generateMealPlan,
  swapMealOption,
} from '@/services/mealPlannerService';
import { useMealPlanStore } from '@/store/useMealPlanStore';
import { buildMemberProfile, useOnboardingStore } from '@/store/useOnboardingStore';
import { MealPlannerProfileInput } from '@/types/mealPlan';

const mockStorage = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStorage.delete(key);
    }),
  },
}));

function makeTestProfile(
  overrides: Partial<MealPlannerProfileInput> = {},
): MealPlannerProfileInput {
  return {
    planDuration: 'weekly',
    budgetInr: 1500,
    cityTier: 'metro',
    dietType: 'veg',
    culturalRules: [],
    appliances: ['gas_stove', 'pressure_cooker', 'induction', 'mixer_grinder'],
    pantryItems: {
      'toor-dal': { inStock: true, useSoon: false },
      'wheat-atta': { inStock: true, useSoon: false },
      'daily-rice': { inStock: true, useSoon: false },
      'turmeric-powder': { inStock: true, useSoon: false },
    },
    mode: 'individual',
    members: [
      buildMemberProfile({
        id: 'm1',
        name: 'Ananya',
        age: 26,
        gender: 'female',
        heightCm: 162,
        weightKg: 58,
        activityLevel: 'moderate',
        goal: 'maintenance',
      }),
    ],
    ...overrides,
  };
}

describe('mealPlannerService & useMealPlanStore', () => {
  beforeEach(() => {
    mockStorage.clear();
    useOnboardingStore.getState().resetAll();
    useMealPlanStore.getState().clearPlan();
  });

  it('generates a 7-day local fallback plan respecting appliances, diet, and cultural rules', async () => {
    const profile = makeTestProfile({
      dietType: 'jain',
      culturalRules: ['no_onion_garlic'],
      appliances: ['induction', 'kettle'],
      pantryItems: {
        'palak': { inStock: true, useSoon: true },
        'paneer': { inStock: true, useSoon: true },
        'poha': { inStock: true, useSoon: false },
      },
    });

    const plan = await generateMealPlan(profile);
    expect(plan.source).toBe('local_fallback');
    expect(plan.days).toHaveLength(7);

    for (const day of plan.days) {
      const slots = [
        day.meals.breakfast.recipe,
        day.meals.lunch.recipe,
        day.meals.snack.recipe,
        day.meals.dinner.recipe,
      ];
      for (const recipe of slots) {
        expect(recipe.dietTags).toContain('jain');
        expect(recipe.usesOnionGarlic).toBe(false);
        for (const req of recipe.appliancesUsed) {
          expect(profile.appliances).toContain(req);
        }
      }
    }
  });

  it('enforces no_nonveg_tue and no_nonveg_thu for non-veg profiles', () => {
    const profile = makeTestProfile({
      dietType: 'non_veg',
      culturalRules: ['no_nonveg_tue', 'no_nonveg_thu'],
      appliances: ['gas_stove', 'pressure_cooker', 'kettle', 'induction'],
    });

    const plan = generateLocalMealPlan(profile);
    expect(plan.days[1].isNoNonVegDay).toBe(true);
    expect(plan.days[3].isNoNonVegDay).toBe(true);
    expect(plan.days[1].meals.lunch.recipe.dietTags).toContain('veg');
    expect(plan.days[3].meals.dinner.recipe.dietTags).toContain('veg');
  });

  it('builds family-mode shared portions with protein add-ons', () => {
    const profile = makeTestProfile({
      mode: 'family',
      dietType: 'eggetarian',
      members: [
        buildMemberProfile({
          id: 'm1',
          name: 'Ananya',
          age: 26,
          gender: 'female',
          heightCm: 162,
          weightKg: 58,
          activityLevel: 'light',
          goal: 'fat_loss',
        }),
        buildMemberProfile({
          id: 'm2',
          name: 'Rohan',
          age: 29,
          gender: 'male',
          heightCm: 178,
          weightKg: 76,
          activityLevel: 'active',
          goal: 'muscle_gain',
        }),
      ],
    });

    const plan = generateLocalMealPlan(profile);
    const lunch = plan.days[0].meals.lunch.recipe;
    expect(lunch.memberPortions).toHaveLength(2);
    expect(lunch.memberPortions[1].proteinAddon).toBeDefined();
  });

  it('deducts in-stock pantry items and computes accurate grocery budget math', () => {
    const profile = makeTestProfile({
      budgetInr: 2000,
      pantryItems: {
        'toor-dal': { inStock: true, useSoon: false },
        'wheat-atta': { inStock: true, useSoon: false },
        'daily-rice': { inStock: true, useSoon: false },
      },
    });

    const plan = generateLocalMealPlan(profile);
    const summary = buildSmartGroceryList(plan, profile.pantryItems, profile.cityTier);

    expect(summary.items.length).toBeGreaterThan(0);
    expect(summary.pantrySavingsInr).toBeGreaterThan(0);
    expect(summary.budgetInr).toBe(2000);

    const deductedItems = summary.items.filter((i) => i.deductedFromPantry);
    expect(deductedItems.length).toBeGreaterThan(0);
    for (const item of deductedItems) {
      expect(item.estimatedCostInr).toBe(0);
      expect(item.checked).toBe(true);
    }

    const nonDeductedSum = summary.items
      .filter((i) => !i.deductedFromPantry)
      .reduce((sum, i) => sum + i.estimatedCostInr, 0);
    expect(summary.totalEstimatedInr).toBe(nonDeductedSum);
  });

  it('swaps a meal for an alternative in the same slot', () => {
    const profile = makeTestProfile();
    const plan = generateLocalMealPlan(profile);
    const currentLunch = plan.days[0].meals.lunch.recipe;
    const swapped = swapMealOption(currentLunch, profile, 0);

    expect(swapped.slot).toBe('lunch');
    expect(swapped.id).not.toBe(currentLunch.id);
  });

  it('runs generatePlan, swapMeal, markAteOutside, and toggleGroceryItem via Zustand store', async () => {
    await useMealPlanStore.getState().generatePlan();
    const state = useMealPlanStore.getState();
    expect(state.activePlan).not.toBeNull();
    expect(state.groceryList).not.toBeNull();

    const firstLunchId = state.activePlan!.days[0].meals.lunch.recipe.id;
    state.swapMeal(0, 'lunch');
    expect(useMealPlanStore.getState().activePlan!.days[0].meals.lunch.recipe.id).not.toBe(
      firstLunchId,
    );

    useMealPlanStore.getState().markAteOutside(0, 'dinner');
    const updatedDay = useMealPlanStore.getState().activePlan!.days[0];
    expect(updatedDay.meals.dinner.recipe.ateOutside).toBe(true);
    expect(updatedDay.dayNote).toContain('Ate outside');

    const firstBuyItem = useMealPlanStore
      .getState()
      .groceryList!.items.find((item) => !item.deductedFromPantry);
    expect(firstBuyItem).toBeDefined();
    if (firstBuyItem) {
      const before = firstBuyItem.checked;
      useMealPlanStore.getState().toggleGroceryItem(firstBuyItem.id);
      const afterItem = useMealPlanStore
        .getState()
        .groceryList!.items.find((item) => item.id === firstBuyItem.id);
      expect(afterItem?.checked).toBe(!before);
    }
  });
});
