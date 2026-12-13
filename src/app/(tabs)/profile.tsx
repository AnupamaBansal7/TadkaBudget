import { useRouter } from 'expo-router';
import { RotateCcw, ShieldAlert } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';

import { Badge, BentoCard, CuteButton, ScreenContainer } from '@/components/ui';
import { CITY_TIER_OPTIONS, DIET_OPTIONS } from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function ProfileScreen() {
  const router = useRouter();
  const planDuration = useOnboardingStore((s) => s.planDuration);
  const budgetInr = useOnboardingStore((s) => s.budgetInr);
  const cityTier = useOnboardingStore((s) => s.cityTier);
  const dietType = useOnboardingStore((s) => s.dietType);
  const appliances = useOnboardingStore((s) => s.appliances);
  const pantryItems = useOnboardingStore((s) => s.pantryItems);
  const mode = useOnboardingStore((s) => s.mode);
  const members = useOnboardingStore((s) => s.members);
  const redoOnboarding = useOnboardingStore((s) => s.redoOnboarding);

  const cityLabel = CITY_TIER_OPTIONS.find((c) => c.id === cityTier)?.label ?? 'Metro';
  const dietLabel = DIET_OPTIONS.find((d) => d.id === dietType)?.label ?? 'Pure Veg';
  const pantryCount = Object.values(pantryItems).filter((item) => item.inStock).length;

  const handleRedoOnboarding = () => {
    redoOnboarding();
    router.replace('/onboarding');
  };

  return (
    <ScreenContainer>
      <Text className="pt-2 text-2xl font-extrabold text-ink">Profile & Kitchen</Text>

      <BentoCard
        tone="sage"
        title={`₹${budgetInr.toLocaleString('en-IN')} / ${planDuration === 'weekly' ? 'week' : 'month'}`}
        subtitle={`${cityLabel} • ${dietLabel} • ${mode === 'family' ? 'Family Mode' : 'Individual'}`}>
        <View className="flex-row flex-wrap gap-2">
          <Badge label={`${appliances.length} appliances`} tone="neutral" />
          <Badge label={`${pantryCount} pantry items`} tone="turmeric" />
          <Badge
            label={`${members.length} ${members.length === 1 ? 'member' : 'members'}`}
            tone="sage"
          />
        </View>
      </BentoCard>

      {members.map((member) => (
        <BentoCard
          key={member.id}
          title={member.name}
          subtitle={`${member.targets.dailyCalories} kcal • ${member.targets.dailyProteinG}g protein/day`}
          rightSlot={
            <Badge
              label={`BMI ${member.targets.bmi}`}
              tone={member.targets.bmiCategory === 'Healthy' ? 'sage' : 'turmeric'}
            />
          }>
          <Text className="text-xs font-medium text-ink-muted">
            Carbs: {member.targets.dailyCarbsG}g • Fats: {member.targets.dailyFatG}g
          </Text>
        </BentoCard>
      ))}

      <BentoCard
        tone="default"
        title="Kitchen Setup"
        subtitle="Update your budget, appliances, pantry dabba, or household targets anytime.">
        <CuteButton
          label="Redo Onboarding"
          variant="secondary"
          fullWidth
          leftIcon={<RotateCcw size={16} color={Palette.text} />}
          onPress={handleRedoOnboarding}
        />
      </BentoCard>

      <BentoCard
        tone="cream"
        title="Medical Disclaimer"
        rightSlot={<ShieldAlert size={18} color={Palette.accentDark} />}>
        <Text className="text-xs leading-5 text-ink-muted">
          Nutritional values are estimates only, not medical advice. Consult a qualified
          healthcare professional before making medical dietary changes.
        </Text>
      </BentoCard>
    </ScreenContainer>
  );
}
