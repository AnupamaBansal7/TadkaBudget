import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  ApplianceId,
  CulturalRule,
  DietType,
  PlanDuration,
} from '@/constants/kitchenOptions';
import { CityTier } from '@/data/indianStaples';
import {
  ActivityLevel,
  calculateDailyMacroTargets,
  DailyNutritionTargets,
  Gender,
  NutritionGoal,
} from '@/utils/nutrition';

export interface PantryStockEntry {
  inStock: boolean;
  useSoon: boolean;
}

export interface MemberInput {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
}

export interface MemberProfile extends MemberInput {
  targets: DailyNutritionTargets;
}

export type HouseholdMode = 'individual' | 'family';

export interface OnboardingState {
  hasHydrated: boolean;
  hasCompletedOnboarding: boolean;
  planDuration: PlanDuration;
  budgetInr: number;
  cityTier: CityTier;
  dietType: DietType;
  culturalRules: CulturalRule[];
  appliances: ApplianceId[];
  pantryItems: Record<string, PantryStockEntry>;
  mode: HouseholdMode;
  members: MemberProfile[];

  setHasHydrated: (hydrated: boolean) => void;
  setPlanDuration: (duration: PlanDuration) => void;
  setBudgetInr: (budgetInr: number) => void;
  setCityTier: (tier: CityTier) => void;
  setDietType: (dietType: DietType) => void;
  toggleCulturalRule: (rule: CulturalRule) => void;
  toggleAppliance: (appliance: ApplianceId) => void;
  togglePantryItem: (stapleId: string) => void;
  togglePantryUseSoon: (stapleId: string) => void;
  seedStarterPantry: () => void;
  setMode: (mode: HouseholdMode) => void;
  addMember: (partial?: Partial<Omit<MemberInput, 'id'>>) => void;
  updateMember: (id: string, patch: Partial<Omit<MemberInput, 'id'>>) => void;
  removeMember: (id: string) => void;
  completeOnboarding: () => void;
  redoOnboarding: () => void;
  resetAll: () => void;
}

const DEFAULT_PANTRY: Record<string, PantryStockEntry> = {
  'toor-dal': { inStock: true, useSoon: false },
  'wheat-atta': { inStock: true, useSoon: false },
  'daily-rice': { inStock: true, useSoon: false },
  'turmeric-powder': { inStock: true, useSoon: false },
  'cumin-seeds': { inStock: true, useSoon: false },
  'mustard-oil': { inStock: true, useSoon: false },
};

