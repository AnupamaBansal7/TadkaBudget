import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

import { OnboardingStepShell } from '@/components/onboarding/OnboardingStepShell';
import { Badge, BentoCard, TapChip } from '@/components/ui';
import {
  APPLIANCE_OPTIONS,
  CULTURAL_RULE_OPTIONS,
  DIET_OPTIONS,
} from '@/constants/kitchenOptions';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function OnboardingAppliancesStep() {
  const router = useRouter();
  const appliances = useOnboardingStore((s) => s.appliances);
  const dietType = useOnboardingStore((s) => s.dietType);
  const culturalRules = useOnboardingStore((s) => s.culturalRules);
  const toggleAppliance = useOnboardingStore((s) => s.toggleAppliance);
  const setDietType = useOnboardingStore((s) => s.setDietType);
  const toggleCulturalRule = useOnboardingStore((s) => s.toggleCulturalRule);

  return (
    <OnboardingStepShell
      step={2}
      title="Your kitchen & food rules"
      subtitle="Recipes strictly match the appliances and dietary rules you select."
      nextDisabled={appliances.length === 0}
      onNext={() => router.push('/onboarding/pantry')}>
      {/* Appliances */}
      <BentoCard
        title="Owned Appliances"
        subtitle="Tap every appliance you can cook with (at least 1)"
        rightSlot={<Badge label={`${appliances.length} active`} tone="sage" />}>
        <View className="flex-row flex-wrap gap-2">
          {APPLIANCE_OPTIONS.map((item) => (
            <TapChip
              key={item.id}
              label={item.label}
              emoji={item.emoji}
              selected={appliances.includes(item.id)}
              onPress={() => toggleAppliance(item.id)}
            />
          ))}
        </View>
      </BentoCard>

      {/* Diet Type */}
      <BentoCard title="Dietary Preference" subtitle="Shapes protein sources & tiffin ideas">
        <View className="gap-2.5">
          {DIET_OPTIONS.map((option) => {
            const active = dietType === option.id;
            return (
              <BentoCard
                key={option.id}
                tone={active ? 'turmeric' : 'default'}
                onPress={() => setDietType(option.id)}
                className="p-3.5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2.5">
                    <Text className="text-xl">{option.emoji}</Text>
                    <View>
                      <Text className="text-base font-bold text-ink">{option.label}</Text>
                      <Text className="text-xs text-ink-muted">{option.subtitle}</Text>
                    </View>
                  </View>
                  {active && <Badge label="Active" tone="turmeric" />}
                </View>
              </BentoCard>
            );
          })}
        </View>
      </BentoCard>

      {/* Cultural Rules */}
      <BentoCard
        tone="cream"
        title="Cultural & Fasting Days"
        subtitle="Optional rules respected across your weekly menu">
        <View className="flex-row flex-wrap gap-2">
          {CULTURAL_RULE_OPTIONS.map((rule) => (
            <TapChip
              key={rule.id}
              label={rule.label}
              emoji={rule.emoji}
              tone="terracotta"
              selected={culturalRules.includes(rule.id)}
              onPress={() => toggleCulturalRule(rule.id)}
            />
          ))}
        </View>
      </BentoCard>
    </OnboardingStepShell>
  );
}
