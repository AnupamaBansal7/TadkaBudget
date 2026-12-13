import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  buildSmartGroceryList,
  generateMealPlan,
  swapMealOption,
} from '@/services/mealPlannerService';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import {
  DayPlan,
  MealPlan,
  MealPlannerProfileInput,
  MealSlotType,
  SmartGrocerySummary,
} from '@/types/mealPlan';

export interface MealPlanState {
  activePlan: MealPlan | null;
  groceryList: SmartGrocerySummary | null;
  isGenerating: boolean;
  error: string | null;

  generatePlan: () => Promise<void>;
  swapMeal: (dayIndex: number, slot: MealSlotType) => void;
  markAteOutside: (dayIndex: number, slot: MealSlotType) => void;
  toggleGroceryItem: (itemId: string) => void;
  clearPlan: () => void;
}

function getProfileFromOnboarding(): MealPlannerProfileInput {
  const s = useOnboardingStore.getState();
  return {
    planDuration: s.planDuration,
    budgetInr: s.budgetInr,
    cityTier: s.cityTier,
    dietType: s.dietType,
    culturalRules: s.culturalRules,
    appliances: s.appliances,
    pantryItems: s.pantryItems,
    mode: s.mode,
    members: s.members,
  };
}

function recalculateDayCost(day: DayPlan): number {
  return (
    day.meals.breakfast.recipe.estimatedCostInr +
    day.meals.lunch.recipe.estimatedCostInr +
    day.meals.snack.recipe.estimatedCostInr +
    day.meals.dinner.recipe.estimatedCostInr
  );
}

function mergeGroceryChecks(
  nextSummary: SmartGrocerySummary,
  previousSummary: SmartGrocerySummary | null,
): SmartGrocerySummary {
  if (!previousSummary) return nextSummary;
  const checkedMap = new Map(
    previousSummary.items.map((item) => [item.id, item.checked]),
  );

  return {
    ...nextSummary,
    items: nextSummary.items.map((item) => ({
      ...item,
      checked: item.deductedFromPantry
        ? true
        : (checkedMap.get(item.id) ?? item.checked),
    })),
  };
}

export const useMealPlanStore = create<MealPlanState>()(
  persist(
    (set, get) => ({
      activePlan: null,
      groceryList: null,
      isGenerating: false,
      error: null,

      generatePlan: async () => {
        set({ isGenerating: true, error: null });
        try {
          const profile = getProfileFromOnboarding();
          const plan = await generateMealPlan(profile);
          const groceryList = buildSmartGroceryList(
            plan,
            profile.pantryItems,
            profile.cityTier,
          );
          set({ activePlan: plan, groceryList, isGenerating: false, error: null });
        } catch (err) {
          set({
            isGenerating: false,
            error:
              err instanceof Error ? err.message : 'Could not generate meal plan',
          });
        }
      },

      swapMeal: (dayIndex, slot) => {
        const { activePlan, groceryList } = get();
        if (!activePlan) return;

        const profile = getProfileFromOnboarding();
        const updatedDays = activePlan.days.map((day) => {
          if (day.dayIndex !== dayIndex) return day;
          const currentRecipe = day.meals[slot].recipe;
          const swapped = swapMealOption(currentRecipe, profile, dayIndex);
          const nextDay: DayPlan = {
            ...day,
            meals: {
              ...day.meals,
              [slot]: { slot, recipe: swapped },
            },
          };
          return {
            ...nextDay,
            totalEstimatedInr: recalculateDayCost(nextDay),
          };
        });

        const updatedPlan: MealPlan = {
          ...activePlan,
          days: updatedDays,
          totalEstimatedInr: updatedDays.reduce(
            (sum, d) => sum + d.totalEstimatedInr,
            0,
          ),
        };

        const nextGrocery = mergeGroceryChecks(
          buildSmartGroceryList(updatedPlan, profile.pantryItems, profile.cityTier),
          groceryList,
        );

        set({ activePlan: updatedPlan, groceryList: nextGrocery });
      },

      markAteOutside: (dayIndex, slot) => {
        const { activePlan, groceryList } = get();
        if (!activePlan) return;

        const profile = getProfileFromOnboarding();
        const updatedDays = activePlan.days.map((day) => {
          if (day.dayIndex !== dayIndex) return day;
          const currentRecipe = day.meals[slot].recipe;
          const nextAteOutside = !currentRecipe.ateOutside;

          const nextDay: DayPlan = {
            ...day,
            dayNote: nextAteOutside
              ? `Ate outside for ${slot} — keep remaining meals light & hydrated; your streak stays safe!`
              : undefined,
            meals: {
              ...day.meals,
              [slot]: {
                slot,
                recipe: {
                  ...currentRecipe,
                  ateOutside: nextAteOutside,
                  ateOutsideNote: nextAteOutside
                    ? 'Marked as Ate Outside (streak preserved)'
                    : undefined,
                },
              },
            },
          };

          return nextDay;
        });

        const updatedPlan: MealPlan = {
          ...activePlan,
          days: updatedDays,
        };

        const nextGrocery = mergeGroceryChecks(
          buildSmartGroceryList(updatedPlan, profile.pantryItems, profile.cityTier),
          groceryList,
        );

        set({ activePlan: updatedPlan, groceryList: nextGrocery });
      },

      toggleGroceryItem: (itemId) => {
        const { groceryList } = get();
        if (!groceryList) return;

        set({
          groceryList: {
            ...groceryList,
            items: groceryList.items.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        });
      },

      clearPlan: () => set({ activePlan: null, groceryList: null, error: null }),
    }),
    {
      name: 'tadkabudget-meal-plan-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        activePlan: state.activePlan,
        groceryList: state.groceryList,
      }),
    },
  ),
);
