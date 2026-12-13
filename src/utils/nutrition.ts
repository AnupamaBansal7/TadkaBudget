export type Gender = 'female' | 'male' | 'other';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type NutritionGoal = 'fat_loss' | 'maintenance' | 'muscle_gain';

export type BmiCategory = 'Underweight' | 'Healthy' | 'Overweight' | 'Obese';

export interface NutritionProfileInput {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
}

export interface DailyNutritionTargets {
  bmi: number;
  bmiCategory: BmiCategory;
  bmr: number;
  tdee: number;
  dailyCalories: number;
  dailyProteinG: number;
  dailyCarbsG: number;
  dailyFatG: number;
}

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_CALORIE_DELTA: Record<NutritionGoal, number> = {
  fat_loss: -400,
  maintenance: 0,
  muscle_gain: 300,
};

const PROTEIN_G_PER_KG: Record<NutritionGoal, number> = {
  fat_loss: 1.4,
  maintenance: 1.1,
  muscle_gain: 1.6,
};

function assertPositiveFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number`);
  }
}

/**
 * Calculates Body Mass Index (kg / m^2) rounded to 1 decimal place.
 */
export function calculateBmi(weightKg: number, heightCm: number): number {
  assertPositiveFinite(weightKg, 'weightKg');
  assertPositiveFinite(heightCm, 'heightCm');
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

/**
 * Calculates Basal Metabolic Rate using the Mifflin-St Jeor equation.
 */
export function calculateBmr(
  input: Pick<NutritionProfileInput, 'age' | 'gender' | 'heightCm' | 'weightKg'>,
): number {
  assertPositiveFinite(input.age, 'age');
  assertPositiveFinite(input.heightCm, 'heightCm');
  assertPositiveFinite(input.weightKg, 'weightKg');

  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  const genderOffset =
    input.gender === 'male' ? 5 : input.gender === 'female' ? -161 : -78;

  return Math.round(base + genderOffset);
}

/**
 * Calculates Total Daily Energy Expenditure (TDEE) from BMR and activity level.
 */
export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  assertPositiveFinite(bmr, 'bmr');
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

/**
 * Computes full BMI, BMR, TDEE, and daily macro targets in grams.
 * Estimates only; not medical advice.
 */
export function calculateDailyMacroTargets(
  input: NutritionProfileInput,
): DailyNutritionTargets {
  const bmi = calculateBmi(input.weightKg, input.heightCm);
  const bmiCategory = getBmiCategory(bmi);
  const bmr = calculateBmr(input);
  const tdee = calculateTdee(bmr, input.activityLevel);

  const minSafeCalories = input.age >= 18 ? 1200 : 1000;
  const dailyCalories = Math.max(
    minSafeCalories,
    Math.round(tdee + GOAL_CALORIE_DELTA[input.goal]),
  );

  const rawProteinG = Math.round(input.weightKg * PROTEIN_G_PER_KG[input.goal]);
  const maxProteinG = Math.floor((dailyCalories * 0.4) / 4);
  const dailyProteinG = Math.min(rawProteinG, maxProteinG);

  const dailyFatG = Math.round((dailyCalories * 0.25) / 9);
  const remainingCalories = Math.max(0, dailyCalories - dailyProteinG * 4 - dailyFatG * 9);
  const dailyCarbsG = Math.round(remainingCalories / 4);

  return {
    bmi,
    bmiCategory,
    bmr,
    tdee,
    dailyCalories,
    dailyProteinG,
    dailyCarbsG,
    dailyFatG,
  };
}

export function calculateHouseholdSummary(members: NutritionProfileInput[]): {
  perMember: DailyNutritionTargets[];
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
} {
  const perMember = members.map(calculateDailyMacroTargets);
  return {
    perMember,
    totalCalories: perMember.reduce((sum, m) => sum + m.dailyCalories, 0),
    totalProteinG: perMember.reduce((sum, m) => sum + m.dailyProteinG, 0),
    totalCarbsG: perMember.reduce((sum, m) => sum + m.dailyCarbsG, 0),
    totalFatG: perMember.reduce((sum, m) => sum + m.dailyFatG, 0),
  };
}
