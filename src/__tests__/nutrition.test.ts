import {
  calculateBmi,
  calculateBmr,
  calculateDailyMacroTargets,
  calculateHouseholdSummary,
  calculateTdee,
  getBmiCategory,
} from '@/utils/nutrition';

describe('nutrition utilities', () => {
  it('calculates BMI and category accurately', () => {
    const bmi = calculateBmi(68, 170);
    expect(bmi).toBe(23.5);
    expect(getBmiCategory(bmi)).toBe('Healthy');

    expect(getBmiCategory(17.9)).toBe('Underweight');
    expect(getBmiCategory(26.4)).toBe('Overweight');
    expect(getBmiCategory(31.2)).toBe('Obese');
  });

  it('computes Mifflin-St Jeor BMR for male, female, and other', () => {
    const maleBmr = calculateBmr({ age: 28, gender: 'male', heightCm: 175, weightKg: 70 });
    const femaleBmr = calculateBmr({ age: 28, gender: 'female', heightCm: 162, weightKg: 58 });
    const otherBmr = calculateBmr({ age: 28, gender: 'other', heightCm: 168, weightKg: 64 });

    expect(maleBmr).toBe(1659);
    expect(femaleBmr).toBe(1292);
    expect(otherBmr).toBe(1472);
  });

  it('calculates TDEE from BMR and activity multiplier', () => {
    expect(calculateTdee(1500, 'sedentary')).toBe(1800);
    expect(calculateTdee(1500, 'moderate')).toBe(2325);
    expect(calculateTdee(1500, 'very_active')).toBe(2850);
  });

  it('calculates daily macro targets for fat_loss, maintenance, and muscle_gain', () => {
    const base = {
      age: 30,
      gender: 'male' as const,
      heightCm: 174,
      weightKg: 72,
      activityLevel: 'moderate' as const,
    };

    const loss = calculateDailyMacroTargets({ ...base, goal: 'fat_loss' });
    const maintain = calculateDailyMacroTargets({ ...base, goal: 'maintenance' });
    const gain = calculateDailyMacroTargets({ ...base, goal: 'muscle_gain' });

    expect(loss.dailyCalories).toBe(maintain.dailyCalories - 400);
    expect(gain.dailyCalories).toBe(maintain.dailyCalories + 300);
    expect(gain.dailyProteinG).toBeGreaterThan(maintain.dailyProteinG);
    expect(loss.dailyCarbsG).toBeGreaterThan(0);
    expect(loss.dailyFatG).toBeGreaterThan(0);
  });

  it('enforces a safe minimum calorie floor for fat loss', () => {
    const result = calculateDailyMacroTargets({
      age: 35,
      gender: 'female',
      heightCm: 150,
      weightKg: 45,
      activityLevel: 'sedentary',
      goal: 'fat_loss',
    });

    expect(result.dailyCalories).toBe(1200);
  });

  it('throws on non-positive inputs', () => {
    expect(() => calculateBmi(0, 170)).toThrow();
    expect(() => calculateBmr({ age: -5, gender: 'male', heightCm: 170, weightKg: 65 })).toThrow();
  });

  it('aggregates household nutrition summary for family mode', () => {
    const summary = calculateHouseholdSummary([
      {
        age: 32,
        gender: 'male',
        heightCm: 175,
        weightKg: 74,
        activityLevel: 'moderate',
        goal: 'maintenance',
      },
      {
        age: 30,
        gender: 'female',
        heightCm: 160,
        weightKg: 58,
        activityLevel: 'light',
        goal: 'fat_loss',
      },
    ]);

    expect(summary.perMember).toHaveLength(2);
    expect(summary.totalCalories).toBe(
      summary.perMember[0].dailyCalories + summary.perMember[1].dailyCalories,
    );
    expect(summary.totalProteinG).toBe(
      summary.perMember[0].dailyProteinG + summary.perMember[1].dailyProteinG,
    );
  });
});
