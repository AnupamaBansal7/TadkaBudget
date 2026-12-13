import {
  ApplianceId,
  CulturalRule,
  DietType,
  PlanDuration,
} from '@/constants/kitchenOptions';
import { CityTier } from '@/data/indianStaples';
import {
  HouseholdMode,
  MemberProfile,
  PantryStockEntry,
} from '@/store/useOnboardingStore';

export type MealSlotType = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export type GroceryAisle =
  | 'Grains & Pulses'
  | 'Veggies'
  | 'Dairy & Protein'
  | 'Spices & Oils';

export interface RecipeIngredient {
  stapleId?: string;
  name: string;
  quantityText: string;
  gramsEstimate: number;
}

export interface MemberPortion {
  memberId: string;
  memberName: string;
  portionText: string;
  proteinAddon?: string;
  estimatedCalories: number;
  estimatedProteinG: number;
}

export interface RecipeMacros {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface RecipeDetail {
  id: string;
  title: string;
  slot: MealSlotType;
  emoji: string;
  prepTimeMins: number;
  appliancesUsed: ApplianceId[];
  dietTags: DietType[];
  usesOnionGarlic: boolean;
  estimatedCostInr: number;
  macros: RecipeMacros;
  ingredients: RecipeIngredient[];
  steps: string[];
  memberPortions: MemberPortion[];
  ateOutside?: boolean;
  ateOutsideNote?: string;
}

export interface MealSlot {
  slot: MealSlotType;
  recipe: RecipeDetail;
}

export interface DayPlan {
  dayIndex: number;
  dayLabel: string;
  isNoNonVegDay: boolean;
  totalEstimatedInr: number;
  meals: Record<MealSlotType, MealSlot>;
  dayNote?: string;
}

export interface GroceryItem {
  id: string;
  stapleId?: string;
  name: string;
  category: GroceryAisle;
  quantity: string;
  estimatedCostInr: number;
  checked: boolean;
  deductedFromPantry: boolean;
  useSoonPriority?: boolean;
}

export interface SmartGrocerySummary {
  items: GroceryItem[];
  totalEstimatedInr: number;
  pantrySavingsInr: number;
  budgetInr: number;
  withinBudget: boolean;
}

export interface MealPlan {
  id: string;
  generatedAt: string;
  source: 'gemini_edge' | 'local_fallback';
  planDuration: PlanDuration;
  budgetInr: number;
  cityTier: CityTier;
  mode: HouseholdMode;
  totalEstimatedInr: number;
  days: DayPlan[];
}

export interface MealPlannerProfileInput {
  planDuration: PlanDuration;
  budgetInr: number;
  cityTier: CityTier;
  dietType: DietType;
  culturalRules: CulturalRule[];
  appliances: ApplianceId[];
  pantryItems: Record<string, PantryStockEntry>;
  mode: HouseholdMode;
  members: MemberProfile[];
}
