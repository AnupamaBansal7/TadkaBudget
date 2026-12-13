import { useRouter } from 'expo-router';
import { IndianRupee } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { OnboardingStepShell } from '@/components/onboarding/OnboardingStepShell';
import { Badge, BentoCard, TapChip } from '@/components/ui';
import {
  BUDGET_PRESETS,
  CITY_TIER_OPTIONS,
  PlanDuration,
} from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function OnboardingBudgetStep() {
  const router = useRouter();
  const planDuration = useOnboardingStore((s) => s.planDuration);
  const budgetInr = useOnboardingStore((s) => s.budgetInr);
  const cityTier = useOnboardingStore((s) => s.cityTier);
  const setPlanDuration = useOnboardingStore((s) => s.setPlanDuration);
  const setBudgetInr = useOnboardingStore((s) => s.setBudgetInr);
  const setCityTier = useOnboardingStore((s) => s.setCityTier);

  const [draftText, setDraftText] = useState<string | null>(null);

  const handleBudgetInput = (text: string) => {
    const digitsOnly = text.replace(/[^0-9]/g, '');
    setDraftText(digitsOnly);
    const parsed = Number(digitsOnly);
    if (Number.isFinite(parsed) && parsed >= 200) {
      setBudgetInr(parsed);
    }
  };

  const handleDurationChange = (duration: PlanDuration) => {
    setDraftText(null);
    setPlanDuration(duration);
  };

  const handlePresetPress = (preset: number) => {
    setDraftText(null);
    setBudgetInr(preset);
  };

  const displayBudget = draftText ?? String(budgetInr);

  const days = planDuration === 'weekly' ? 7 : 30;
  const dailyBudget = Math.round(budgetInr / days);
  const presets = BUDGET_PRESETS[planDuration];

  return (
    <OnboardingStepShell
      step={1}
      showBack={false}
      title="Set your Rasoi budget"
      subtitle="We lock your meal & kirana plan within your real Indian kitchen spend."
      onNext={() => router.push('/onboarding/appliances')}>
      {/* Plan Duration Toggle */}
      <BentoCard
        title="Planning Rhythm"
        subtitle="Plan week-by-week or lock a full month">
        <View className="flex-row gap-3">
          {(['weekly', 'monthly'] as PlanDuration[]).map((duration) => {
            const active = planDuration === duration;
            return (
              <BentoCard
                key={duration}
                tone={active ? 'sage' : 'default'}
                onPress={() => handleDurationChange(duration)}
                className="flex-1 p-4">
                <Text className="text-base font-extrabold text-ink">
                  {duration === 'weekly' ? 'Weekly (7d)' : 'Monthly (30d)'}
                </Text>
                <Text className="mt-1 text-xs text-ink-muted">
                  {duration === 'weekly' ? 'Fresh mandi rhythm' : 'Bulk ration savings'}
                </Text>
              </BentoCard>
            );
          })}
        </View>
      </BentoCard>

      {/* Budget Input + Presets */}
      <BentoCard
        tone="turmeric"
        title={`Grocery Budget (₹ / ${planDuration === 'weekly' ? 'week' : 'month'})`}
        rightSlot={<Badge label={`~₹${dailyBudget}/day`} tone="sage" />}>
        <View className="flex-row items-center gap-2 rounded-2xl border border-turmeric-200 bg-surface px-4 py-3">
          <IndianRupee size={20} color={Palette.text} />
          <TextInput
            accessibilityLabel="Grocery budget in INR"
            keyboardType="number-pad"
            value={displayBudget}
            onChangeText={handleBudgetInput}
            onBlur={() => setDraftText(null)}
            placeholder="1500"
            placeholderTextColor={Palette.textSubtle}
            className="flex-1 text-xl font-extrabold text-ink"
          />
          <Text className="text-xs font-bold text-ink-muted">INR</Text>
        </View>

        <View className="mt-3 flex-row flex-wrap gap-2">
          {presets.map((preset) => (
            <TapChip
              key={preset}
              label={`₹${preset.toLocaleString('en-IN')}`}
              tone="turmeric"
              selected={budgetInr === preset}
              onPress={() => handlePresetPress(preset)}
            />
          ))}
        </View>
      </BentoCard>

      {/* City Tier */}
      <BentoCard
        title="Your City Tier"
        subtitle="Adjusts kirana & vegetable prices for realistic ₹ estimates">
        <View className="gap-2.5">
          {CITY_TIER_OPTIONS.map((option) => {
            const active = cityTier === option.id;
            return (
              <BentoCard
                key={option.id}
                tone={active ? 'sage' : 'default'}
                onPress={() => setCityTier(option.id)}
                className="p-3.5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2.5">
                    <Text className="text-xl">{option.emoji}</Text>
                    <View>
                      <Text className="text-base font-bold text-ink">{option.label}</Text>
                      <Text className="text-xs text-ink-muted">{option.hint}</Text>
                    </View>
                  </View>
                  {active && <Badge label="Selected" tone="sage" />}
                </View>
              </BentoCard>
            );
          })}
        </View>
      </BentoCard>
    </OnboardingStepShell>
  );
}
