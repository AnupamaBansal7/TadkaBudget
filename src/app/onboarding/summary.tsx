import { useRouter } from 'expo-router';
import { HeartPulse, ShieldAlert, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';

import { OnboardingStepShell } from '@/components/onboarding/OnboardingStepShell';
import { Badge, BentoCard, ProgressPill } from '@/components/ui';
import { CITY_TIER_OPTIONS, DIET_OPTIONS } from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function OnboardingSummaryStep() {
  const router = useRouter();
  const planDuration = useOnboardingStore((s) => s.planDuration);
  const budgetInr = useOnboardingStore((s) => s.budgetInr);
  const cityTier = useOnboardingStore((s) => s.cityTier);
  const dietType = useOnboardingStore((s) => s.dietType);
  const appliances = useOnboardingStore((s) => s.appliances);
  const pantryItems = useOnboardingStore((s) => s.pantryItems);
  const members = useOnboardingStore((s) => s.members);
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);

  const inStockCount = Object.values(pantryItems).filter((item) => item.inStock).length;
  const cityLabel = CITY_TIER_OPTIONS.find((c) => c.id === cityTier)?.label ?? 'Metro';
  const dietLabel = DIET_OPTIONS.find((d) => d.id === dietType)?.label ?? 'Pure Veg';

  const handleFinish = () => {
    completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <OnboardingStepShell
      step={5}
      title="Your Personalized Rasoi"
      subtitle="Here is your budget lock and daily macro blueprint."
      nextLabel="Save & Start Planning"
      onNext={handleFinish}>
      {/* Kitchen Overview Bento */}
      <BentoCard
        tone="sage"
        elevated
        title={`₹${budgetInr.toLocaleString('en-IN')} / ${planDuration === 'weekly' ? 'week' : 'month'}`}
        subtitle={`${cityLabel} tier • ${dietLabel}`}
        rightSlot={
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-surface">
            <Sparkles size={18} color={Palette.primaryDark} />
          </View>
        }>
        <View className="flex-row flex-wrap gap-2">
          <Badge label={`${appliances.length} appliances`} tone="neutral" />
          <Badge label={`${inStockCount} pantry staples`} tone="turmeric" />
          <Badge label={`${members.length} ${members.length === 1 ? 'person' : 'people'}`} tone="sage" />
        </View>
      </BentoCard>

      {/* Member BMI & Macro Bento Cards */}
      {members.map((member) => {
        const { targets } = member;
        const totalMacroGrams = Math.max(
          1,
          targets.dailyProteinG + targets.dailyCarbsG + targets.dailyFatG,
        );
        const bmiTone =
          targets.bmiCategory === 'Healthy'
            ? 'sage'
            : targets.bmiCategory === 'Overweight'
              ? 'turmeric'
              : 'terracotta';

        return (
          <BentoCard
            key={member.id}
            title={member.name}
            subtitle={`BMR ${targets.bmr} kcal • TDEE ${targets.tdee} kcal`}
            rightSlot={
              <Badge
                label={`BMI ${targets.bmi} • ${targets.bmiCategory}`}
                tone={bmiTone}
                icon={<HeartPulse size={12} color={Palette.text} />}
              />
            }>
            <View className="mb-3 flex-row items-baseline justify-between rounded-2xl bg-cream-soft px-4 py-3">
              <Text className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Daily Target
              </Text>
              <Text className="text-2xl font-extrabold text-ink">
                {targets.dailyCalories.toLocaleString('en-IN')} kcal
              </Text>
            </View>

            <View className="gap-2.5">
              <ProgressPill
                progress={targets.dailyProteinG / totalMacroGrams}
                tone="sage"
                height="sm"
                labelLeft="Protein"
                labelRight={`${targets.dailyProteinG}g`}
              />
              <ProgressPill
                progress={targets.dailyCarbsG / totalMacroGrams}
                tone="turmeric"
                height="sm"
                labelLeft="Carbohydrates"
                labelRight={`${targets.dailyCarbsG}g`}
              />
              <ProgressPill
                progress={targets.dailyFatG / totalMacroGrams}
                tone="terracotta"
                height="sm"
                labelLeft="Healthy Fats"
                labelRight={`${targets.dailyFatG}g`}
              />
            </View>
          </BentoCard>
        );
      })}

      {/* Medical Disclaimer */}
      <BentoCard
        tone="cream"
        title="Medical Disclaimer"
        rightSlot={<ShieldAlert size={18} color={Palette.accentDark} />}>
        <Text className="text-xs leading-5 text-ink-muted">
          Nutritional values are estimates only, not medical advice. Consult a qualified
          doctor or registered dietitian before making major dietary changes, especially if
          you have diabetes, PCOS, thyroid, renal, or cardiac conditions.
        </Text>
      </BentoCard>
    </OnboardingStepShell>
  );
}