function sanitizePositive(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function buildMemberProfile(input: MemberInput): MemberProfile {
  const safeInput: MemberInput = {
    id: input.id,
    name: input.name.trim() || 'Kitchen Member',
    age: Math.round(sanitizePositive(input.age, 26, 2, 120)),
    gender: input.gender,
    heightCm: Math.round(sanitizePositive(input.heightCm, 165, 60, 240)),
    weightKg: Math.round(sanitizePositive(input.weightKg, 62, 10, 250) * 10) / 10,
    activityLevel: input.activityLevel,
    goal: input.goal,
  };

  return {
    ...safeInput,
    targets: calculateDailyMacroTargets({
      age: safeInput.age,
      gender: safeInput.gender,
      heightCm: safeInput.heightCm,
      weightKg: safeInput.weightKg,
      activityLevel: safeInput.activityLevel,
      goal: safeInput.goal,
    }),
  };
}

function createDefaultMember(index = 1): MemberProfile {
  return buildMemberProfile({
    id: `member-${index}-${Date.now()}`,
    name: index === 1 ? 'Me' : `Family Member ${index}`,
    age: 26,
    gender: 'female',
    heightCm: 162,
    weightKg: 58,
    activityLevel: 'moderate',
    goal: 'maintenance',
  });
}

const INITIAL_DATA = {
  hasCompletedOnboarding: false,
  planDuration: 'weekly' as PlanDuration,
  budgetInr: 1500,
  cityTier: 'metro' as CityTier,
  dietType: 'veg' as DietType,
  culturalRules: [] as CulturalRule[],
  appliances: ['gas_stove', 'pressure_cooker'] as ApplianceId[],
  pantryItems: DEFAULT_PANTRY,
  mode: 'individual' as HouseholdMode,
  members: [
    buildMemberProfile({
      id: 'member-primary',
      name: 'Me',
      age: 26,
      gender: 'female',
      heightCm: 162,
      weightKg: 58,
      activityLevel: 'moderate',
      goal: 'maintenance',
    }),
  ],
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      ...INITIAL_DATA,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      setPlanDuration: (planDuration) =>
        set((state) => {
          if (state.planDuration === planDuration) return state;
          const scaledBudget =
            planDuration === 'monthly'
              ? Math.round(state.budgetInr * 4)
              : Math.max(300, Math.round(state.budgetInr / 4));
          return { planDuration, budgetInr: scaledBudget };
        }),

      setBudgetInr: (budgetInr) =>
        set({
          budgetInr: Math.round(sanitizePositive(budgetInr, 1500, 200, 100000)),
        }),

      setCityTier: (cityTier) => set({ cityTier }),

      setDietType: (dietType) =>
        set((state) => {
          const nextRules =
            dietType === 'jain' && !state.culturalRules.includes('no_onion_garlic')
              ? [...state.culturalRules, 'no_onion_garlic' as CulturalRule]
              : state.culturalRules;
          return { dietType, culturalRules: nextRules };
        }),

      toggleCulturalRule: (rule) =>
        set((state) => ({
          culturalRules: state.culturalRules.includes(rule)
            ? state.culturalRules.filter((item) => item !== rule)
            : [...state.culturalRules, rule],
        })),

      toggleAppliance: (appliance) =>
        set((state) => {
          const exists = state.appliances.includes(appliance);
          if (exists && state.appliances.length === 1) {
            return state;
          }
          return {
            appliances: exists
              ? state.appliances.filter((item) => item !== appliance)
              : [...state.appliances, appliance],
          };
        }),

      togglePantryItem: (stapleId) =>
        set((state) => {
          const current = state.pantryItems[stapleId];
          const nextInStock = !(current?.inStock ?? false);
          if (!nextInStock) {
            const copy = { ...state.pantryItems };
            delete copy[stapleId];
            return { pantryItems: copy };
          }
          return {
            pantryItems: {
              ...state.pantryItems,
              [stapleId]: { inStock: true, useSoon: false },
            },
          };
        }),

      togglePantryUseSoon: (stapleId) =>
        set((state) => {
          const current = state.pantryItems[stapleId];
          return {
            pantryItems: {
              ...state.pantryItems,
              [stapleId]: {
                inStock: true,
                useSoon: !(current?.useSoon ?? false),
              },
            },
          };
        }),

      seedStarterPantry: () =>
        set((state) => ({
          pantryItems: {
            ...DEFAULT_PANTRY,
            ...state.pantryItems,
          },
        })),

      setMode: (mode) =>
        set((state) => {
          if (mode === 'individual') {
            return {
              mode,
              members: [state.members[0] ?? createDefaultMember(1)],
            };
          }
          return { mode };
        }),

      addMember: (partial) =>
        set((state) => {
          const nextIndex = state.members.length + 1;
          const member = buildMemberProfile({
            id: `member-${nextIndex}-${Date.now()}`,
            name: partial?.name ?? `Family Member ${nextIndex}`,
            age: partial?.age ?? 28,
            gender: partial?.gender ?? 'male',
            heightCm: partial?.heightCm ?? 170,
            weightKg: partial?.weightKg ?? 66,
            activityLevel: partial?.activityLevel ?? 'moderate',
            goal: partial?.goal ?? 'maintenance',
          });
          return { members: [...state.members, member] };
        }),

      updateMember: (id, patch) =>
        set((state) => ({
          members: state.members.map((member) => {
            if (member.id !== id) return member;
            return buildMemberProfile({
              id: member.id,
              name: patch.name ?? member.name,
              age: patch.age ?? member.age,
              gender: patch.gender ?? member.gender,
              heightCm: patch.heightCm ?? member.heightCm,
              weightKg: patch.weightKg ?? member.weightKg,
              activityLevel: patch.activityLevel ?? member.activityLevel,
              goal: patch.goal ?? member.goal,
            });
          }),
        })),

      removeMember: (id) =>
        set((state) => {
          if (state.members.length <= 1) return state;
          return {
            members: state.members.filter((member) => member.id !== id),
          };
        }),

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      redoOnboarding: () => set({ hasCompletedOnboarding: false }),

      resetAll: () => set({ ...INITIAL_DATA }),
    }),
    {
      name: 'tadkabudget-onboarding-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        planDuration: state.planDuration,
        budgetInr: state.budgetInr,
        cityTier: state.cityTier,
        dietType: state.dietType,
        culturalRules: state.culturalRules,
        appliances: state.appliances,
        pantryItems: state.pantryItems,
        mode: state.mode,
        members: state.members,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
