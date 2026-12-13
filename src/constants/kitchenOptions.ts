import { CityTier } from '@/data/indianStaples';
import { ActivityLevel, Gender, NutritionGoal } from '@/utils/nutrition';

export type PlanDuration = 'weekly' | 'monthly';
export type DietType = 'veg' | 'eggetarian' | 'non_veg' | 'jain';
export type CulturalRule =
  | 'no_nonveg_tue'
  | 'no_nonveg_thu'
  | 'ekadashi_fasting'
  | 'no_onion_garlic';

export type ApplianceId =
  | 'gas_stove'
  | 'induction'
  | 'pressure_cooker'
  | 'mixer_grinder'
  | 'microwave'
  | 'air_fryer'
  | 'kettle';

export const BUDGET_PRESETS: Record<PlanDuration, number[]> = {
  weekly: [800, 1200, 1500, 2200, 3000],
  monthly: [3200, 4800, 6000, 9000, 12000],
};

export const CITY_TIER_OPTIONS: {
  id: CityTier;
  label: string;
  emoji: string;
  hint: string;
}[] = [
  { id: 'metro', label: 'Metro', emoji: '🏙️', hint: 'Mumbai, Delhi, Bengaluru (+15%)' },
  { id: 'tier2', label: 'Tier-2', emoji: '🏡', hint: 'Pune, Jaipur, Lucknow (Avg)' },
  { id: 'town', label: 'Town', emoji: '🌾', hint: 'Mandi & local markets (-12%)' },
];

export const APPLIANCE_OPTIONS: {
  id: ApplianceId;
  label: string;
  emoji: string;
}[] = [
  { id: 'gas_stove', label: 'Gas Stove', emoji: '🔥' },
  { id: 'induction', label: 'Induction', emoji: '⚡' },
  { id: 'pressure_cooker', label: 'Pressure Cooker', emoji: '🍲' },
  { id: 'mixer_grinder', label: 'Mixer/Grinder', emoji: '🌀' },
  { id: 'microwave', label: 'Microwave', emoji: '📻' },
  { id: 'air_fryer', label: 'Air Fryer', emoji: '🍟' },
  { id: 'kettle', label: 'Electric Kettle', emoji: '🫖' },
];

export const DIET_OPTIONS: {
  id: DietType;
  label: string;
  emoji: string;
  subtitle: string;
}[] = [
  { id: 'veg', label: 'Pure Veg', emoji: '🥗', subtitle: 'Dal, paneer, dairy & veggies' },
  { id: 'eggetarian', label: 'Eggetarian', emoji: '🥚', subtitle: 'Veg + affordable egg protein' },
  { id: 'non_veg', label: 'Non-Veg', emoji: '🍗', subtitle: 'Includes chicken & fish' },
  { id: 'jain', label: 'Jain', emoji: '🙏', subtitle: 'No onion, garlic, or root veggies' },
];

export const CULTURAL_RULE_OPTIONS: {
  id: CulturalRule;
  label: string;
  emoji: string;
}[] = [
  { id: 'no_nonveg_tue', label: 'No Non-Veg on Tuesday', emoji: '🗓️' },
  { id: 'no_nonveg_thu', label: 'No Non-Veg on Thursday', emoji: '🪔' },
  { id: 'ekadashi_fasting', label: 'Ekadashi Light/Fasting', emoji: '🌙' },
  { id: 'no_onion_garlic', label: 'No Onion & Garlic', emoji: '🚫' },
];

export const GENDER_OPTIONS: { id: Gender; label: string; emoji: string }[] = [
  { id: 'female', label: 'Female', emoji: '👩' },
  { id: 'male', label: 'Male', emoji: '👨' },
  { id: 'other', label: 'Other', emoji: '🧑' },
];

export const ACTIVITY_OPTIONS: {
  id: ActivityLevel;
  label: string;
  emoji: string;
  hint: string;
}[] = [
  { id: 'sedentary', label: 'Desk / Light', emoji: '🪑', hint: 'Little exercise' },
  { id: 'light', label: 'Walking 2-3x', emoji: '🚶', hint: 'Light activity' },
  { id: 'moderate', label: 'Active 3-5x', emoji: '🏃', hint: 'Moderate workouts' },
  { id: 'active', label: 'Daily Training', emoji: '🏋️', hint: 'Hard workouts' },
  { id: 'very_active', label: 'Physical Job', emoji: '⚡', hint: 'High daily burn' },
];

export const GOAL_OPTIONS: {
  id: NutritionGoal;
  label: string;
  emoji: string;
}[] = [
  { id: 'fat_loss', label: 'Fat Loss', emoji: '🍃' },
  { id: 'maintenance', label: 'Maintenance', emoji: '⚖️' },
  { id: 'muscle_gain', label: 'Muscle Gain', emoji: '💪' },
];
